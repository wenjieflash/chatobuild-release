#!/usr/bin/env node
/**
 * 网格完整性门：规范完备性报告。
 *
 * 判据来自宪法 derivationProcedure：7 不变量 × 7 违反性提问 = 49 格，
 * 每格必须落 covered / n/a / pending 三态之一，不许留白。
 * pending 不是失败（那是已承认的债），但数量只降不升（棘轮）。
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";
import { versionLine } from "./lib/law-version.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (isAbsolute(RAW) ? RAW : join(process.cwd(), RAW)) : HERE;
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const grid = parseYaml(read("grid.yaml"));
// 不读宪法文件：本块自带 lawContract 快照，保证离线独立运行。
// 快照与宪法是否一致属跨块核对，由外部（converge/人）执行。
const contract = grid.lawContract;
if (!contract) {
  console.error("FAIL  前置  缺 grid.yaml#lawContract：网格必须声明它依附的宪法契约");
  process.exit(1);
}
const INV = contract.articles;
const QS = contract.questions;
const QNAME = contract.questionNames ?? Object.fromEntries(QS.map((q) => [q, q]));

// 规则 id 全集（从法条里收集）
const ruleIds = new Set();
// 目标块可能没有 statutes/（例如 fixtures 样本块）：按空规则集处理，不崩
const statuteDir = join(ROOT, "statutes");
if (existsSync(statuteDir)) {
  for (const f of readdirSync(statuteDir).filter((f) => f.endsWith(".yaml"))) {
    for (const r of parseYaml(read(join("statutes", f))).rules ?? []) ruleIds.add(r.id);
  }
}

const fails = [];
console.log(versionLine());
const key = (i, q) => `${i}·${q}`;
const cells = new Map();
for (const c of grid.cells ?? []) {
  const k = key(c.inv, c.q);
  if (cells.has(k)) fails.push(`重复格：${k}`);
  cells.set(k, c);
}

// 1) 49 格齐全
for (const i of INV) for (const q of QS) if (!cells.has(key(i, q))) fails.push(`留白格：${key(i, q)}（${QNAME[q]}）`);

// 2) 每格三态合法
for (const [k, c] of cells) {
  if (c.status === "covered") {
    if (!c.rule) fails.push(`${k}: covered 但缺 rule`);
    else if (!ruleIds.has(c.rule)) fails.push(`${k}: 引用了不存在的规则 ${c.rule}`);
  } else if (c.status === "n/a") {
    if (!c.reason) fails.push(`${k}: n/a 缺理由`);
    else if (c.reason.length < 8) fails.push(`${k}: n/a 理由过短（需说明为什么不适用）`);
  } else if (c.status === "pending") {
    if (!c.owner || !c.due) fails.push(`${k}: pending 缺 owner/due（未承认的债）`);
    if (!c.gap || c.gap.length < 6) fails.push(`${k}: pending 缺 gap 说明`);
  } else fails.push(`${k}: status 非法 ${c.status}`);
}

// 3) 棘轮：pending 只降不升
const counts = { covered: 0, pending: 0, "n/a": 0 };
for (const c of cells.values()) counts[c.status] = (counts[c.status] ?? 0) + 1;
if (grid.baseline && counts.pending > grid.baseline.pending) {
  fails.push(`棘轮违反：pending ${counts.pending} > baseline ${grid.baseline.pending}`);
}

// ── 报告 ────────────────────────────────────────────────────────────────
const head = "| 不变量 | " + QS.map((q) => `${q} ${QNAME[q]}`).join(" | ") + " |";
console.log(head);
console.log("|" + "---|".repeat(QS.length + 1));
for (const i of INV) {
  const row = QS.map((q) => {
    const c = cells.get(key(i, q));
    if (!c) return "—";
    if (c.status === "covered") return `✓ ${c.rule}`;
    if (c.status === "n/a") return "N/A";
    return "◇ 待补";
  });
  console.log(`| **${i}** | ${row.join(" | ")} |`);
}
const applicable = counts.covered + counts.pending;
console.log(`\n格数 ${cells.size}/${INV.length * QS.length} · covered ${counts.covered} · pending ${counts.pending} · n/a ${counts["n/a"]}`);
console.log(applicable ? `覆盖率（适用格）= ${counts.covered}/${applicable} = ${((counts.covered / applicable) * 100).toFixed(0)}%` : "覆盖率（适用格）= 0/0（全部为 n/a）");
if (fails.length) {
  for (const f of fails) console.log(`FAIL  GRID  ${f}`);
  console.log(`\n网格不完整：${fails.length} 项问题`);
  process.exit(1);
}
console.log(`PASS  GRID  ${cells.size}/${INV.length * QS.length} 格齐全、三态合法、pending 未超基线`);
