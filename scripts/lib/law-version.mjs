/**
 * 法规身份：门的输出必须可归属——「这版结论检的是哪版规范、哪版执行器」。
 *
 * 三个指纹：
 *   law   = 宪法 revision
 *   rules = 全部法条规则的规范化哈希（id:statement 排序）
 *   gates = 执行器源码哈希（scripts/**\/*.mjs）
 *
 * 为什么需要：门不可被审计时，所有「通过」都只是作者自述（A3）。
 * 有指纹后，任何一方改动都能被识别为「结论过期」。
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./yaml-lite.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 12);

function walk(dir, out = []) {
  // 目标块可能没有 scripts/（如 fixtures 样本块）：按空集合处理，不崩
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.name.endsWith(".mjs")) out.push(full);
  }
  return out;
}

export function lawIdentity(at = ROOT) {
  // 法规块可能有 constitution.v1.yaml；其他块用 PROJECT.yaml 的 lawContractRevision 快照
  let lawRevision = "unknown";
  try {
    lawRevision = String(parseYaml(readFileSync(join(at, "constitution.v1.yaml"), "utf8")).revision ?? "unknown");
  } catch {
    try {
      const proj = parseYaml(readFileSync(join(at, "PROJECT.yaml"), "utf8"));
      lawRevision = String(proj.lawContractRevision ?? proj.version ?? "unknown");
    } catch { /* 无清单则保持 unknown */ }
  }
  // 判定块不再持有法条：无 statutes/ 时规则集为空（指纹仍可归属，因 gates 指纹不同）
  let statuteFiles = [];
  try {
    statuteFiles = readdirSync(join(at, "statutes")).filter((f) => f.endsWith(".yaml")).sort();
  } catch { /* 无 statutes/ 目录属正常 */ }
  const ruleLines = [];
  for (const f of statuteFiles) {
    const st = parseYaml(readFileSync(join(at, "statutes", f), "utf8"));
    for (const r of (st.rules ?? []).slice().sort((a, b) => String(a.id).localeCompare(String(b.id)))) {
      ruleLines.push(`${st.id}:${r.id}:${r.statement}`);
    }
  }
  // 空规则集的哈希会与任何无法条的块相同（sha256("") = e3b0c442…）：
  // 把块 id 作为锚一起哈希，避免不同块指纹碰撞
  let blockAnchor = "unknown";
  try {
    blockAnchor = String(parseYaml(readFileSync(join(at, "PROJECT.yaml"), "utf8")).id ?? "unknown");
  } catch { /* 无清单则用 unknown */ }
  const executorFiles = walk(join(at, "scripts")).sort();
  const executorSource = executorFiles.map((f) => readFileSync(f, "utf8")).join("\n");
  return {
    law: lawRevision,
    rules: sha(blockAnchor + "\n" + ruleLines.join("\n")),
    gates: sha(executorSource),
    ruleCount: ruleLines.length,
    executorCount: executorFiles.length,
  };
}

/** 一行归属声明，门输出的首行。 */
export function versionLine() {
  const v = lawIdentity();
  return `law ${v.law} · rules ${v.rules} (${v.ruleCount} 条) · gates ${v.gates} (${v.executorCount} 个执行器)`;
}
