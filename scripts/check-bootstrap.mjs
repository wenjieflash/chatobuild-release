#!/usr/bin/env node
/**
 * 自举条款判定（BOOT-1）：仓库内不得出现「本块豁免」类声明。
 * 零依赖、纯文本扫描（故意不用 YAML 解析器：规则要能在一个刚建的块里就跑起来）。
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? RAW : HERE;

// 只匹配「声明」，不匹配「提及」：规则文本里必然要引用这些概念，
// 若匹配概念本身，检测器会把自己的法条判成违规（判据过宽）。
const PATTERNS = [
  /本块(豁免|例外)\s*(OS|CH|BOOT|D)\d+/i,          // 「本块豁免 OS3」——必须指到具体规则编号
  /^[ \t]*self[- ]?exempt(ion)?[ \t]*:[ \t]*(true|yes|1)/im, // 结构化声明
  /^[ \t]*exemptFrom[ \t]*:/im,
  /^[ \t]*exemptions[ \t]*:[ \t]*$/m,                        // 例外清单（后接列表）
  /本块不受.{0,8}(约束|限制)/,
];

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === ".git" || e.name === "node_modules" || e.name === "dist") continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (/\.(ya?ml|json|md|mjs|js|txt)$/.test(e.name)) out.push(full);
  }
  return out;
}

/**
 * Markdown 里代码块与行内代码是「引文」，不是声明。
 * 例：`本块豁免 OS3` 是对违规样式的引用；裸写的 本块豁免 OS3 才是声明。
 */
function stripQuotations(text) {
  // 代码围栏与行内代码在任何文本文件里都是「引文」；YAML 注释里引用同一规则同样适用
  return text.replace(/```[\s\S]*?```/g, "```").replace(/`[^`\n]*`/g, "``");
}

const hits = [];
for (const f of walk(ROOT)) {
  if (f.endsWith("check-bootstrap.mjs")) continue; // 检测器不匹配自身
  // fixtures 是「故意违规的测试数据」，不是声明；与代码围栏同理
  if (relative(ROOT, f).startsWith("fixtures/")) continue;
  const text = stripQuotations(readFileSync(f, "utf8"));
  for (const re of PATTERNS) {
    const m = text.match(re);
    if (m) hits.push(`${relative(ROOT, f)}: 「${m[0]}」`);
  }
}

// 输出契约：PASS/FAIL/SKIP + 检查 id，便于 fixtures 机械比对
if (hits.length) {
  for (const h of hits) console.log(`FAIL  BOOT-1  自我豁免声明：${h}`);
  console.log("\n按 BOOT-3，例外必须公开且同样适用于同等条件的块；仅适用于本块的例外即违规。");
  process.exit(1);
}
console.log(`PASS  BOOT-1  本块未为自身定义例外（扫描 ${walk(ROOT).length} 个文件）`);
