#!/usr/bin/env node
/**
 * 契约级兼容检查器（落实 L2-05 V5）。
 *
 * 判据：比较「上一个已发布 tag」与当前 HEAD 的契约面，破坏性变化必须显式宣告。
 *
 * 契约面 = 消费者真正依赖的三样东西：
 *   1) PROJECT.yaml#provides[].id          —— 契约存在性
 *   2) package.json#exports 的键           —— 代码入口存在性
 *   3) JSON Schema 的顶层 properties 键    —— 字段存在性
 *
 * 破坏性 = 上述三项中「有删除」。新增不算破坏。
 * 宣告方式：PROJECT.yaml#compat.breaking: true + compat.breakingReason，
 *          或当前版本 CHANGELOG 条目含 BREAKING。
 *
 * 不判「值是否合理」——字段语义变化由 V4（变更说明）承担。
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (isAbsolute(RAW) ? RAW : join(process.cwd(), RAW)) : HERE;

const git = (args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: "pipe" }).trim();

function prevTag() {
  const tags = git(["tag", "--sort=-v:refname"]).split("\n").filter(Boolean);
  if (tags.length < 2) return null;
  return tags[1];   // tags[0] 是当前最新，取它前一个作基线
}

function at(rev, path) {
  try { return git(["show", `${rev}:${path}`]); } catch { return null; }
}

function surface(rev) {
  const projTxt = at(rev, "PROJECT.yaml");
  const pkgTxt = at(rev, "package.json");
  const out = { provides: new Set(), exports: new Set(), schemaProps: new Map() };
  if (projTxt) {
    const p = parseYaml(projTxt);
    for (const x of p.provides ?? []) if (x.id) out.provides.add(String(x.id));
    for (const x of p.provides ?? []) {
      if (!x.contract || !/\.json$/.test(String(x.contract))) continue;
      const raw = at(rev, x.contract);
      if (!raw) continue;
      try {
        const j = JSON.parse(raw);
        const props = j.properties ? Object.keys(j.properties) : [];
        if (props.length) out.schemaProps.set(String(x.id), new Set(props));
      } catch { /* 非 JSON 或非 schema */ }
    }
  }
  if (pkgTxt) {
    try {
      const j = JSON.parse(pkgTxt);
      for (const k of Object.keys(j.exports ?? {})) out.exports.add(k);
    } catch { /* 忽略 */ }
  }
  return out;
}

const prev = prevTag();
if (!prev) { console.log("SKIP  V5  少于两个 tag：无可比较的基线"); process.exit(0); }

const before = surface(prev);
const after = surface("HEAD");
const breaking = [];
for (const id of before.provides) if (!after.provides.has(id)) breaking.push(`provides 删除 ${id}`);
for (const k of before.exports) if (!after.exports.has(k)) breaking.push(`exports 删除 ${k}`);
for (const [id, props] of before.schemaProps) {
  const now = after.schemaProps.get(id);
  if (!now) { breaking.push(`${id}：schema 不复存在`); continue; }
  for (const p of props) if (!now.has(p)) breaking.push(`${id}：schema 字段删除 ${p}`);
}

if (breaking.length === 0) {
  console.log(`PASS  V5  契约面相对 ${prev} 无删除（新增不算破坏）`);
  process.exit(0);
}

const projTxt = existsSync(join(ROOT, "PROJECT.yaml")) ? readFileSync(join(ROOT, "PROJECT.yaml"), "utf8") : "";
const declaredInProject = /compat:\s*\n(?:.*\n)*?\s+breaking:\s*true/.test(projTxt);
const ver = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
const cl = existsSync(join(ROOT, "CHANGELOG.md")) ? readFileSync(join(ROOT, "CHANGELOG.md"), "utf8") : "";
const sec = cl.split(/^##\s+/m).find((x) => x.startsWith(`[${ver}]`)) ?? "";
const declaredInChangelog = /BREAKING/.test(sec);

if (declaredInProject || declaredInChangelog) {
  console.log(`PASS  V5  破坏性变更已宣告（相对 ${prev}）：${breaking.join("; ")}`);
  process.exit(0);
}
console.log(`FAIL  V5  破坏性变更未宣告（相对 ${prev}）：`);
for (const b of breaking) console.log(`        - ${b}`);
console.log("        修复：PROJECT.yaml 加 compat.breaking: true + 理由，或在当前版本 CHANGELOG 写 BREAKING。");
process.exit(1);
