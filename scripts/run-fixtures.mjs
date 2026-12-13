#!/usr/bin/env node
/**
 * golden fixtures：给门本身做测试。
 *
 * 判据：门对示例块的判定必须与 fixtures/expectations.yaml 逐条一致——
 * 既不许漏报（该失败的没失败），也不许多报（不该失败的失败了）。
 * 这是「门可信」的硬证据：能证明门不是随便说通过。
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OFFLINE = process.argv.includes("--offline");
const spec = parseYaml(readFileSync(join(ROOT, "fixtures/expectations.yaml"), "utf8"));

function runGate(gate, dir) {
  let out = "";
  try {
    const args = [join(ROOT, "scripts", `${gate}.mjs`), join(ROOT, "fixtures", dir)];
    if (OFFLINE) args.push("--offline");
    out = execFileSync(process.execPath, args, {
      encoding: "utf8", stdio: "pipe", timeout: 120000,
    });
  } catch (e) {
    out = String(e.stdout ?? "") + String(e.stderr ?? "");
  }
  const lines = out.split("\n").filter((l) => /^(PASS|FAIL|SKIP)\s{2}/.test(l));
  const parsed = lines.map((l) => {
    const m = /^(PASS|FAIL|SKIP)\s{2}(\S+)/.exec(l);
    return { status: m[1], id: m[2], line: l.trim() };
  });
  return { parsed, raw: out };
}

let failures = 0;
const rows = [];
for (const fx of spec.fixtures) {
  for (const [gate, exp] of Object.entries(fx.gates)) {
    const { parsed, raw } = runGate(gate, fx.dir);
    const actual = Object.fromEntries(parsed.map((p) => [p.id, p.status]));
    const fails = parsed.filter((p) => p.status === "FAIL").map((p) => p.id);
    const skips = parsed.filter((p) => p.status === "SKIP").map((p) => p.id);
    const problems = [];

    let want = exp.expect;
    if (OFFLINE && (spec.networkDependent ?? []).some((id) => exp.ids?.includes(id) || exp.failIds?.includes(id))) {
      if (want === "pass") want = "pass-with-skip";
    }
    if (want === "pass") {
      const unexpected = fails;
      if (unexpected.length) problems.push(`期望全绿，实际失败：${unexpected.join(", ")}`);
      // SKIP 必须显式声明（allowSkip），否则视为异常——未验证不能冒充通过（OS8）
      const allowed = new Set(exp.allowSkip ?? []);
      const extraSkips = skips.filter((x) => !allowed.has(x));
      if (extraSkips.length) problems.push(`未声明的 SKIP：${extraSkips.join(", ")}（如需允许，写入 allowSkip）`);
      for (const id of exp.ids ?? []) if (!actual[id]) problems.push(`缺少检查项 ${id}（门没输出这一项）`);
    } else if (want === "pass-with-skip") {
      if (fails.length) problems.push(`期望仅 SKIP，实际失败：${fails.join(", ")}`);
      if (!skips.length) problems.push("期望至少一项 SKIP（离线），实际没有");
    } else {
      const expected = new Set(exp.failIds ?? []);
      const missing = [...expected].filter((id) => !fails.includes(id));
      const extra = fails.filter((id) => !expected.has(id));
      if (missing.length) problems.push(`漏报（应失败却通过）：${missing.join(", ")}`);
      if (extra.length) problems.push(`多报（不该失败却失败）：${extra.join(", ")}`);
      for (const needle of exp.mustContain ?? []) if (!raw.includes(needle)) problems.push(`输出缺少「${needle}」`);
    }
    if (problems.length) failures++;
    rows.push({ fx: fx.dir, gate, want, fails, skips, problems });
  }
}

console.log("golden fixtures · 门的判定 vs 预期\n");
const w1 = Math.max(...rows.map((r) => r.fx.length)), w2 = Math.max(...rows.map((r) => r.gate.length));
for (const r of rows) {
  const mark = r.problems.length ? "FAIL" : "PASS";
  console.log(`${mark}  ${r.fx.padEnd(w1)}  ${r.gate.padEnd(w2)}  期望 ${r.want} · 实际失败 [${r.fails.join(",") || "-"}]${r.skips.length ? ` · SKIP [${r.skips.join(",")}]` : ""}`);
  for (const p of r.problems) console.log(`      ↳ ${p}`);
}
console.log(`\n${rows.length - failures}/${rows.length} 项一致`);
process.exit(failures ? 1 : 0);
