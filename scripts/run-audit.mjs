#!/usr/bin/env node
/**
 * 一条命令产出完整审计结论（G3-1）。
 *
 * 输出约定：
 *   首行  法规身份（law / rules / gates）—— 结论可归属
 *   中间  每一步一行 PASS/FAIL + 计数
 *   末行  VERDICT: PASS / FAIL —— 单一结论，便于机器与人同时读取
 *
 * 供 make-self-assay 复用：导出 runAll()。
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { versionLine } from "./lib/law-version.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export const STEPS = [
  { id: "BOOT", script: "check-bootstrap.mjs", args: [], label: "自举条款" },
  { id: "OSS", script: "check-oss.mjs", args: [], label: "开源就绪" },
  { id: "CH", script: "check-release.mjs", args: [], label: "发布渠道" },
  { id: "FIXTURE", script: "run-fixtures.mjs", args: [], label: "门自身的测试" },
  { id: "GATE", script: "check-gates.mjs", args: ["--tamper-test"], label: "门锁与篡改" },
  { id: "AUTH", script: "check-authority.mjs", args: [], label: "主体与授权" },
  { id: "COMPAT", script: "check-compat.mjs", args: [], label: "契约级兼容（V5）" },
  { id: "COVERAGE", script: "check-coverage.mjs", args: ["--self-test"], label: "判据覆盖（JD8）" },
  { id: "SINGLESRC", script: "check-single-source.mjs", args: [], label: "单一来源" },
  { id: "VERSION", script: "check-version.mjs", args: [], label: "版本递增（V1）" },
];

export function runAll({ cwd = ROOT } = {}) {
  return STEPS.map((s) => {
    let out = "";
    let ok = true;
    try {
      out = execFileSync(process.execPath, [join(ROOT, "scripts", s.script), ...s.args], {
        cwd, encoding: "utf8", stdio: "pipe", timeout: 180000,
      });
    } catch (e) {
      ok = false;
      out = String(e.stdout ?? "") + String(e.stderr ?? "");
    }
    const lines = out.split("\n");
    const pass = lines.filter((l) => l.startsWith("PASS")).length;
    const fail = lines.filter((l) => l.startsWith("FAIL")).length;
    const skip = lines.filter((l) => l.startsWith("SKIP")).length;
    return { ...s, ok, pass, fail, skip, out };
  });
}

export function verdictOf(results) {
  return results.every((r) => r.ok) ? "PASS" : "FAIL";
}

if (process.argv[1] && process.argv[1].endsWith("run-audit.mjs")) {
  const verbose = process.argv.includes("--verbose");
  const results = runAll();
  console.log(versionLine());
  console.log("");
  const w = Math.max(...results.map((r) => r.label.length));
  for (const r of results) {
    const counts = `PASS ${r.pass}${r.fail ? ` · FAIL ${r.fail}` : ""}${r.skip ? ` · SKIP ${r.skip}` : ""}`;
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.label.padEnd(w)}  ${counts}`);
    if (verbose || !r.ok) for (const l of r.out.split("\n")) if (/^(FAIL|SKIP)/.test(l)) console.log(`      ${l}`);
  }
  const v = verdictOf(results);
  console.log("");
  console.log(`VERDICT: ${v === "PASS" ? "PASS" : `FAIL（${results.filter((r) => !r.ok).map((r) => r.id).join(", ")}）`}`);
  console.log("注意：本结论只产证据，不产批准（OS0）；发布批准只能由外部给出（BOOT-2）。");
  process.exit(v === "PASS" ? 0 : 1);
}
