#!/usr/bin/env node
import { libUrl, judgeScriptUrl } from "./lib-resolve.mjs";
/**
 * 自我判定记录（G4-1 · 固定点）：用本块自己的规范判定自己，并把结论落成可复核的文件。
 *
 * 关键限定：这是【自证】，不是【批准】。按 OS0 与 BOOT-2，
 * 发布批准只能由外部按本规范给出；本文件的作用是给外部复核者一份可对照的凭据。
 * 内容不含时间戳，仅由「法规身份 + 各门结论」决定，因此可用 --check 校验是否过期。
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const { versionLine } = await import(libUrl("law-version.mjs"));
const { libDir } = await import("./lib-resolve.mjs");
// run-audit 在 judge 块（本块的判定委托 judge）；不从本地找
const { runAll, verdictOf } = await import(judgeScriptUrl("run-audit.mjs"));

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "SELF-ASSAY.md");
const CHECK = process.argv.includes("--check");

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
// 必须显式指定**被判对象**与**排除 selfOnly 步骤**：
//   - 不传 target：judge 的 runAll 会用 process.argv（release 这里是空），落到 judge 自己的根
//     → 文件写着"本块自审"、实际判的是 judge（外部复核 P1）
//   - 不排除 selfOnly：门锁/自举这些步骤判的是**判定器自己**，混进来会歪曲本块结论
const results = runAll({ target: ROOT, includeSelfOnly: false });
const verdict = verdictOf(results);
const L = [];
L.push("<!-- GENERATED FILE — 改内容请改规范或门，然后运行 node scripts/make-self-assay.mjs -->");
L.push("# 自我判定（固定点）", "");
// 法规身份里**不再嵌 judge 的 gates 源码哈希**。
// 那是判据自身的内容指纹——judge 每加一道门它就变，导致本块 SELF-ASSAY 无谓过期
// （外部复核 P2 指出：judge 升版即过期）。改为记录 judge 的**版本号**：
// 人可读、语义稳定，且同样能回答"这份自证是被哪一版判定器产出的"。
function identityLine() {
  const base = versionLine();   // "law X · rules H (n 条) · gates H (m 个执行器)"
  let judgeVer = "unknown";
  try {
    const scriptsDir = join(libDir(), "..");   // .../chatobuild-judge/scripts
    judgeVer = JSON.parse(readFileSync(join(scriptsDir, "..", "package.json"), "utf8")).version;
  } catch { /* 缺 judge 清单则 unknown */ }
  return base.replace(/gates [0-9a-f]+ \((\d+) 个执行器\)/, `judge v${judgeVer} ($1 个执行器)`);
}
L.push(`> 版本 \`${pkg.version}\` · 法规身份 \`${identityLine()}\``, "");
L.push("## 这份文件是什么", "");
L.push("本块用自己的规范判定自己，并把结论固定下来——这就是固定点。",
  "但它**不是批准**：按 OS0 与 BOOT-2，发布批准只能由外部按本规范给出。",
  "本文件的作用是给外部复核者一份可对照的凭据：他跑同一条命令，应当得到同一结论。", "");
L.push("## 判定结果", "");
L.push("| 步 | 内容 | 结果 | 计数 |");
L.push("|---|---|---|---|");
for (const r of results) {
  const counts = `PASS ${r.pass}${r.fail ? ` · FAIL ${r.fail}` : ""}${r.skip ? ` · SKIP ${r.skip}` : ""}`;
  L.push(`| \`${r.id}\` | ${r.label} | ${r.ok ? "PASS" : "FAIL"} | ${counts} |`);
}
L.push("");
L.push(`**VERDICT: ${verdict}**`, "");
L.push("## 外部复核者怎么用", "");
L.push("```bash");
L.push("git clone https://github.com/wenjieflash/chatobuild-release.git && cd chatobuild-release");
L.push("npm run audit        # 应得到与本文件相同的 VERDICT");
L.push("npm run selfcheck -- --check   # 校验本文件未过期");
L.push("```", "");
L.push("若你的结论与本文件不同，以**你的结论**为准——那说明本块或本规范有问题，需要修。");

const content = L.join("\n") + "\n";
if (CHECK) {
  const disk = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (disk !== content) {
    console.error("FAIL  SELF-ASSAY  docs/SELF-ASSAY.md 与当前状态不一致");
    console.error("修复：node scripts/make-self-assay.mjs");
    process.exit(1);
  }
  console.log(`PASS  SELF-ASSAY  自我判定记录与当前状态一致（VERDICT: ${verdict}）`);
  process.exit(0);
}
mkdirSync(join(ROOT, "docs"), { recursive: true });
writeFileSync(OUT, content, "utf8");
console.log(`docs/SELF-ASSAY.md 已生成 · VERDICT: ${verdict}`);
