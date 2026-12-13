#!/usr/bin/env node
/**
 * 发布渠道门（CH0–CH5）：作用于任意块目录，检查「交到哪里、怎么交」的声明。
 * 只校验声明与清单的内部一致性；跨渠道实体比对无法本地完成时，
 * 必须显式标 external-required —— 不得默认为通过（OS8/C1）。
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

const ARGS = process.argv.slice(2);
const FLAGS = ARGS.filter((a) => a.startsWith("--"));
const RAW = ARGS.find((a) => !a.startsWith("--"));
const TARGET = RAW ? (isAbsolute(RAW) ? RAW : join(process.cwd(), RAW)) : join(HERE, "..");
const OFFLINE = FLAGS.includes("--offline");

/**
 * 探测用地址：外部用户走匿名 HTTPS，作者走 SSH。
 * 用 HTTPS 探测才是 CH1 的真正语义（外部拿得到吗），也让 CI 无需私钥。
 * 可用 RELEASE_CHECK_URL 覆盖（如私有仓库需要 token 时）。
 */
function probeUrl(url) {
  const override = process.env.RELEASE_CHECK_URL;
  if (override) return override;
  const m = /^git@([^:]+):(.+?)(?:\.git)?$/.exec(url ?? "");
  return m ? `https://${m[1]}/${m[2]}.git` : url;
}

/** 用 git ls-remote 测可达性：这是 CH1 与字符串检查的分界。 */
function reachable(url) {
  if (!url) return { ok: false, why: "url 为空" };
  try {
    const out = execFileSync("git", ["ls-remote", "--heads", url], {
      timeout: 20000,
      stdio: "pipe",
      encoding: "utf8",
      env: { ...process.env, GIT_SSH_COMMAND: "ssh -o BatchMode=yes -o ConnectTimeout=10", GIT_TERMINAL_PROMPT: "0" },
    });
    return { ok: true, heads: out.trim() ? out.trim().split("\n").length : 0 };
  } catch (e) {
    const msg = String(e.stderr || e.message || "").split("\n").find((l) => l.trim()) || "unknown";
    return { ok: false, why: msg.trim() };
  }
}
import { versionLine } from "./lib/law-version.mjs";

const read = (p) => readFileSync(join(TARGET, p), "utf8");
const has = (p) => existsSync(join(TARGET, p));

if (!has("PROJECT.yaml")) {
  console.log(`FAIL  前置  缺 PROJECT.yaml：${TARGET}`);
  process.exit(1);
}
const project = parseYaml(read("PROJECT.yaml"));
const release = has("release.manifest.json") ? JSON.parse(read("release.manifest.json")) : null;
const results = [];
console.log(versionLine());
const t = (id, name, fn) => {
  try {
    const d = fn();
    // 约定：返回 { skip: true, detail } 表示「未验证」，不等于通过（OS8）
    if (d && typeof d === "object" && d.skip) results.push([id, name, "skip", d.detail]);
    else results.push([id, name, "pass", typeof d === "string" ? d : "ok"]);
  } catch (e) { results.push([id, name, "fail", e.message]); }
};
const assert = (c, m) => { if (!c) throw new Error(m); };
const pub = project.publish ?? {};
const channels = [pub.primary, ...(pub.mirrors ?? [])].filter(Boolean);

t("CH0", "发布单元与平台解耦（未发布→N/A）", () => {
  if (!release) return "N/A：尚未发布，无清单可检";
  // 判据只在「字段」层面：渠道 id/url 提到平台是正常的，依赖平台私有产物才违规
  const FORBIDDEN_KEYS = ["releasePage", "workflow", "runId", "assetId", "actions", "pipeline", "artifacts", "ciRun"];
  const keys = [];
  (function walk(o) {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { keys.push(k); walk(v); }
  })(release);
  const found = FORBIDDEN_KEYS.filter((k) => keys.includes(k));
  assert(found.length === 0, `清单含平台私有字段：${found.join(", ")}`);
  assert(release.apiVersion === "chatobuild-law/v1" && release.kind === "ReleaseManifest", "清单缺 apiVersion/kind 判别式");
  assert(release.tag === `v${release.version}`, `tag 与 version 不匹配：${release.tag} vs v${release.version}`);
  assert(release.tag && release.tarball?.sha256 && release.files?.length, "清单缺 tag/tarball 哈希/files");
  return `${release.tag} · tarball ${release.tarball.sha256.slice(0, 12)}… · ${release.files.length} 文件`;
});

