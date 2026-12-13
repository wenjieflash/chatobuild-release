#!/usr/bin/env node
/**
 * 版本递增检查器（落实 L2-05 V1）。
 *
 * 判据是机器可比的：比较当前三指纹与「最近一次发布清单」记录的三指纹。
 *   一致           → 通过（主干与发布态同步）
 *   不一致且未标注 → 拒绝（主干有未发布变更，但 CHANGELOG 没说）
 *
 * 设计意图：不阻止未发布状态，只强制它**可见**（A5：未声明的状态会腐化）。
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lawIdentity } from "./lib/law-version.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (isAbsolute(RAW) ? RAW : join(process.cwd(), RAW)) : HERE;

const manifestPath = join(ROOT, "release.manifest.json");
if (!existsSync(manifestPath)) {
  console.log("SKIP  V1  无发布清单：尚无发布可比较");
  process.exit(0);
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const recorded = manifest.lawIdentity;
if (!recorded) {
  console.log("SKIP  V1  发布清单未记录三指纹（旧版清单）：无法比较");
  process.exit(0);
}
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
// 版本号已递增 = 正在准备一次发布，此时指纹与上一版不同是预期内的
if (String(pkg.version) !== String(manifest.version)) {
  console.log(`PASS  V1  正在准备 ${pkg.version}（上一版 ${manifest.version}）：指纹差异属预期`);
  process.exit(0);
}
const now = lawIdentity(ROOT);
const changed = ["law", "rules", "gates"].filter((k) => String(recorded[k]) !== String(now[k]));

if (changed.length === 0) {
  console.log(`PASS  V1  三指纹与发布清单一致（${manifest.tag}）：主干与发布态同步`);
  process.exit(0);
}

const cl = existsSync(join(ROOT, "CHANGELOG.md")) ? readFileSync(join(ROOT, "CHANGELOG.md"), "utf8") : "";
const declared = /^##\s*\[未发布\]/m.test(cl);
const detail = changed.map((k) => `${k} ${recorded[k]}→${now[k]}`).join(" · ");

if (declared) {
  console.log(`PASS  V1  指纹已变但 CHANGELOG 已标注「未发布」（${detail}）`);
  process.exit(0);
}
console.log(`FAIL  V1  指纹已变而未标注未发布（${detail}）`);
console.log("        修复二选一：发新版本，或在 CHANGELOG 顶部加「## [未发布]」段。");
process.exit(1);
