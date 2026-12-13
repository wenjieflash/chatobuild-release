#!/usr/bin/env node
/**
 * 门副本哈希绑定（防篡改）：本地门脚本必须与 gates.lock.yaml 完全一致。
 *
 * 三个判据：
 *   1) 每个登记项的文件存在且哈希一致（改了门 → 红）
 *   2) 不得有无登记的门脚本（塞进一个后门门 → 红）
 *   3) 登记项不得为空（空集不算通过，OS8）
 * --tamper-test：内部做一次变异，证明本检查真的能发现篡改（不是空转）。
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, isAbsolute, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (isAbsolute(RAW) ? RAW : join(process.cwd(), RAW)) : HERE;
const TAMPER = ARGS.includes("--tamper-test");
const sha = (buf) => createHash("sha256").update(buf).digest("hex");

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.name.endsWith(".mjs")) out.push(full);
  }
  return out;
}

/** 核心判定：给定「文件内容映射」与锁，返回问题列表 */
function verify(filesByPath, entries) {
  const problems = [];
  if (!entries.length) problems.push("锁内没有任何登记项（空集不算通过，OS8）");
  for (const e of entries) {
    const content = filesByPath.get(e.path);
    if (content === undefined) problems.push(`${e.path}：锁内登记但文件不存在`);
    else {
      const actual = sha(content);
      if (actual !== e.sha256) problems.push(`${e.path}：哈希不符（锁 ${e.sha256.slice(0, 12)}… 实 ${actual.slice(0, 12)}…）`);
    }
  }
  for (const p of filesByPath.keys()) {
    if (!entries.some((e) => e.path === p)) problems.push(`${p}：未登记的门脚本（可能是被塞进来的）`);
  }
  return problems;
}

const lockPath = join(ROOT, "gates.lock.yaml");
if (!existsSync(lockPath)) {
  console.log("FAIL  GATE-LOCK  缺 gates.lock.yaml：无法证明门未被篡改");
  process.exit(1);
}
const lock = parseYaml(readFileSync(lockPath, "utf8"));
const entries = (lock.entries ?? []).map((e) => ({ path: e.path, sha256: e.sha256 }));
const filesByPath = new Map(
  walk(join(ROOT, "scripts")).map((f) => [relative(ROOT, f), readFileSync(f)]),
);

let failed = 0;
const problems = verify(filesByPath, entries);
if (problems.length) {
  for (const p of problems) console.log(`FAIL  GATE-LOCK  ${p}`);
  failed++;
} else {
  console.log(`PASS  GATE-LOCK  ${entries.length} 个门脚本与锁一致，无未登记脚本`);
}

if (TAMPER) {
  // 变异测试：篡改任一字节必须被发现
  const victim = entries.length ? entries[0].path : [...filesByPath.keys()][0];
  if (!victim || !filesByPath.has(victim)) {
    console.log("SKIP  GATE-TAMPER  无可变异对象");
  } else {
    const mutated = new Map(filesByPath);
    const buf = Buffer.from(mutated.get(victim));
    buf[0] = buf[0] === 0x2f ? 0x2e : 0x2f; // 翻转首字节
    mutated.set(victim, buf);
    const detected = verify(mutated, entries).some((p) => p.startsWith(`${victim}：哈希不符`));
    if (detected) console.log(`PASS  GATE-TAMPER  篡改 ${victim} 首字节被检出`);
    else { console.log(`FAIL  GATE-TAMPER  篡改 ${victim} 未被检出（检查空转）`); failed++; }
  }
}
process.exit(failed ? 1 : 0);
