# Changelog

> 版本 0.x：**未承诺兼容（no compatibility guarantee）**。

## [0.4.3] - 2026-12-13

### 修复

- `lawIdentity` 读法条时漏改根目录（`ROOT` → `at`）：对 tag 树计算指纹时会去别的块找法条，
  可能读到错误内容或报 ENOENT。「三指纹」是 V1 与所有归属判定的基础，根目录错等于归属错。
- `check-version` 同类问题：按自身块而非目标块计算指纹（跨块判定时会错报）。
- `law-version` 的 `walk` 未容忍缺失目录：目标块无 `scripts/` 时直接崩
  （fixture 样本块即如此），导致 V1 的负例变成「漏报」。

按 V1，这属于「指纹已变但未发版」，故在此显式标注——未发布状态必须可见。

## [0.4.2] - 2026-12-13

### 新增：V1 版本递增检查器

规则在 `chatobuild-law` 的 L2-05（立法），本块只提供判定器（执法）。

- 判据是机器可比的：比较当前三指纹（law / rules / gates）与**最近一次发布清单**记录的指纹
- 一致 → 通过；不一致且 CHANGELOG 未标注「未发布」→ 拒绝
- 版本号已递增时视为「正在准备发布」，不拦（否则发版流程会被自己挡住）

### 修复：清单指纹的取数来源

`make-manifest` 原先用**当前工作树**算指纹写进清单，而清单描述的是 **tag** ——
两者不同就会谎报发布态内容。已改为对 tag 树计算（`lawIdentity(at)`）。

### 清单新增字段

`release.manifest.json` 现记录 `lawIdentity`（三指纹 + 规则数 + 执行器数），
作为 V1 的比较基准。

## [0.4.1] - 2026-12-13

### 修复（均由外部复核输出中发现，非自查）

- `lawContractRevision` 仍写 0.1.0，而宪法 revision 已是 0.2.0（第二章入宪时漏跟）。
  门只检查字段存在与格式，不检查「值是否等于实际」——这是门的边界，故只能靠人读输出发现。
- 空规则集指纹恒为 `e3b0c44298fc`（= sha256 空串），任何不持有法条的块指纹相同、无法归属。
  修法：rules 指纹以块 id 作锚一起哈希。本块由 `e3b0c44298fc` 变为 `27be8125e129`。
- 记录 v0.4.0 外部复核原始输出与 HEAD。

### 说明

本 patch 改变了指纹算法，属「判定结果会变」的变更，故单独发布，避免发布态与主干指纹不一致。

## [0.4.0] - 2026-12-13

### 执法归执法：法条与网格迁出

本块不再持有任何规则文本。OS/CH/BOOT/GATE 法条、49 格网格、阶段作战图已迁至
`chatobuild-law`（立法块）。本块只剩判定器——它执行 law 给的规则，不再自己定标准。

### 新增：主体与授权检查器（落实 L2-01 S13–S16）

`scripts/check-authority.mjs`：

| 条款 | 检查什么 |
|---|---|
| S13 | 授权记录的 basisRef 可解析，且必须锚到宪法层（A/P/C1） |
| S14 | reconfirmedAt 不超过 12 个月 |
| S15 | 已发布块必须有 spokesperson，且必须是人 |
| S16 | 已发布块须在有效期内有新版本，或显式 EOL（含四要素）——沉默不构成撤回 |

### 连带修复

- `law-version` 容忍无 `statutes/` 目录（判定块不再持有法条）
- `run-audit` 去掉已迁出的两步，新增 AUTH 步
- fixture 运行器支持 `allowSkip`：未声明的 SKIP 仍判失败（OS8）
- 新增样本块 `fail-authority`（已发布但无发言人 + basisRef 不可解析）

fixtures 由 12 项增至 16 项，全绿。verdict: PASS

## [0.3.2] - 2026-12-13

### 变更

- `OS0` 改为引用宪法 **P2**（禁止自签）、**P4**（代行者边界）：批准权来源上移宪法，本律仅落实
- `BOOT-2` 改为引用 **P2**、**P4**、**P6**（决定可复核，须携带依据版本）

