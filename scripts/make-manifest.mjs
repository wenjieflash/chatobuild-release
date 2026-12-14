#!/usr/bin/env node
import { libUrl } from "./lib-resolve.mjs";
/**
 * 生成 release.manifest.json —— CH0 定义的内容定址发布单元。
 *
 * 顺序很重要：先打 tag，再由 tag 生成清单。清单描述一个发布，不属于该发布的 tarball，
 * 否则会出现「清单里的哈希要包含清单自己」的自指矛盾。
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
const { lawIdentity } = await import(libUrl("law-version.mjs"));

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAW = process.argv.slice(2).find((a) => !a.startsWith("--"));
const ROOT = RAW ? (RAW.startsWith("/") ? RAW : join(process.cwd(), RAW)) : HERE;
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const tag = `v${pkg.version}`;
const name = pkg.name.split("/").pop();
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

const git = (args, opts = {}) => execFileSync("git", args, { cwd: ROOT, stdio: "pipe", ...opts });

// tarball：git archive | gzip -n（-n 去掉时间戳，保证可复现）
mkdirSync(join(ROOT, "dist"), { recursive: true });
const tarName = `${name}-${pkg.version}.tar.gz`;
execFileSync("sh", [
  "-c",
  `git archive --format=tar --prefix=${name}-${pkg.version}/ ${tag} | gzip -n > dist/${tarName}`,
], { cwd: ROOT, stdio: "pipe" });
const tarballSha = sha256(readFileSync(join(ROOT, "dist", tarName)));

// files[]：tag 指向的树，逐文件 sha256
const tmp = mkdtempSync(join(tmpdir(), "manifest-"));
git(["archive", "--format=tar", "-o", join(tmp, "a.tar"), tag]);
execFileSync("tar", ["-xf", join(tmp, "a.tar"), "-C", tmp], { stdio: "pipe" });
const walk = (dir, out = []) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
};
const files = walk(tmp)
  .filter((f) => !f.endsWith("a.tar"))
  .map((f) => ({ path: relative(tmp, f), sha256: sha256(readFileSync(f)) }))
  .sort((a, b) => a.path.localeCompare(b.path));
const identityAtTag = lawIdentity(tmp);   // 必须在删除 tmp 之前计算
rmSync(tmp, { recursive: true, force: true });

const project = (await import(libUrl("yaml-lite.mjs"))).parse(readFileSync(join(ROOT, "PROJECT.yaml"), "utf8"));
const channel = project.publish?.primary;

const manifest = {
  apiVersion: "chatobuild-law/v1",
  kind: "ReleaseManifest",
  block: project.id,
  version: pkg.version,
  tag,
  tarball: { name: tarName, sha256: tarballSha },
  files,
  channels: [
    {
      id: channel?.id ?? "unknown",
      role: "primary",
      url: channel?.url ?? null,
      tag,
      tarballSha256: tarballSha,
      verified: false,
    },
  ],
  crossChannelCompare: "local-done",
  lawIdentity: identityAtTag,    // V1 判据：发布时（tag 树）的三指纹
};
writeFileSync(join(ROOT, "release.manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(`tag ${tag} · tarball ${tarballSha.slice(0, 16)}… · files ${files.length} · 渠道 ${manifest.channels.length}`);
