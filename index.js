/**
 * DSH 插件入口：注册开源规范 skill。只读，不执行判定（判定器由 scripts/ 提供）。
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const name = "chatobuild-release";
export const inject = ["skills"];

const PROVIDER = "chatobuild-release";
const BUNDLED_SKILL_RANK = 660;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u;

function parseSkill(raw, skillPath) {
  const match = FRONTMATTER.exec(raw);
  if (!match) throw new Error(`${PROVIDER}: ${skillPath} missing YAML frontmatter`);
  const field = (key) => (match[1].match(new RegExp(`^${key}:\\s*(.+)$`, "mu")) ?? [])[1];
  const skillName = field("name");
  const description = field("description");
  if (!skillName) throw new Error(`${PROVIDER}: ${skillPath} missing name`);
  if (!description) throw new Error(`${PROVIDER}: ${skillPath} missing description`);
  return { name: skillName, description, content: raw.slice(match[0].length).trim() };
}

export function apply(ctx) {
  const root = fileURLToPath(new URL("./", import.meta.url));
  const locator = join(root, "skills", "chatobuild-release", "SKILL.md");
  const skill = parseSkill(readFileSync(locator, "utf8"), locator);
  const candidate = {
    ...skill,
    provider: PROVIDER,
    source: "bundled",
    rank: BUNDLED_SKILL_RANK,
    resourceBase: { kind: "directory", path: root },
    locator,
  };
  ctx.skills.registerProvider(() => ({
    name: PROVIDER,
    list: () => Promise.resolve([candidate]),
    async get(current, options = {}) {
      const raw = await import("node:fs/promises").then(({ readFile }) =>
        readFile(current.locator, { encoding: "utf8", signal: options.signal }),
      );
      const loaded = parseSkill(raw, current.locator);
      const { rank: _rank, locator: _locator, ...summary } = current;
      return { ...summary, content: loaded.content };
    },
  }));
}
