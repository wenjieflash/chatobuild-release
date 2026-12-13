#!/usr/bin/env node
/**
 * 主体与授权检查器（落实 L2-01 S13–S16）。
 *
 * 注意分层：规则在 law 块的 corpus/statutes/L2-01（立法），本文件只是判定器（执法）。
 * 用法：node check-authority.mjs [块目录]
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";
import { versionLine } from "./lib/law-version.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (isAbsolute(RAW) ? RAW : join(process.cwd(), RAW)) : HERE;
const OFFLINE = ARGS.includes("--offline");

if (!existsSync(join(ROOT, "PROJECT.yaml"))) {
  console.log(`FAIL  前置  该目录没有 PROJECT.yaml：${ROOT}`);
  process.exit(1);
}
const project = parseYaml(readFileSync(join(ROOT, "PROJECT.yaml"), "utf8"));
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const results = [];
const t = (id, fn) => {
  try {
    const d = fn();
    if (d && typeof d === "object" && d.skip) results.push([id, "SKIP", d.detail]);
    else results.push([id, "PASS", typeof d === "string" ? d : "ok"]);
  } catch (e) { results.push([id, "FAIL", e.message]); }
};
const assert = (c, m) => { if (!c) throw new Error(m); };

const auths = project.authorizations ?? [];
const published = String(project.openSourceStatus ?? "") === "published";
const BASIS_ID = /^(A[1-7]|P[1-7]|C1|S\d+|OS\d+|CH\d+|BOOT-\d|GATE-[A-Z]+)$/;

// S13 · 依据须可解析，且必须锚到宪法层
t("S13", () => {
  if (!Array.isArray(project.authorizations)) return { skip: true, detail: "未声明 authorizations" };
  if (auths.length === 0) return "无授权记录";
  const bad = [];
  for (const a of auths) {
    const refs = a.basisRef;
    if (!Array.isArray(refs) || refs.length === 0) { bad.push(`${a.grantee ?? "?"}：缺 basisRef`); continue; }
    const invalid = refs.filter((r) => !BASIS_ID.test(String(r)));
    if (invalid.length) bad.push(`${a.grantee ?? "?"}：不可解析 ${invalid.join(",")}`);
    if (!refs.some((r) => /^(A[1-7]|P[1-7]|C1)$/.test(String(r)))) bad.push(`${a.grantee ?? "?"}：未锚到宪法层（A/P/C1）`);
  }
  assert(bad.length === 0, bad.join("; "));
  return `${auths.length} 条授权的依据均可解析且锚到宪法`;
});

// S14 · 范围重确认：须有 reconfirmedAt 且不超过 12 个月
t("S14", () => {
  if (!Array.isArray(project.authorizations)) return { skip: true, detail: "未声明 authorizations" };
  if (auths.length === 0) return "无授权记录";
  const now = Date.now();
  const stale = [];
  for (const a of auths) {
    const at = a.reconfirmedAt ?? a.grantedAt;
    const d = Date.parse(at);
    if (Number.isNaN(d)) { stale.push(`${a.grantee ?? "?"}：缺 reconfirmedAt`); continue; }
    const days = Math.floor((now - d) / 86400000);
    if (days > 365) stale.push(`${a.grantee ?? "?"}：${days} 天未重确认`);
  }
  assert(stale.length === 0, stale.join("; "));
  return `${auths.length} 条授权均在重确认期内`;
});

// S15 · 已发布块必须有唯一对外发言人，且必须是人
t("S15", () => {
  if (!published) return { skip: true, detail: "未发布，不要求发言人" };
  const sp = project.spokesperson;
  assert(sp, "已发布但缺 spokesperson：谁能代表本块对外承诺？");
  assert(!/^(块|block|ai|系统|system|团队|team)$/i.test(String(sp)), `对外发言人必须是人，当前：${sp}`);
  return `发言人 ${sp}`;
});

// S16 · 沉默不构成撤回：已发布块须在有效期内有新版本，或显式 EOL
t("S16", () => {
  if (!published) return { skip: true, detail: "未发布，无对外承诺" };
  const eol = project.eol ?? [];
  if (eol.length) {
    const bad = eol.filter((e) => !e.version || !e.supersededBy || !e.reason || !e.effectiveDate);
    assert(bad.length === 0, `EOL 声明须含四要素（版本/继任/原因/生效日）：${bad.map((e) => e.version ?? "?").join(", ")}`);
    return `${eol.length} 条 EOL 均具备四要素`;
  }
  if (OFFLINE) return { skip: true, detail: "离线，未检查 tag 时效" };
  const validDays = project.environment?.validDays ?? 180;
  let last = "";
  try {
    last = execFileSync("git", ["describe", "--tags", "--abbrev=0"], { cwd: ROOT, encoding: "utf8", stdio: "pipe" }).trim();
    const d = execFileSync("git", ["log", "-1", "--format=%cI", last], { cwd: ROOT, encoding: "utf8", stdio: "pipe" }).trim();
    const days = Math.floor((Date.now() - Date.parse(d)) / 86400000);
    assert(days <= validDays, `最近发布 ${last} 已 ${days} 天（有效期 ${validDays}）：须发新版本，或显式 EOL——沉默不构成撤回`);
    return `${last} · ${days}/${validDays} 天`;
  } catch (e) {
    if (/已 \d+ 天/.test(String(e.message))) throw e;
    return { skip: true, detail: `无法读取 tag 时间（${String(e.message).split("\n")[0]}）` };
  }
});

console.log(versionLine());
const w = Math.max(...results.map(([id]) => id.length));
const LABEL = { PASS: "PASS", FAIL: "FAIL", SKIP: "SKIP" };
for (const [id, st, d] of results) console.log(`${LABEL[st]}  ${id.padEnd(w)}  ${d}`);
const nFail = results.filter((r) => r[1] === "FAIL").length;
const nSkip = results.filter((r) => r[1] === "SKIP").length;
console.log(`\n主体与授权：${results.length - nFail}/${results.length} 通过${nSkip ? ` · 未验证 ${nSkip}` : ""}`);
process.exit(nFail ? 1 : 0);
