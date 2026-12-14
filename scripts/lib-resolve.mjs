/**
 * 共享库解析：把 `./lib/*.mjs`（yaml-lite / law-version）解析到实际所在的块。
 *
 * 为什么需要：本块拆分自 chatobuild-judge 时，脚本留在 release 而 `scripts/lib/` 留在了 judge，
 * 于是 make-manifest / make-self-assay / publish 三个脚本 import 时直接 ERR_MODULE_NOT_FOUND
 * ——**发布工具链整体不可用**，而没有任何门会发现（它们不在自审链路里）。
 *
 * 解析顺序：$JUDGE_DIR/scripts/lib → 同级 ../chatobuild-judge/scripts/lib → 失败关闭。
 * 与 scripts/judge.mjs 的委派策略一致：找不到就停，不静默降级。
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");

export function libDir() {
  const cands = [
    process.env.JUDGE_DIR && join(process.env.JUDGE_DIR, "scripts", "lib"),
    join(ROOT, "..", "chatobuild-judge", "scripts", "lib"),
    join(ROOT, "..", "Personal", "Chatobuild", "..", "chatobuild-judge", "scripts", "lib"),
  ].filter(Boolean);
  for (const c of cands) if (existsSync(join(c, "law-version.mjs"))) return c;
  console.error("FAIL  前置  找不到共享库 scripts/lib（来自 chatobuild-judge）；设 JUDGE_DIR");
  console.error("理由：本块拆分时 lib/ 留在了 judge 块；缺库即失败关闭，不静默降级。");
  process.exit(1);
}

export const libUrl = (name) => pathToFileURL(join(libDir(), name)).href;

/** 解析 judge 块里的脚本（本块的判定与自证都委托 judge）。 */
export function judgeScriptUrl(name) {
  const dir = libDir();                       // .../chatobuild-judge/scripts/lib
  const scripts = join(dir, "..");            // .../chatobuild-judge/scripts
  const abs = join(scripts, name);
  if (!existsSync(abs)) {
    console.error(`FAIL  前置  judge 块缺脚本 ${name}（期望 ${abs}）`);
    process.exit(1);
  }
  return pathToFileURL(abs).href;
}
