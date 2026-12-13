#!/usr/bin/env node
/**
 * 判定器代理：release 块不再自带判定器（判定与交付是两个变更源，D2）。
 * 本文件只负责找到 chatobuild-judge 并把参数原样转交。
 *
 * 解析顺序：$JUDGE_DIR → 同级 ../chatobuild-judge → 失败关闭（不静默跳过）
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const CANDIDATES = [
  process.env.JUDGE_DIR,
  join(HERE, "..", "chatobuild-judge"),
  join(HERE, "node_modules", "@chatobuild", "dsh-judge"),
].filter(Boolean);

const dir = CANDIDATES.find((d) => d && existsSync(join(d, "scripts", "check-oss.mjs")));
if (!dir) {
  console.error("FAIL  前置  找不到判定器块 chatobuild-judge");
  console.error("        解决办法：设置 JUDGE_DIR，或把它克隆为同级目录 ../chatobuild-judge");
  console.error("        为什么失败关闭：拿不到判定器时静默通过，等于没有判定（OS8）");
  process.exit(1);
}
const [script, ...rest] = process.argv.slice(2);
if (!script) { console.error("用法：node scripts/judge.mjs <audit|oss|release|bootstrap|gates|...> [目标目录]"); process.exit(1); }
const MAP = {
  audit: "run-audit.mjs", oss: "check-oss.mjs", release: "check-release.mjs",
  bootstrap: "check-bootstrap.mjs", gates: "check-gates.mjs", fixtures: "run-fixtures.mjs",
};
const file = MAP[script] ?? (script.endsWith(".mjs") ? script : `${script}.mjs`);
try {
  const out = execFileSync(process.execPath, [join(dir, "scripts", file), ...rest], { encoding: "utf8", stdio: "pipe" });
  process.stdout.write(out);
} catch (e) {
  if (e.stdout) process.stdout.write(e.stdout);
  if (e.stderr) process.stderr.write(e.stderr);
  process.exit(e.status ?? 1);
}
