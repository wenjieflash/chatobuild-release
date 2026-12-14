#!/usr/bin/env node
import { libUrl } from "./lib-resolve.mjs";
/**
 * 首次发布流水线（A6 减速带：默认只出计划，--yes 才执行）。
 *
 * 前置条件（fail-closed）：
 *   1. 工作区干净（不得有未提交改动）
 *   2. 除渠道可达性外的全部门通过
 *   3. 远端可达（仓库必须由凭据持有者先创建——本脚本不创建仓库）
 *
 * 执行：设置 origin → 推送分支 → 打 tag → 再跑发布门 → 输出结论
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const { parse as parseYaml } = await import(libUrl("yaml-lite.mjs"));
const { versionLine } = await import(libUrl("law-version.mjs"));

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const YES = ARGS.includes("--yes");
const RAWARG = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAWARG ? (RAWARG.startsWith("/") ? RAWARG : join(process.cwd(), RAWARG)) : HERE;
const project = parseYaml(readFileSync(join(ROOT, "PROJECT.yaml"), "utf8"));
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const URL = project.publish?.primary?.url;
const TAG = `v${pkg.version}`;

const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", stdio: "pipe", ...opts }).trim();
const tryRun = (cmd, args) => { try { return { ok: true, out: run(cmd, args) }; } catch (e) { return { ok: false, err: String(e.stderr || e.message).split("\n").find((l) => l.trim())?.trim() }; } };

console.log(versionLine());
console.log(`发布计划：${pkg.name} ${TAG} → ${URL}\n`);

// ── 前置 1：工作区干净 ────────────────────────────────────────────────
const status = run("git", ["status", "--porcelain"]);
const clean = status === "";
console.log(`${clean ? "PASS" : "FAIL"}  工作区干净${clean ? "" : `（${status.split("\n").length} 项未提交）`}`);

// ── 前置 2：git 身份已配置（打 tag 需要 committer；漏了就只推分支不打 tag）──
const ident = tryRun("git", ["config", "user.email"]);
const nameOk = tryRun("git", ["config", "user.name"]);
const hasIdent = ident.ok && nameOk.ok && !!ident.out;
console.log(`${hasIdent ? "PASS" : "FAIL"}  git 身份已配置${hasIdent ? `（${nameOk.out} <${ident.out}>）` : "：git tag -a 需要 committer，缺失会导致只推分支不打 tag"}`);

// ── 前置 3：除渠道外的门全绿 ──────────────────────────────────────────
// 1) 目标块自检（各块门数不同，跑它自己的 audit）
const auditCmd = pkg.scripts?.audit;
const audit = auditCmd ? tryRun("sh", ["-c", auditCmd]) : { ok: false, err: "package.json 缺 scripts.audit" };
console.log(`${audit.ok ? "PASS" : "FAIL"}  npm run audit（目标块自检）${audit.ok ? "" : `：${audit.err?.split("\n")[0] ?? ""}`}`);

// 2) 规范判定：用本块（规范所在块）的判定器指向目标块 —— 自检通过 ≠ 够格发布
const judge = [];
// 判定器已迁出本块（D2）：经由 judge.mjs 代理，找不到就失败关闭
for (const [alias, label] of [["oss", "check-oss"], ["release", "check-release"], ["bootstrap", "check-bootstrap"], ["gates", "check-gates"]]) {
  const r = tryRun(process.execPath, [join(HERE, "scripts", "judge.mjs"), alias, ROOT]);
  judge.push([label, r.ok]);
  console.log(`${r.ok ? "PASS" : "FAIL"}  规范判定 ${label}`);
}
const judgeOk = judge.every(([, ok]) => ok);

// ── 前置 4：远端可达 ──────────────────────────────────────────────────
let reach = { ok: false };
if (URL) {
  reach = tryRun("git", ["ls-remote", "--heads", URL], {
    env: { ...process.env, GIT_SSH_COMMAND: "ssh -o BatchMode=yes -o ConnectTimeout=10" },
  });
}
console.log(`${reach.ok ? "PASS" : "FAIL"}  远端可达${reach.ok ? `（${reach.out ? reach.out.split("\n").length : 0} 个分支）` : `：${reach.err ?? "url 缺失"}`}`);

const branch = (tryRun("git", ["rev-parse", "--abbrev-ref", "HEAD"]).out || "main");
const commits = tryRun("git", ["rev-list", "--count", "HEAD"]).out;
const tagExists = tryRun("git", ["rev-parse", "-q", "--verify", TAG]).ok;

console.log(`\n将执行：`);
console.log(`  1) git remote set-url origin ${URL}（如无则 add）`);
console.log(`  2) git push -u origin ${branch}　（${commits} 个提交）`);
console.log(`  3) git tag ${TAG} ${tagExists ? "（已存在，跳过）" : ""} && git push origin ${TAG}`);
console.log(`  4) 重跑 check-release，确认 CH1 转绿并可生成 release manifest\n`);

const blockers = [];
if (!clean) blockers.push("工作区有未提交改动");
if (!audit.ok) blockers.push("目标块 npm run audit 未通过");
if (!judgeOk) blockers.push(`规范判定未通过：${judge.filter(([, ok]) => !ok).map(([g]) => g).join(", ")}`);
if (!hasIdent) blockers.push("git 身份未配置：git config user.name/user.email（建议 repo-local）");
if (!URL) blockers.push("publish.primary.url 缺失");
if (!reach.ok) blockers.push(`远端不可达：${reach.err ?? "未知"}（仓库需先由凭据持有者创建）`);

if (blockers.length) {
  console.log(`⛔ 阻塞 ${blockers.length} 项：`);
  for (const b of blockers) console.log(`  - ${b}`);
  if (!reach.ok) {
    console.log(`\n需要人工动作（唯一一项）：在 GitHub 创建空仓库，不要勾选 README/.gitignore/license。`);
    const suggested = String(project.id ?? pkg.name ?? "block").replace(/^@[^/]+\//, "").replace(/^dsh-/, "chatobuild-");
    console.log(`  https://github.com/new?name=${suggested}`);
    console.log(`本机已具备 SSH 推送身份（wenjieflash），但没有创建仓库所需的 API 凭据。`);
  }
  process.exit(2);
}

if (!YES) {
  console.log("以上为计划（dry-run）。确认无误后执行：npm run publish -- --yes");
  process.exit(0);
}

// ── 执行 ──────────────────────────────────────────────────────────────
const hasOrigin = tryRun("git", ["remote", "get-url", "origin"]).ok;
run("git", hasOrigin ? ["remote", "set-url", "origin", URL] : ["remote", "add", "origin", URL]);
console.log("✓ origin 已设置");
run("git", ["push", "-u", "origin", branch]);
console.log(`✓ 已推送 ${branch}`);
if (!tagExists) run("git", ["tag", "-a", TAG, "-m", `release ${TAG}`]);
run("git", ["push", "origin", TAG]);
console.log(`✓ 已推送 ${TAG}`);
const after = tryRun(process.execPath, [join(HERE, "scripts", "judge.mjs"), "release", ROOT]);
console.log("\n--- 发布门复检 ---");
console.log(after.ok ? after.out : after.err);
process.exit(after.ok ? 0 : 1);
