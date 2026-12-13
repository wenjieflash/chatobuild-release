#!/usr/bin/env node
/**
 * 版本与复核检查器（落实 L2-05 V1 / V2）。
 *
 * V1 版本递增：当前三指纹 vs 最近一次发布清单记录的指纹
 *   一致 → 通过
 *   不一致且版本号已递增 → 视为正在准备发布，通过
 *   不一致且未标注「未发布」→ 拒
 * V2 外部复核：已发布版本须有该版本号的复核记录；纯文档版本可在 CHANGELOG 声明 doc-only 免责
 *
 * 规则在 law 的 L2-05（立法），本文件只是判定器（执法）。
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lawIdentity } from "./lib/law-version.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (isAbsolute(RAW) ? RAW : join(process.cwd(), RAW)) : HERE;
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const has = (p) => existsSync(join(ROOT, p));

const results = [];
const emit = (id, st, detail) => { results.push([id, st, detail]); };

// ── V1 ────────────────────────────────────────────────────────────────
(function v1() {
  if (!has("release.manifest.json")) return emit("V1", "SKIP", "无发布清单");
  const manifest = JSON.parse(read("release.manifest.json"));
  const recorded = manifest.lawIdentity;
  if (!recorded) return emit("V1", "SKIP", "发布清单未记录三指纹（旧版清单）");

  const pkg = JSON.parse(read("package.json"));
  if (String(pkg.version) !== String(manifest.version)) {
    return emit("V1", "PASS", `正在准备 ${pkg.version}（上一版 ${manifest.version}）：差异属预期`);
  }
  const now = lawIdentity(ROOT);
  const changed = ["law", "rules", "gates"].filter((k) => String(recorded[k]) !== String(now[k]));
  if (changed.length === 0) return emit("V1", "PASS", `三指纹与发布清单一致（${manifest.tag}）`);

  const detail = changed.map((k) => `${k} ${recorded[k]}→${now[k]}`).join(" · ");
  const cl = has("CHANGELOG.md") ? read("CHANGELOG.md") : "";
  if (/^##\s*\[未发布\]/m.test(cl)) return emit("V1", "PASS", `指纹已变但已标注「未发布」（${detail}）`);
  emit("V1", "FAIL", `指纹已变而未标注未发布（${detail}）：发新版本，或在 CHANGELOG 加「## [未发布]」`);
})();

// ── V2 ────────────────────────────────────────────────────────────────
(function v2() {
  if (!has("PROJECT.yaml")) return emit("V2", "SKIP", "无 PROJECT.yaml");
  if (!/openSourceStatus:\s*published/.test(read("PROJECT.yaml"))) return emit("V2", "SKIP", "未发布，无复核义务");
  const ver = String(JSON.parse(read("package.json")).version);
  // 与 V1 同构：版本号已递增 = 正在准备发布，此时复核尚未发生是预期内的；
  // 发布完成后（清单与包版本一致）本项立即生效。
  if (has("release.manifest.json")) {
    const mv = String(JSON.parse(read("release.manifest.json")).version ?? "");
    if (mv && mv !== ver) return emit("V2", "PASS", `正在准备 ${ver}（上一版 ${mv}）：复核在发布后进行`);
  }

  if (has("docs/EXTERNAL-REVIEW.md") && new RegExp(`v${ver.replace(/\./g, "\\.")}\\s*复核`).test(read("docs/EXTERNAL-REVIEW.md"))) {
    return emit("V2", "PASS", `v${ver} 有外部复核记录`);
  }
  const cl = has("CHANGELOG.md") ? read("CHANGELOG.md") : "";
  const sec = cl.split(/^##\s+/m).find((x) => x.startsWith(`[${ver}]`)) ?? "";
  // 必须是结构化声明行，而不是正文里提到「doc-only」这个词
  // （此前把解释文字当成声明，属「提及 vs 声明」误判，第三次重犯）
  if (/^\s*doc-only:\s*true\s*$/m.test(sec)) return emit("V2", "PASS", `v${ver} 显式声明 doc-only: true（免复核）`);
  emit("V2", "FAIL", `v${ver} 已发布但无外部复核记录：补复核段，或声明 doc-only`);
})();

const LABEL = { PASS: "PASS", FAIL: "FAIL", SKIP: "SKIP" };
for (const [id, st, d] of results) console.log(`${LABEL[st]}  ${id}  ${d}`);
process.exit(results.some((r) => r[1] === "FAIL") ? 1 : 0);
