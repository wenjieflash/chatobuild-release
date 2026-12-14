#!/usr/bin/env node
/**
 * 本块的自审总入口：判定 + 自证一致性，**两项都跑，不短路**。
 *
 * 为什么不用 `a && b`：`&&` 会在判定红时跳过 selfcheck，于是
 * "SELF-ASSAY 过期"永远没机会被发现——外部复核实测过这个短路
 * （P2：文件停在 0.6.4 而版本已 0.6.5，`--check` 从未被执行到）。
 *
 * 退出码：任一失败即 1。同时打印两项各自的结论，避免"总体红/绿"掩盖细节。
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { judgeScriptUrl } from "./lib-resolve.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const run = (label, file, args) => {
  try {
    const out = execFileSync(process.execPath, [file, ...args], { cwd: ROOT, encoding: "utf8", stdio: "pipe", timeout: 300000 });
    process.stdout.write(out);
    return 0;
  } catch (e) {
    process.stdout.write(String(e.stdout ?? "")); process.stderr.write(String(e.stderr ?? ""));
    return e.status ?? 1;
  }
};

const a = run("判定", join(ROOT, "scripts", "judge.mjs"), ["audit", "."]);
const b = run("自证", join(ROOT, "scripts", "make-self-assay.mjs"), ["--check"]);

console.log(`\n审计汇总：判定 exit=${a} · 自证一致性 exit=${b}`);
process.exit(a === 0 && b === 0 ? 0 : 1);
