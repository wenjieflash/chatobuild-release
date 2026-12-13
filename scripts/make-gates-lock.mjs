#!/usr/bin/env node
/**
 * 生成 gates.lock.yaml：本块全部门脚本的 sha256 清单。
 *
 * 锁文件本身不是被哈希对象，所以可以覆盖包括验证器在内的所有脚本（无自指矛盾）。
 * 改动任何一个门脚本后必须重新生成 —— 这是「改门必须显式」的代价。
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.name.endsWith(".mjs")) out.push(full);
  }
  return out;
}

const files = walk(join(ROOT, "scripts")).sort();
const lines = [
  "apiVersion: chatobuild-law/v1",
  "kind: GatesLock",
  "version: 1",
  "note: 门脚本的 sha256 清单。改动任何门后运行 npm run gates:lock 重新生成；未重新生成则 audit 会红。",
  "entries:",
];
for (const f of files) {
  lines.push(`  - { path: ${relative(ROOT, f)}, sha256: ${sha(f)} }`);
}
writeFileSync(join(ROOT, "gates.lock.yaml"), lines.join("\n") + "\n");
console.log(`gates.lock.yaml 已生成：${files.length} 个门脚本`);
