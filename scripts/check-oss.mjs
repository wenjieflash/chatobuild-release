#!/usr/bin/env node
/**
 * 开源就绪门（通用）：对任意块目录执行，产出证据；不产出批准（OS0）。
 *
 * 用法：node check-oss.mjs [块目录]   默认当前块
 * 退出码 0 表示 7 条全部通过；非 0 表示存在未就绪项。
 * 零外部依赖。
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";
import { versionLine } from "./lib/law-version.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ARGS = process.argv.slice(2);
const FLAGS = ARGS.filter((a) => a.startsWith("--"));
const RAW = ARGS.find((a) => !a.startsWith("--"));
const TARGET = RAW ? (isAbsolute(RAW) ? RAW : join(process.cwd(), RAW)) : join(HERE, "..");
const read = (p) => readFileSync(join(TARGET, p), "utf8");
const has = (p) => existsSync(join(TARGET, p));

const results = [];
console.log(versionLine());
const t = (id, name, fn) => {
  try { const d = fn(); results.push([id, name, true, typeof d === "string" ? d : "ok"]); }
  catch (e) { results.push([id, name, false, e.message]); }
};
const assert = (c, m) => { if (!c) throw new Error(m); };

const pkg = has("package.json") ? JSON.parse(read("package.json")) : {};
const project = has("PROJECT.yaml") ? parseYaml(read("PROJECT.yaml")) : {};
const readme = has("README.md") ? read("README.md") : "";
const changelog = has("CHANGELOG.md") ? read("CHANGELOG.md") : "";

if (!pkg.name) {
  console.log(`FAIL  前置  该目录不是可评估的块（缺 package.json#name）：${TARGET}`);
  console.log("\n开源就绪：0/8");
  console.log("注意：本门只产证据，不产批准（OS0）。");
  process.exit(1);
}


// ── 通用工具 ────────────────────────────────────────────────────────────
function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === ".git" || e.name === "node_modules") continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out); else out.push(full);
  }
  return out;
}
// ── 发售物范围的确定（此前不分青红皂白把磁盘上所有文件当发售物）──────────
// 实测教训：对一个有构建产物的项目，coverage/ build/ reports/ 里 73 个文件被当成
// 「要交出去的东西」，其中 58 个来自 coverage/tmp。它们其实被 .gitignore 排除、
// 从未进入版本控制，根本不会交给任何人。
// 顺序：package.json#files（最明确）→ git 追踪的文件 → 排除 .gitignore 常见产物目录 → 全量
function gitTrackedFiles() {
  try {
    const out = execFileSync("git", ["ls-files", "-z"], { cwd: TARGET, encoding: "utf8", stdio: "pipe" });
    return out.split("\0").filter(Boolean).map((f) => join(TARGET, f)).filter((f) => existsSync(f));
  } catch { return null; }
}
const files = has("package.json") ? walk(TARGET) : [];
const shipped = (() => {
  const declared = pkg.files ?? [];
  if (declared.length) {
    const picks = [];
    for (const entry of declared) {
      const full = join(TARGET, entry);
      if (!existsSync(full)) continue;
      if (statSync(full).isDirectory()) walk(full, picks); else picks.push(full);
    }
    return picks;
  }
  const tracked = gitTrackedFiles();
  if (tracked) return tracked;
  // 非 git 仓库：按通行产物目录排除（宁可少检，也不制造假失败）
  const NOISE = /(^|[\/])(node_modules|coverage|dist|build|out|reports|\.handoff|\.next|\.cache)([\/]|$)/;
  return files.filter((f) => !NOISE.test(relative(TARGET, f)));
})();
// ── 绝对路径判据：本机真实家目录，而不是任何 /Users/ 前缀 ────────────────
// 实测教训（对 chatobuild-handoff）：旧判据（任何 /Users/）报了 12 处，
// 其中只有 6 处是真泄漏；其余是：
//   · 检测器自身的正则（/\/Users\//）—— 自指
//   · 脱敏测试的虚构夹具（/Users/alice/…）
//   · 文档里作为反例的 grep 命令与占位符（/Users/|/home/、/Users/...）
// 判据改为「本机真实家目录」后，上述三类自然不再命中。
// 检测器不得匹配自身：拼接构造，避免字面量出现在源码里
const HOME_MARK = "/" + homedir().split("/").slice(1).join("/");
const GENERIC_USER_PATH = /(?:\/Users\/|\/home\/)([A-Za-z0-9._-]+)/g;
const PLACEHOLDER = new Set(["alice", "bob", "you", "user", "example", "someone", "name", "username", "...", "…", "x", "xxx"]);

t("OS1", "有公开契约与版本号", () => {
  assert(/^\d+\.\d+\.\d+$/.test(pkg.version ?? ""), `version 不是 semver：${pkg.version}`);
  // exports 是「已发布 npm 包」的封装约定。private 包不发 npm，
  // 要求它声明 exports 等于把我们的发布方式当成通用要求（对 handoff 实测暴露）。
  if (pkg.private !== true) {
    assert(pkg.exports && Object.keys(pkg.exports).length > 0, "package.json 缺 exports（外部只能靠内部路径访问）");
  }
  const contracts = files.filter((f) => /schema[\\/].*\.json$|\.schema\.json$|constitution\.v1\.yaml$|statutes[\\/].*\.yaml$/.test(f));
  assert(contracts.length > 0, "找不到任何对外契约文件（schema / 法条 / 协议）");
  assert(has("LICENSE"), "缺 LICENSE：使用许可属于「外部必须知道的条件」（A1）");
  const lic = read("LICENSE");
  const declared = String(pkg.license ?? "");
  const guess = /MIT/.test(lic) ? "MIT" : /Apache License/.test(lic) ? "Apache-2.0" : "unknown";
  assert(guess === declared, `LICENSE 内容(${guess}) 与 package.json license(${declared}) 不一致`);
  return `${pkg.version} · 契约 ${contracts.length} 份 · ${declared}`;
});

t("OS2", "环境矩阵已声明且未验证项非空（A2）", () => {
  const env = project.environment;
  assert(env, "PROJECT.yaml 缺 environment 段");
  assert(Array.isArray(env.verified) && env.verified.length > 0, "environment.verified 为空");
  assert(Array.isArray(env.unverified) && env.unverified.length > 0, "environment.unverified 为空：等于假装跨平台");
  return `已验证 ${env.verified.length} · 未验证 ${env.unverified.length}`;
});

t("OS3", "自检命令可复现（A3）", () => {
  // 载体不唯一：check / test / verify / quality 任一都算「外部能自己判定」
  const cmd = pkg.scripts?.check ?? pkg.scripts?.test ?? pkg.scripts?.verify ?? pkg.scripts?.quality;
  assert(cmd, "package.json 缺可复现的验证入口（check/test/verify/quality 任一）：外部无法自己判定");
  execFileSync("sh", ["-c", cmd], { cwd: TARGET, stdio: "pipe", timeout: 120000 });
  return cmd;
});

t("OS4", "README 5 分钟跑通（A4）", () => {
  assert(readme, "缺 README.md");
  const qs = readme.split(/^##\s+/m).find((s) => /快速|Quick|上手|用法/.test(s.slice(0, 20)));
  assert(qs, "README 缺「快速开始/用法」段");
  assert(/```/.test(qs), "快速开始段没有可复制代码块");
  const lines = qs.trim().split("\n").length;
  assert(lines <= 20, `快速开始 ${lines} 行，超过上限 20（注意力预算）`);
  return `${lines} 行`;
});

t("OS5", "兼容承诺与变更记录（A5）", () => {
  assert(changelog, "缺 CHANGELOG.md");
  const v = pkg.version ?? "";
  assert(changelog.includes(v) || changelog.includes(v.split(".").slice(0, 2).join(".")), `CHANGELOG 没有当前版本 ${v} 的条目`);
  const major = Number(v.split(".")[0]);
  if (major === 0) assert(/未承诺|no compatibility|unstable/i.test(changelog), "主版本 0 必须声明「未承诺兼容」");
  return `v${v}${major === 0 ? " · 未承诺兼容" : ""}`;
});

t("OS6", "不伤害使用者（A6）", () => {
  assert(pkg.name, "缺 package.json#name：无法确定发售物范围（空集不算通过，见 OS8）");
  assert(shipped.length > 0, "发售物为空：无对象可检，不得报通过（OS8）");
  const secretish = shipped.filter((f) => /\.env$|\.pem$|id_rsa|credentials/i.test(f) && !/example|sample/i.test(f)).map((f) => relative(TARGET, f));
  assert(secretish.length === 0, `疑似密钥文件：${secretish.join(", ")}`);
  const textShipped = shipped.filter((f) => /\.(mjs|js|cjs|ts|json|yaml|yml|md|txt)$/.test(f));
  const leaky = textShipped.filter((f) => readFileSync(f, "utf8").includes(HOME_MARK));
  // 其他用户的路径：可能是夹具或反例，只提示不计失败（无法机械区分，故不冒充判定）
  const suspicious = [];
  for (const f of textShipped) {
    if (leaky.includes(f)) continue;
    const txt = readFileSync(f, "utf8");
    for (const m of txt.matchAll(GENERIC_USER_PATH)) {
      if (!PLACEHOLDER.has(m[1])) { suspicious.push(`${relative(TARGET, f)}（${m[1]}）`); break; }
    }
  }
  assert(leaky.length === 0, `含本地绝对路径：${leaky.map((f) => relative(TARGET, f)).join(", ")}`);
  const skillYaml = has("skill/skill.yaml") ? parseYaml(read("skill/skill.yaml")) : null;
  if (skillYaml) {
    const perms = skillYaml.permissions ?? [];
    assert(perms.length > 0, "skill.yaml 未声明 permissions（未声明即默认可写）");
    if (String(project.layer ?? "").startsWith("L1")) {
      assert(perms.every((p) => p === "fs.read"), `法规块只允许 fs.read，实际：${perms.join(", ")}`);
    }
  }
  const base = `发售物 ${shipped.length} 个 · 无密钥 · 无本机路径 · 权限最小`;
  return suspicious.length ? `${base} · 提示 ${suspicious.length} 处他人路径（夹具/反例可能，须人工确认）：${suspicious.slice(0, 3).join(", ")}` : base;
});

t("OS7", "依赖有界且全公开（A7）", () => {
  assert(pkg.name, "缺 package.json#name：依赖清单不可知，不得报通过（OS8）");
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const privateDeps = Object.entries(deps).filter(([k, v]) => /^file:|^link:/.test(String(v)) || !/^(@[a-z0-9-]+\/)?[a-z0-9.-]+$/.test(k));
  assert(privateDeps.length === 0, `私有/本地依赖：${privateDeps.map(([k]) => k).join(", ")}`);
  return Object.keys(deps).length === 0 ? "零依赖" : `${Object.keys(deps).length} 个公开依赖`;
});

t("OS9", "契约声明的每一项都在实现中存在（A1）", () => {
  const declared = [];
  for (const p of project.provides ?? []) if (p.contract) declared.push(p.contract);
  const ex = pkg.exports ?? {};
  for (const v of Object.values(ex)) {
    if (typeof v === "string") declared.push(v);
    else if (v && typeof v === "object") for (const vv of Object.values(v)) if (typeof vv === "string") declared.push(vv);
  }
  const dist = project.distribution ?? {};
  for (const k of ["packageJson", "cordisPatch", "skillManifest"]) if (dist[k]) declared.push(dist[k]);
  const uniq = [...new Set(declared)];
  assert(uniq.length > 0, "无任何对外契约声明：无法证明实现了承诺");
  const missing = uniq.filter((p) => !has(p));
  assert(missing.length === 0, `契约声明的文件不存在：${missing.join(", ")}`);
  return `${uniq.length} 项契约全部存在`;
});

function declaredContracts() {
  const d = new Set();
  for (const p of project.provides ?? []) if (p.contract) d.add(p.contract);
  const ex = pkg.exports ?? {};
  for (const v of Object.values(ex)) {
    if (typeof v === "string") d.add(v);
    else if (v && typeof v === "object") for (const vv of Object.values(v)) if (typeof vv === "string") d.add(vv);
  }
  const dist = project.distribution ?? {};
  for (const k of ["packageJson", "cordisPatch", "skillManifest"]) if (dist[k]) d.add(dist[k]);
  return [...d];
}

t("OS10", "契约数量不超预算（A1）", () => {
  const budget = project.contractBudget;
  assert(Number.isInteger(budget) && budget > 0, `PROJECT.yaml 未声明 contractBudget（正整数），当前：${String(budget)}`);
  const n = declaredContracts().length;
  assert(n <= budget, `契约 ${n} 个，超过预算 ${budget}（新增契约须显式调整预算）`);
  if (budget > n) {
    const why = String(project.contractBudgetReason ?? "").trim();
    assert(why.length >= 10, `预算 ${budget} > 实际 ${n}，须声明 contractBudgetReason 说明余量理由（当前：${why ? "过短" : "缺失"}）`);
    return `${n}/${budget} · 余量 ${budget - n} 已说明`;
  }
  return `${n}/${budget} · 无余量`;
});

t("OS11", "未验证项必须展示给读者（A2）", () => {
  assert(readme, "缺 README：未验证项无处展示");
  const unv = project.environment?.unverified ?? [];
  assert(unv.length > 0, "environment.unverified 为空：无从展示");
  assert(/未验证/.test(readme), "README 未出现「未验证」表述");
  const missing = unv.filter((u) => {
    const key = String(u).split(/[\s(/]/)[0];
    return key && !readme.includes(key);
  });
  assert(missing.length === 0, `README 未展示未验证项：${missing.join(", ")}`);
  return `展示 ${unv.length} 项未验证环境`;
});

t("OS12", "环境矩阵未过期（A2）", () => {
  const env = project.environment ?? {};
  assert(env.lastVerified, "environment.lastVerified 缺失：无时效的环境矩阵会腐化成谎言");
  assert(Number.isInteger(env.validDays) && env.validDays > 0, `environment.validDays 非法：${String(env.validDays)}`);
  const then = Date.parse(env.lastVerified);
  assert(!Number.isNaN(then), `lastVerified 不是合法日期：${env.lastVerified}`);
  const ageDays = Math.floor((Date.now() - then) / 86400000);
  assert(ageDays <= env.validDays, `环境矩阵已过期：${ageDays} 天 > 有效期 ${env.validDays} 天，须重新验证或降级为未验证`);
  return `${env.lastVerified} · ${ageDays}/${env.validDays} 天`;
});

function readmeCommands() {
  const cmds = [];
  // 不把「我们的惯例」当通用要求：pnpm/yarn/bun run、任意 node 路径、python 脚本同样可识别
  for (const m of readme.matchAll(/(?:npm|pnpm|yarn|bun) run\s+([a-z0-9:_.-]+)/gi)) cmds.push({ kind: "npm", name: m[1] });
  for (const m of readme.matchAll(/node\s+([\w./-]+\.mjs)/gi)) cmds.push({ kind: "node", path: m[1] });
  for (const m of readme.matchAll(/python3?\s+([\w./-]+\.py)/gi)) cmds.push({ kind: "python", path: m[1] });
  return cmds;
}

t("OS13", "README 命令与实现一致（A4）", () => {
  const cmds = readmeCommands();
  assert(cmds.length > 0, "README 未出现可识别命令（npm run X / node scripts/Y.mjs），无法验证文档与实现一致");
  const bad = [];
  for (const c of cmds) {
    if (c.kind === "npm" && !(pkg.scripts ?? {})[c.name]) bad.push(`npm run ${c.name}（package.json 无此脚本）`);
    if (c.kind === "node" && !has(c.path)) bad.push(`node ${c.path}（文件不存在）`);
    if (c.kind === "python" && !has(c.path)) bad.push(`python ${c.path}（文件不存在）`);
  }
  assert(bad.length === 0, `README 命令与实现不一致：${bad.join("; ")}`);
  return `${cmds.length} 条命令均可解析`;
});

t("OS14", "废弃状态显式且指向继任者（A5）", () => {
  const eol = project.eol;
  assert(Array.isArray(eol), "PROJECT.yaml 未显式声明 eol（可为空数组）：废弃状态无从表达");
  const cur = String(pkg.version ?? "");
  const selfEol = eol.filter((e) => String(e.version) === cur);
  assert(selfEol.length === 0, `当前版本 ${cur} 被标为 EOL：自相矛盾`);
  const bad = [];
  for (const e of eol) {
    if (!e.supersededBy) { bad.push(`${e.version}：缺 supersededBy`); continue; }
    if (!changelog.includes(String(e.version))) bad.push(`${e.version}：CHANGELOG 无此版本条目`);
    if (!changelog.includes(String(e.supersededBy))) bad.push(`${e.version}：CHANGELOG 未提及继任者 ${e.supersededBy}`);
  }
  assert(bad.length === 0, `EOL 声明有问题：${bad.join("; ")}`);
  return eol.length ? `${eol.length} 条 EOL 均指向继任者` : "显式声明无废弃版本";
});

t("OS15", "可干净卸载/回滚（A6）", () => {
  assert(readme, "缺 README：无法说明如何卸载");
  const HEAD = /^#{2,4}\s*(?:卸载|移除|uninstall|回滚)/im;
  assert(HEAD.test(readme), "README 缺「卸载/移除」段：装得进去、卸不干净");
  const body = readme.split(HEAD)[1] ?? "";
  assert(/```|`[^`]+`/.test(body), "卸载段没给可执行命令");
  const state = files.filter((f) => /\.(local|state|lock\.local)$/.test(f)).map((f) => relative(TARGET, f));
  assert(state.length === 0, `块内残留运行时状态文件：${state.join(", ")}`);
  return "卸载段有命令 · 无残留状态文件";
});

t("OS16", "依赖有下界与安全策略（A7）", () => {
  const policy = project.depsPolicy;
  if (!policy) {
    // 载体不唯一：engines 给出依赖下界，SECURITY.md 给出安全政策
    const secDoc = ["SECURITY.md", "SECURITY", "docs/SECURITY.md"].find((f) => has(f));
    if (pkg.engines && secDoc) {
      return `依赖下界 ${JSON.stringify(pkg.engines)} · 安全政策见 ${secDoc}（替代载体，未用 PROJECT.yaml）`;
    }
  }
  assert(policy, "PROJECT.yaml 未声明 depsPolicy，且无 engines + 安全政策文档：依赖安全策略无从判定");
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const names = Object.keys(deps);
  if (names.length === 0) {
    assert(String(policy).includes("zero"), `零依赖块应显式声明 zero-dependency，当前 depsPolicy=${policy}`);
    return "零依赖 · 策略已声明";
  }
  const bad = [];
  for (const [k, v] of Object.entries(deps)) {
    const spec = String(v);
    if (/^(\*|latest|x|\^?\*)$/i.test(spec) || !/[0-9]/.test(spec)) bad.push(`${k}@${spec}：无版本下界`);
    if (/^(file|link|workspace):/.test(spec)) bad.push(`${k}@${spec}：本地/私有来源`);
  }
  assert(bad.length === 0, `依赖策略不合格：${bad.join("; ")}`);
  return `${names.length} 个依赖均有下界`;
});

t("OS17", "声明 ⊆ 授权（A3）", () => {
  const caps = project.capabilities;
  const auths = project.authorizations;
  assert(Array.isArray(caps), "PROJECT.yaml 未显式声明 capabilities（权限能力清单，可为空数组）");
  assert(Array.isArray(auths), "PROJECT.yaml 未显式声明 authorizations（授权记录，可为空数组）");
  if (caps.length === 0) return "未声明任何权限能力 · 授权记录 " + auths.length + " 条";
  const covered = new Set(auths.flatMap((a) => a.scope ?? []));
  const missing = caps.filter((c) => !covered.has(c));
  assert(missing.length === 0, `以下权限能力无授权记录：${missing.join(", ")}（块不得自我授权）`);
  const bad = auths.filter((a) => !a.grantedBy || /^(块|block|ai|系统|system)$/i.test(String(a.grantedBy)));
  assert(bad.length === 0, `授权人必须是人：${bad.map((a) => a.grantedBy).join(", ")}`);
  return `${caps.length} 项能力均有授权（授权人 ${[...new Set(auths.map((a) => a.grantedBy))].join("/")}）`;
});

const w = Math.max(...results.map(([id, n]) => id.length + n.length + 1));
for (const [id, name, ok, detail] of results) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${(id + " " + name).padEnd(w)}  ${detail}`);
}
const pass = results.filter((r) => r[2]).length;

// ── 分级汇总：三类失败含义不同，不得合并成单一总分 ──────────────────────
// general  = 任何软件都该满足 → 失败即对外部使用者有亏欠
// contract = 需要「对外承诺」概念 → 失败即没讲清承诺
// manifest = 需要「块清单」载体   → 失败即缺载体，不等于内容不存在
// 分级是法条属性（law/statutes/open-source.statute.yaml#appliesTo），但立法/执法分仓，
// 本块运行时读不到它。故内嵌一份，与检查逻辑同性质（检查项本来就写在代码里）。
// 已知债：没有任何门校验这份内嵌表与法条是否一致——与 lawContractRevision 同类问题。
const GRADES = new Map([
  ["OS1","contract"],["OS2","manifest"],["OS3","general"],["OS4","general"],
  ["OS5","general"],["OS6","general"],["OS7","general"],["OS9","contract"],
  ["OS10","contract"],["OS11","manifest"],["OS12","manifest"],["OS13","general"],
  ["OS14","manifest"],["OS15","general"],["OS16","general"],["OS17","contract"],
]);
const buckets = { general: [0, 0], contract: [0, 0], manifest: [0, 0], 未分级: [0, 0] };
for (const [id, , ok] of results) {
  const g = GRADES.get(String(id).match(/OS\d+/)?.[0]) ?? "未分级";
  const b = buckets[g] ?? (buckets[g] = [0, 0]);
  b[1]++;
  if (ok) b[0]++;
}
if (buckets.general[1]) {
  console.log(`\n开源就绪：${pass}/${results.length}`);
  console.log(`  通用（任何软件都该满足）  ${buckets.general[0]}/${buckets.general[1]} 条${buckets.general[0] === buckets.general[1] ? "" : "   ← 这里的失败是真实亏欠"}`);
  if (buckets.contract[1]) console.log(`  契约（对外承诺是否讲清）  ${buckets.contract[0]}/${buckets.contract[1]} 条`);
  if (buckets.manifest[1]) console.log(`  清单（块载体是否存在）    ${buckets.manifest[0]}/${buckets.manifest[1]} 条${buckets.manifest[0] === buckets.manifest[1] ? "" : "   ← 失败多为缺载体"}`);
} else {
  console.log(`\n开源就绪：${pass}/${results.length}`);
}
console.log("注意：本门只产证据，不产批准（OS0）。发布决定必须由人给出。");
const generalOk = buckets.general[1] ? buckets.general[0] === buckets.general[1] : pass === results.length;
if (!generalOk) console.log("退出码 1：存在「通用」项失败 —— 对外部使用者有真实亏欠。");
else if (pass !== results.length) console.log("退出码 2：仅形态/载体缺口，通用项全过 —— 不等于「项目差」。");
process.exit(pass === results.length ? 0 : (generalOk ? 2 : 1));   // 2 = 仅形态/载体缺口，1 = 有实质亏欠