t("CH1", "渠道可达 + 安装指令平台无关", () => {
  assert(pub.primary, "PROJECT.yaml 缺 publish.primary");
  assert(pub.primary.url, "primary.url 为空：尚无外部可访问地址");
  const cmd = String(pub.installCommand ?? "");
  assert(cmd.length > 0, "缺 publish.installCommand");
  const hosts = ["github.com", "gitee.com", "gitlab.com", "npmjs.com"];
  const hit = hosts.filter((h) => cmd.includes(h));
  assert(hit.length === 0, `安装指令写死了平台域名：${hit.join(", ")}（换渠道就要改命令，违反 CH1）`);
  if (OFFLINE) return { skip: true, detail: "SKIP（--offline）：可达性未验证" };
  const probe = probeUrl(pub.primary.url);
  const r = reachable(probe);
  assert(r.ok, `地址不可达：${r.why}（探测 ${probe}）`);
  return `${probe} · ${r.heads} 个分支可达（匿名 HTTPS）`;
});

t("CH2", "跨渠道同源一致（无法本地比对时必须显式声明）", () => {
  if (!release) return "N/A：尚未发布";
  const tags = new Set(release.channels.map((c) => c.tag));
  const shas = new Set(release.channels.map((c) => c.tarballSha256));
  assert(tags.size === 1, `渠道 tag 不一致：${[...tags].join(" / ")}（版本漂移）`);
  assert(shas.size === 1, `渠道产物哈希不一致：${[...shas].join(" / ")}`);
  assert(release.crossChannelCompare, "缺 crossChannelCompare 字段（本地比对完成还是需外部执行）");
  if (release.channels.length === 1) {
    const c = release.channels[0];
    assert(c.tarballSha256 === release.tarball.sha256, "单渠道哈希与清单 tarball 哈希不一致");
    return `单渠道：${c.id} 声明哈希与清单一致（${c.tarballSha256.slice(0, 12)}…）`;
  }
  if (release.crossChannelCompare === "external-required") {
    return `${[...tags][0]} · 哈希声明一致 · 实体比对需外部执行（已显式声明，未默认通过）`;
  }
  return `${[...tags][0]} · 哈希一致 · 本地已比对`;
});

t("CH3", "渠道数量上限与责任人", () => {
  assert(channels.length <= 2, `渠道 ${channels.length} 个，超过上限 2（一主一镜像）`);
  for (const m of pub.mirrors ?? []) {
    assert(m.syncMechanism, `镜像 ${m.id} 缺 syncMechanism`);
    assert(m.owner, `镜像 ${m.id} 缺 owner`);
  }
  return `${channels.length} 个渠道`;
});

t("CH4", "未验证渠道显式，已验证渠道有证据", () => {
  const list = channels;
  for (const c of list) {
    if (c.verified === true) assert(c.evidence, `渠道 ${c.id} 标为已验证但缺 evidence`);
  }
  const unv = Array.isArray(pub.unverifiedChannels) ? pub.unverifiedChannels : null;
  assert(unv, "缺 publish.unverifiedChannels（必须显式列出未验证渠道）");
  assert(unv.length > 0, "unverifiedChannels 为空：等于宣称全部已验证，需给出证据");
  return `未验证 ${unv.length} 项`;
});

t("CH5", "提供 sha256 清单供外部独立校验", () => {
  if (!release) return "N/A：尚未发布";
  assert(release.files.length > 0, "清单 files 为空");
  const bad = release.files.filter((f) => !/^[0-9a-f]{64}$/.test(f.sha256));
  assert(bad.length === 0, `sha256 格式非法：${bad.map((f) => f.path).join(", ")}`);
  return `${release.files.length} 个文件有 sha256`;
});

const w = Math.max(...results.map(([id, n]) => id.length + n.length + 1));
const LABEL = { pass: "PASS", fail: "FAIL", skip: "SKIP" };
for (const [id, name, st, detail] of results) console.log(`${LABEL[st]}  ${(id + " " + name).padEnd(w)}  ${detail}`);
const nPass = results.filter((r) => r[2] === "pass").length;
const nFail = results.filter((r) => r[2] === "fail").length;
const nSkip = results.filter((r) => r[2] === "skip").length;
console.log(`\n发布渠道就绪：${nPass}/${results.length}` + (nSkip ? ` · 未验证 ${nSkip}（不等于通过）` : ""));
if (nSkip) console.log("⚠️  结论不完整（partial）：存在未验证项，不得引用为「就绪」");
console.log("注意：本门只产证据，不产批准（OS0）。");
process.exit(nFail ? 1 : 0);
