#!/usr/bin/env node
/**
 * 阶段作战图渲染器：把 stages/*.yaml 渲染成一屏可读的进度视图。
 * 目的：让人不需要追踪单点改动，只读"阶段目标 / 进度 / 下一步"。
 * 确定性渲染（无时间戳），支持 --check 校验视图与源一致。
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const grid = parseYaml(read("grid.yaml"));

function renderStage(file) {
  const s = parseYaml(read(join("stages", file)));
  const tasks = s.tasks ?? [];
  const byPhase = [...new Set(tasks.map((t) => t.phase))];
  const done = new Set((s.done ?? []).map((d) => d.id));
  const counts = {
    total: tasks.length,
    done: tasks.filter((t) => done.has(t.id)).length,
  };
  const cellStatus = new Map((grid.cells ?? []).map((c) => [`${c.inv}${c.q}`, c.status]));
  const coveredNow = [...cellStatus.values()].filter((v) => v === "covered").length;
  const pendingNow = [...cellStatus.values()].filter((v) => v === "pending").length;
  const L = [];
  const p = (...xs) => L.push(...xs);
  const table = (h, rows) => { p('| ' + h.join(' | ') + ' |'); p('|' + h.map(() => '---').join('|') + '|'); for (const r of rows) p('| ' + r.join(' | ') + ' |'); p(''); };

  p('<!-- GENERATED FILE — 改内容请改 stages/' + file + ' 后运行 node scripts/render-stage.mjs -->');
  p(`# 阶段：${s.title}`, '');
  p(`> 状态 \`${s.status}\` · 代价 \`${s.cost}\` · 不确定性 \`${s.uncertainty}\``, '');
  p(`**目标（一句话）**：${s.goal}`, '');
  p(`**为什么现在做**：${s.whyNow}`, '');

  p('## 一屏进度', '');
  table(['项', '当前', '目标'], [
    ['任务完成', `${counts.done}/${counts.total}`, `${counts.total}/${counts.total}`],
    ['网格 covered', String(coveredNow), String(s.progress?.target?.covered ?? '—')],
    ['网格 pending', String(pendingNow), String(s.progress?.target?.pending ?? '—')],
  ]);
  p(`> 汇报口径：${s.progress?.reporting ?? '按阶段报进度，不报单行改动'}`, '');

  if ((s.milestones ?? []).length) {
    p('## 已发生的关键事实（不是任务，是事实）', '');
    for (const m of s.milestones) {
      p(`- **${m.at} · ${m.title}**`);
      p(`  - ${m.evidence}`);
    }
    p('');
  }

  p('## 验收条件（阶段完成即全部成立）', '');
  for (const a of s.acceptance ?? []) p(`- ${a}`);
  p('');

  p('## 范围', '');
  p('**做**：');
  for (const x of s.scope?.in ?? []) p(`- ${x}`);
  p('');
  p('**不做**：');
  for (const x of s.scope?.out ?? []) p(`- ${x}`);
  p('');

  p('## 任务（按段）', '');
  for (const ph of byPhase) {
    const ts = tasks.filter((t) => t.phase === ph);
    p(`### ${ph} · ${ts.length} 项 · ${ts.filter((t) => done.has(t.id)).length} 完成`, '');
    table(['任务', '标题', '对应网格格', '依赖', '状态'], ts.map((t) => [
      `\`${t.id}\``,
      t.title,
      (t.cells ?? []).map((c) => `\`${c}\``).join(' '),
      (t.dependsOn ?? []).map((d) => `\`${d}\``).join(' ') || '—',
      done.has(t.id) ? '✅' : '⬜',
    ]));
  }

  p('## 为什么是这个顺序', '');
  p('**段一（执行器可信）必须在段二之前**：若门本身不可被审计，"全绿"只是作者自述；');
  p('先让门可信，后面每补一条规范才有意义。段三最后，因为它是"外部复算"的收口。', '');

  p('## 下一步（只一件）', '');
  const next = tasks.find((t) => !done.has(t.id) && (t.dependsOn ?? []).every((d) => done.has(d)));
  if (next) {
    p(`**\`${next.id}\` ${next.title}**　（对应网格格 ${(next.cells ?? []).map((c) => `\`${c}\``).join(' ')}）`, '');
    p(`- 交付物：${next.deliverable}`);
    if ((next.acceptance ?? []).length) p(`- 验收：${next.acceptance.join('；')}`);
    p('');
  } else {
    p('全部任务完成，进入阶段验收。', '');
  }
  return L.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

/** 结构校验：源文件坏了要立刻红，不能渲染出一张看似正常的图 */
function validate(file) {
  const s = parseYaml(read(join('stages', file)));
  const errs = [];
  const tasks = s.tasks ?? [];
  const ids = new Set();
  for (const t of tasks) {
    if (!t.id || !t.title || !t.phase) errs.push(`任务字段缺失：${JSON.stringify(t).slice(0, 60)}`);
    if (ids.has(t.id)) errs.push(`任务 id 重复：${t.id}`);
    ids.add(t.id);
  }
  for (const t of tasks) for (const d of t.dependsOn ?? []) if (!ids.has(d)) errs.push(`${t.id} 依赖不存在的任务 ${d}`);
  for (const d of s.done ?? []) if (!ids.has(d.id)) errs.push(`done 引用了不存在的任务 ${d.id}`);
  const cells = new Set((grid.cells ?? []).map((c) => `${c.inv}${c.q}`));
  for (const t of tasks) for (const c of t.cells ?? []) if (cells.size && !cells.has(c)) errs.push(`${t.id} 引用了不存在的网格格 ${c}`);
  return errs;
}

const stages = readdirSync(join(ROOT, 'stages')).filter((f) => f.endsWith('.yaml'));
const failures = stages.flatMap((f) => validate(f).map((e) => `${f}: ${e}`));
if (failures.length) {
  console.error('阶段计划结构校验失败：');
  for (const f of failures) console.error('  - ' + f);
  process.exit(1);
}
const outputs = stages.map((f) => ({ path: join(ROOT, 'docs', `STAGE-${f.replace(/\.yaml$/, '')}.md`), content: renderStage(f) }));

if (process.argv.includes('--check')) {
  let bad = 0;
  for (const o of outputs) {
    let disk = '';
    try { disk = readFileSync(o.path, 'utf8'); } catch { disk = ''; }
    if (disk !== o.content) { console.error(`ERROR: ${o.path.replace(ROOT + '/', '')} 与源不一致`); bad++; }
  }
  if (bad) { console.error('修复：node scripts/render-stage.mjs'); process.exit(1); }
  console.log(`阶段视图与源一致（${outputs.length} 个）。`);
  process.exit(0);
}
for (const o of outputs) {
  mkdirSync(dirname(o.path), { recursive: true });
  writeFileSync(o.path, o.content, 'utf8');
  console.log(`rendered ${o.path.replace(ROOT + '/', '')} (${o.content.split('\n').length} 行)`);
}