依据 AMEND-001 的迁移计划：授权条款属宪法层，不由发布规范自行定义。
「谁有权批准」不再住在被治对象内部。

规则指纹：`rules fef7f38b7b05`（30 条）。

## [0.3.1] - 2026-12-13

### 修复

- `GATE-PIN` 增加 `specRepo`：此前把 `specTag` 拿到被判定块自己的仓库里找，
  而规范 tag 属于规范仓库 → 对消费方块误报「引用了未发布的规范」。
- `publish.mjs` 发布前增加**规范判定**步骤：用规范所在块的判定器指向目标块，
  任一红即拒绝发布。此前只跑目标块自检——自检通过 ≠ 够格发布。
- `publish.mjs` / `make-manifest.mjs` 支持目标目录参数，可对任意块运行。

## [0.3.0] - 2026-12-13

### 变更

- `OS10` 扩展：预算大于实际契约数时必须声明 `contractBudgetReason` 说明余量理由。
  起因：宪法块首轮修复把预算写成 10 而实际 7——门是绿的，但那是"悄悄预批 3 个未来契约"。
  门只能判"字段在不在"，判不了"值是否合理"；于是把"值是否合理"转成"是否可解释"：
  余量允许存在，但必须写明为什么。
- 新增样本块 `fixtures/fail-headroom`（预算 9 / 实际 5 / 无理由），隔离验证这条分支。
- 新增 `GATE-PIN`：已发布的块，其复核记录必须钉住一个「存在且已发布」的规范 tag（`specTag: vX.Y.Z`）。
  起因：宪法块的外部复核用了机器上已有的旧克隆，事后只能靠人工核对指纹才确认是 v0.2.0 而非本地改动。
  离线时标 SKIP，不算通过。
- `check-gates` 增加 `--pin-test`：临时块标为 published 且不给 specTag → 必须被判拒。

## [0.2.0] - 2026-12-13

### 新增

- 段二 8 条规则补齐（OS9 契约↔实现 · OS10 契约预算 · OS11 未验证项展示 · OS12 环境矩阵时效 · OS13 文档↔实现 · OS14 EOL · OS15 干净卸载 · OS16 依赖策略）
- 门可信律 `release.gates`（GATE-LOCK / GATE-CI / GATE-FIXTURE）
- 一条命令审计 `npm run audit`：首行法规身份、每步 PASS/FAIL+计数、末行单一 VERDICT
- golden fixtures（pass/fail 样本块 + 预期比对 + 变异自检）
- 门锁 `gates.lock.yaml` + 篡改自检
- `docs/SELF-ASSAY.md`：固定点自证（明确不是批准）
- `docs/EXTERNAL-REVIEW.md`：外部复核记录 + 发布批准声明

### 变更

- `openSourceStatus`: `not-yet` → `published`（经外部复核、由所有者批准）
- 合规网格：49 格 pending 归零，适用格覆盖 22/22 = 100%

### 首次发布的说明

- v0.1.0 的 tag 树不含清单工具，签出后无法自证；tag 已公开故不移动，改由 v0.1.1 承接
- 清单在 tag 之后生成并作为发布记录，避免「清单哈希包含自己」的自指

## [0.1.0] - 2026-12-13

### 新增

- 建块：driver `release`（交付/托管实践），scope `any-project`
- 法条 `release.bootstrap`（BOOT-1..3）：规范不得为自身定义例外；首次发布由外部判定；例外须公开且同等适用
- `scripts/check-bootstrap.mjs`：BOOT-1 判定（零依赖文本扫描，含负例）
- `schema/release.manifest.v1.json`：平台无关发布单元契约
- DSH 插件形态（permissions 仅 `fs.read`）

### 待迁入（G0-2）

- `release.open-source`（OS1–OS8）与 `release.channels`（CH0–CH5）法条
- 判定器 `check-oss` / `check-release`
- 合规网格 `grid.yaml` 与 `check-grid`
