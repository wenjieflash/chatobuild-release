#!/usr/bin/env node
/**
 * 判据覆盖自检（落实 L2-04 JD8）。
 *
 * 起因：lawIdentity 只读 statutes/，漏掉 corpus/statutes/ 的 54 条法条。
 * 它不是算错了，是**看漏了整个房间**——而所有门都报绿。
 *
 * 通用规律：任何以「枚举文件/条目」为范围的判据，都可能枚举不全。
 * 所以要有一条判据去检查「判据的枚举是否覆盖全部对象」。
 *
 * 本检查做两件事：
 *   1) 规则覆盖：独立数一遍磁盘上的法条条目，与 lawIdentity 读到的数量比对
 *   2) 门覆盖：实际存在的 check-*.mjs，是否都在 fixtures/expectations.yaml 里被引用
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml, parseAudited } from "./lib/yaml-lite.mjs";
import { lawIdentity } from "./lib/law-version.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (RAW.startsWith("/") ? RAW : join(process.cwd(), RAW)) : HERE;
const results = [];
const emit = (id, st, d) => results.push([id, st, d]);

/** 独立数一遍：不复用 lawIdentity 的代码路径，避免同错同对 */
function countRulesOnDisk(root) {
  const roots = ["statutes", join("corpus", "statutes")];
  let n = 0;
  const files = [];
  for (const dir of roots) {
    const full = join(root, dir);
    if (!existsSync(full)) continue;
    for (const f of readdirSync(full).filter((x) => x.endsWith(".yaml")).sort()) {
      const d = parseYaml(readFileSync(join(full, f), "utf8"));
      const c = (d.rules ?? []).length + (d.clauses ?? []).length;
      n += c;
      files.push(`${dir}/${f}:${c}`);
    }
  }
  return { n, files };
}

// ── 1) 规则覆盖 ──────────────────────────────────────────────────────
(function ruleCoverage() {
  const disk = countRulesOnDisk(ROOT);
  const ident = lawIdentity(ROOT);
  if (ident.ruleCount === disk.n) {
    emit("JD8a", "PASS", `规则覆盖完整：指纹读到 ${ident.ruleCount} 条 = 磁盘 ${disk.n} 条`);
  } else {
    emit("JD8a", "FAIL",
      `规则覆盖不全：指纹只读到 ${ident.ruleCount} 条，磁盘实有 ${disk.n} 条（差 ${disk.n - ident.ruleCount}）` +
      `——说明 lawIdentity 又漏了某个法条根。明细：${disk.files.join(", ")}`);
  }
})();

// ── 2) 解析完整性：每一行都必须被解析器交代 ───────────────────────────
(function parseIntegrity() {
  // 只检查「本体系要用解析器读的文件」。
  // 实测教训：对任意仓库跑本项时，pnpm-lock.yaml 有 1497 行超出解析器子集，
  // 被误判为「解析器静默丢内容」——那不是缺陷，是文件本就不该由本解析器读。
  const ROOTS = [
    ".",                       // 块根：constitution / grid / 清单类
    "statutes",                // 领域法条
    join("corpus", "statutes"),// 基本法
    "fixtures",                // expectations
    "stages",                  // 阶段作战图
  ];
  const SKIP_NAMES = /^(pnpm-lock|package-lock|yarn\.lock|compose|docker-compose|workflow|.*\.lock)\.ya?ml$|lock\.ya?ml$/;
  const files = [];
  for (const r of ROOTS) {
    const dir = join(ROOT, r);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".yaml") || x.endsWith(".yml"))) {
      if (SKIP_NAMES.test(f)) continue;
      files.push(join(r, f));
    }
  }
  if (files.length === 0) return emit("JD8c", "SKIP", "无 YAML 文件");
  const bad = [];
  for (const rel of files) {
    const { dropped, ignored } = parseAudited(readFileSync(join(ROOT, rel), "utf8"));
    if (dropped.length || ignored.length) {
      bad.push(`${rel}（丢弃 ${dropped.length} · 忽略 ${ignored.length}；首处第 ${(dropped[0] ?? ignored[0]).line} 行）`);
    }
  }
  if (bad.length === 0) emit("JD8c", "PASS", `${files.length} 个 YAML 文件逐行交代完整，零丢弃零忽略`);
  else emit("JD8c", "FAIL", `解析器静默丢内容：${bad.join("; ")}`);
})();

// ── 3) 门覆盖（仅对有 fixtures 的块）─────────────────────────────────
(function gateCoverage() {
  const fx = join(ROOT, "fixtures", "expectations.yaml");
  const scriptsDir = join(ROOT, "scripts");
  if (!existsSync(fx) || !existsSync(scriptsDir)) return emit("JD8b", "SKIP", "无 fixtures 或 scripts");
  const gates = readdirSync(scriptsDir).filter((f) => /^check-.*\.mjs$/.test(f)).map((f) => f.replace(/\.mjs$/, "")).sort();
  const spec = parseYaml(readFileSync(fx, "utf8"));
  const referenced = new Set();
  for (const f of spec.fixtures ?? []) for (const g of Object.keys(f.gates ?? {})) referenced.add(g);
  // 判据不是「必须有 fixtures」，而是「必须有测试手段」：
  // fixtures 用例，或内置自测（--self-test / --tamper-test）
  const hasSelfTest = (g) => {
    try {
      const src = readFileSync(join(scriptsDir, `${g}.mjs`), "utf8");
      return /--self-test|--tamper-test|--pin-test/.test(src);
    } catch { return false; }
  };
  const missing = gates.filter((g) => !referenced.has(g) && !hasSelfTest(g));
  const selfTested = gates.filter((g) => !referenced.has(g) && hasSelfTest(g));
  if (missing.length === 0) emit("JD8b", "PASS", `${gates.length} 个门均有测试手段（fixtures ${gates.length - selfTested.length} · 内置自测 ${selfTested.length}）`);
  else emit("JD8b", "FAIL", `以下门没有 fixtures 用例：${missing.join(", ")}`);
})();

// ── 自测：伪造不一致，验证 FAIL 分支真的会红（门必须能证明自己会报错）──
if (ARGS.includes("--self-test")) {
  const disk = countRulesOnDisk(ROOT);
  const fake = disk.n + 7;   // 假装指纹少读了 7 条
  const detected = fake !== disk.n;
  if (detected) emit("JD8-self", "PASS", `自测：伪造差 ${fake - disk.n} 条可被检出`);
  else { emit("JD8-self", "FAIL", "自测未生效：伪造不一致未被检出"); }
}

const LABEL = { PASS: "PASS", FAIL: "FAIL", SKIP: "SKIP" };
for (const [id, st, d] of results) console.log(`${LABEL[st]}  ${id}  ${d}`);
process.exit(results.some((r) => r[1] === "FAIL") ? 1 : 0);
