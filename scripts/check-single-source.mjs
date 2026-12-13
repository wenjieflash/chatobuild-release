#!/usr/bin/env node
/**
 * 单一来源检查器（落实「同一规则只在一处规定」）。
 *
 * 问题的形状：同一句规则被写进多个法条文件（实测「记录不擦除」被逐字写了 4 遍）。
 * 关键词计数抓不到它——因为**引用**也会提到同一个词（提及 vs 声明，已踩过三次）。
 *
 * 所以判据是「条文文本相似度」：两条来自不同法条文件的条文，
 * 若归一化后字符二元组 Jaccard ≥ 阈值，且都不含引用标记，即判为重复规定。
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (RAW.startsWith("/") ? RAW : join(process.cwd(), RAW)) : HERE;
const THRESHOLD = 0.9;   // 用「包含度」而非 Jaccard：短句被长句包含也算重复

const norm = (s) => String(s ?? "")
  .replace(/见\s*L2-\d+/g, "")            // 去掉引用指向
  .replace(/[\s，。；：、「」（）()【】—\-·]/g, "");

const isRef = (s) => /见\s*L2-\d+|适用\s*L2-\d+/.test(String(s ?? ""));

function bigrams(s) {
  const t = norm(s);
  const out = new Set();
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2));
  return out;
}
// 包含度：较短一方的二元组有百分之多少出现在较长一方里。
// 这样「记录不擦除」被「记录不擦除，可供外部复算」包含时能判为重复，
// 而两条只是主题相近、措辞不同的条文不会被误报。
const containment = (a, b) => {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / Math.min(a.size, b.size);
};

// 重复常发生在「整条里的一句话」，所以按子句切分后比较
const fragments = (st) => String(st ?? "").split(/[。；;]/).map((x) => x.trim()).filter((x) => norm(x).length >= 5);

const rules = [];
for (const dir of ["statutes", join("corpus", "statutes")]) {
  const full = join(ROOT, dir);
  if (!existsSync(full)) continue;
  for (const f of readdirSync(full).filter((x) => x.endsWith(".yaml")).sort()) {
    const d = parseYaml(readFileSync(join(full, f), "utf8"));
    const sid = String(d.id ?? f);
    for (const r of [...(d.rules ?? []), ...(d.clauses ?? [])]) {
      for (const fr of fragments(r.statement)) {
        rules.push({ sid, id: String(r.id), st: fr, bg: bigrams(fr) });
      }
    }
  }
}
if (rules.length === 0) { console.log("SKIP  SS  无法条"); process.exit(0); }

const dups = [];
for (let i = 0; i < rules.length; i++) {
  for (let j = i + 1; j < rules.length; j++) {
    const a = rules[i], b = rules[j];
    if (a.sid === b.sid) continue;                       // 同一部内不算重复
    if (isRef(a.st) || isRef(b.st)) continue;            // 引用不算规定
    // 子句在切分时已按长度过滤，这里不再重复设限
    const s = containment(a.bg, b.bg);
    if (s >= THRESHOLD) dups.push({ a, b, s });
  }
}

if (dups.length === 0) {
  console.log(`PASS  SS  跨部无重复子句（比较了 ${rules.length} 个子句，阈值 ${THRESHOLD}）`);
  process.exit(0);
}
console.log(`FAIL  SS  发现 ${dups.length} 处跨部重复规定——应集中一处并引用：`);
for (const d of dups.slice(0, 10)) {
  console.log(`        ${d.a.sid}#${d.a.id} ≈ ${d.b.sid}#${d.b.id}（相似度 ${d.s.toFixed(2)}）`);
}
process.exit(1);
