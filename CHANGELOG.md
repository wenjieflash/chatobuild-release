# Changelog

## [0.6.7] - 2026-12-14

### 修复

**自证会因"与 release 无关的 judge 升版"而过期**（外部复核第 11 轮发现：release 因此变红）。

`docs/SELF-ASSAY.md` 的身份行里嵌了 judge 的**版本号**（此前嵌 gates 源码哈希，更糟）：
```
> 版本 `0.6.6` · 法规身份 `law 0.3.0 · rules 52dad… · judge v0.5.3 (17 个执行器)`
```
judge 升到 0.5.7 后这行过期 → `make-self-assay --check` 失败 → `npm run audit` 退出码 1，
即使 release 本身什么都没改。

**改为只记 law 的身份**（revision + 规则哈希），去掉 judge 版本与 gates 指纹：
```
> 版本 `0.6.7` · 法规身份 `law 0.3.0 · rules 52dadbe896b3 (0 条)`
```
判定器版本不再进门禁；若要追溯，写在发布记录里。

### 验证（更正：原写"判定 exit=0"，本体上不成立）

本版本未打 tag，`check-version` 会 `FAIL V6 缺 tag v0.6.7`，因此：
```
node scripts/audit.mjs  →  判定 exit=1（仅因 V6 待 tag）· 自证一致性 exit=0
```
原稿写「判定 exit=0 · 自证一致性 exit=0」是 0.6.6 那时跑的结果，不是这个提交的。
（tag 之后应两队都 0；此处按外部复核 P1 如实改写。）


## [0.6.6] - 2026-12-14

### 修复（外部复核 P1/P2，均为上一轮修复引入或暴露）

- **P1（中偏高）SELF-ASSAY 判的是 judge，不是本块**：`runAll()` 从 judge 导入，
  而它的 `TARGET` 是模块级常量（读 `process.argv`）——release 调用时拿到的是 judge 的根。
  于是文件标题"本块用自己的规范判定自己"**不成立**：它的 VERSION 行按 judge 形状统计
  （`PASS 2 · SKIP 2`），release 自己的红根本不会出现在里面。
  已改为 `runAll({ target: ROOT, includeSelfOnly: false })`。
- **P2（中）SELF-ASSAY 又陈旧且 selfcheck 从未被执行**：`npm run audit` 是 `A && B`，
  判定红时 selfcheck 被短路——这个"过期检测"从来没跑到过。
  新增 `scripts/audit.mjs`：**两项都跑、不短路**，并打印 `判定 exit=X · 自证 exit=Y`。

### 验证

污染 SELF-ASSAY 后跑 `node scripts/audit.mjs`：
  `VERDICT: PASS`（判定仍过）+ `FAIL SELF-ASSAY 与当前状态不一致`（自证被抓）+ 总退出码 1
—— 证明两项都执行了，且失败不会被"判定通过"掩盖。


## [0.6.5] - 2026-12-14

### 变更

**SELF-ASSAY 的法规身份不再嵌 judge 的 gates 源码哈希**（外部复核 P2）。

那串哈希是**判据自身的内容指纹**——judge 每加一道门它就变，于是本块的
`docs/SELF-ASSAY.md` 会无谓过期，而 `--check` 又把它当"过期"拦下。
改为记录 `judge v<版本>`：人可读、语义稳定，同样能回答"这份自证由哪一版判定器产出"。

实测：改动 judge 的一道门的源码（不同步其版本），身份行**不变**（此前会变）。

注：若 judge 的**判定结论**变了（例如某门由 PASS 变 FAIL），本文件仍会过期——
那是应当的，它记录的是结论，不只是身份。


## [0.6.4] - 2026-12-14

### 修复（外部复核 P1/P2/P3）

v0.6.3 只修好了 `make-manifest`，**另两个脚本仍是坏的**——复核者实测：

- **`publish.mjs` 语法错误**（P1，高）：上一步的正则替换把
  `const { parse: parseYaml }` 写成了 `const { parse as parseYaml }`（`as` 只存在于 import 语句）。
  `node --check` 直接 exit 1，而且坏文件已经进了 tag v0.6.3。
- **`make-self-assay.mjs` 缺 `run-audit.mjs`**（P2，高）：它 import 的 `./run-audit.mjs`
  在 judge 块里。改为经 `judgeScriptUrl("run-audit.mjs")` 从 judge 取。
- **`docs/SELF-ASSAY.md` 停在 0.6.1 且随包出厂**（P3）：它由坏掉的脚本生成，所以从没更新过。

### 更正（本版发布前自查，外部复核第三轮指出）

上一稿本条目写了「本版重新生成到 0.6.4」——**那是失实的**：
写进 CHANGELOG 时 `SELF-ASSAY.md` 仍是 0.6.3，因为我先跑脚本、后升版本，没有回头重跑。
现已真正更新到 0.6.4，并**把 `--check` 接进 `npm run audit`**（此前 audit 不含 selfcheck，
所以"过期文件随包出厂"没有任何门会拦——这是 P4 的根因）。

三个脚本现在 `node --check` 全过，且 `make-manifest` / `make-self-assay` 已实跑验证。


## [0.6.3] - 2026-12-14

### 修复

**发布工具链整体不可用**：`scripts/lib/` 目录在从 judge 拆分时留在了 judge，
而 `make-manifest.mjs` / `make-self-assay.mjs` / `publish.mjs` 都 `import "./lib/..."`，
执行即 `ERR_MODULE_NOT_FOUND`。

**没有任何门会发现这件事**——这三个脚本不在自审链路里（check-*.mjs 才在）。
是给 law 重新生成发布清单时踩到的。

- 新增 `scripts/lib-resolve.mjs`：把共享库解析到实际所在的块
  （$JUDGE_DIR → 同级 ../chatobuild-judge → **失败关闭**，与 judge.mjs 同一策略）
- 三个脚本改为动态 `import(libUrl(...))`
- 依据：本块判定已委托 judge（scripts/judge.mjs），共享库同源不算新增耦合

### 验证

`node scripts/make-manifest.mjs <law目录>` 成功：`tag v0.13.0 · tarball 4912d9dd… · files 57`


> 版本 0.x：**未承诺兼容（no compatibility guarantee）**。

## [未发布]

### 修复：发售物范围不尊重版本控制

对 handoff 实测：`coverage/` `build/` `reports/` 里 73 个文件被当成「要交出去的东西」，
其中 58 个来自 `coverage/tmp`。它们被 `.gitignore` 排除、从未进入版本控制，
根本不会交给任何人——**OS6 因此报了 73 个假的绝对路径泄漏**。

现改为：`package.json#files` → git 追踪文件 → 排除常见产物目录（非 git 时）。

修后 handoff 的 OS6 只报 **10 个真实文件**（docs / test / protocol README 等）。

### 修复：JD8c 判据范围

`pnpm-lock.yaml` 有 1497 行超出解析器子集，被误判为「解析器静默丢内容」。
那不是缺陷——该文件本就不由本解析器读。范围收紧为块根 / statutes / corpus / fixtures / stages，
并跳过 lock 与 CI 工作流文件。

### 修复：三条判据把「我们的惯例」当成了「通用要求」

对 handoff 实测暴露：

- **OS3** 只认 `scripts.check`，而项目用 `test` / `quality` 同样做到「外部能自己判定」
  → 接受 check/test/verify/quality 任一
- **OS13** 只认 `npm run X` 与 `node scripts/Y.mjs`，而项目用 `pnpm` / `python3` / 任意 node 路径
  → 识别 npm/pnpm/yarn/bun run、任意 `*.mjs`、`*.py`
- **OS16** 只认 `PROJECT.yaml#depsPolicy`，而 `engines` + `SECURITY.md` 同样表达了依赖下界与安全政策
  → 接受替代载体

### 修复：OS6 判据从「任何 /Users/」改为「本机真实家目录」

旧判据把 12 处全部报为泄漏，实际只有 6 处是真的；其余是
检测器自身的正则（自指）、脱敏测试的虚构夹具（`/Users/alice`）、文档里的反例与占位符。

现按 `homedir()` 判硬失败；其他用户路径只作「提示」不计失败（无法机械区分夹具与泄漏，
故不冒充判定）。

### 修复：OS1 不再要求 private 包声明 exports

`exports` 是已发布 npm 包的封装约定。`private: true` 的包不发 npm，
要求它声明 exports 等于把我们的发布方式当成通用要求。
（对 handoff 实测暴露：它有 46 份契约文件，只是不走 npm。）

### 新增：分级汇总

输出改为 `开源就绪 X/16` + `通用 a/8 · 契约 b/4 · 清单 c/4`，
退出码分级：1 = 有通用项失败（真实亏欠）；2 = 仅形态/载体缺口。

已知债：分级表内嵌在检查器里（法条在 law 块，运行时读不到），
无门校验它与法条一致——与 lawContractRevision 同类问题。

## [0.6.1] - 2026-12-13

### 修复：lawContractRevision 快照落后（第二次）

宪法 revision 已升到 0.3.0（singleSource 修正），而本块仍写 0.2.0。

**这是同一个缺陷第二次发生**：v0.4.1 修过一次，此后无人再验。
根因不变：**没有任何门检查「本块声称依附的宪法版本」是否等于宪法实际版本**。
它需要跨块核对，而本块的 audit 只看自己。

已知债务（未修）：需要一个跨块的「快照新鲜度」检查；
目前只能靠人读指纹里的 `law X.Y.Z` 发现不一致。

## [0.6.0] - 2026-12-13

### 新增：单一来源检查器

判据：跨部子句**包含度**检测——两条来自不同法条文件的子句，
若较短一方的字符二元组有 ≥90% 被较长一方包含，且都不含引用标记，即判为重复规定。

为什么不用关键词计数：**引用也会提到同一个词**（提及 vs 声明，已踩过三次）。
收敛后关键词数反而上升（引用增多），只有包含度能区分「规定」与「引用」。

实现过程中修了两个自己的 bug：
- 按整条条文算相似度抓不到（重复发生在长条文的末尾一句）→ 改为子句级
- 子句级用 Jaccard 抓不到（「记录不擦除」只有 5 字，较长一方稀释）→ 改为包含度
- 配对时残留旧的 `< 20` 长度过滤，把短重复全滤掉 → 删除

负例验证：收敛前 5 处重复（CT8/DL7/JD7/RM7 两两）→ 收敛后 0 处。

## [0.5.4] - 2026-12-13

### 新增：JD8c 解析完整性（逐行交代）

`check-coverage` 增第三项：对目标块所有 YAML 跑 `parseAudited`，
统计**被丢弃的行**与**被静默忽略的行**，任一非零即拒。

起因：`yaml-lite` 不支持列表项块标量，L2-06 的 7 条法条 + 49 格整段消失；
同一缺陷模式下 L2-05 还出现「行被消费但内容被丢」的更隐蔽情形。

负例已验证（临时去掉解析支持）：
- L2-06 → 丢弃 93 行、忽略 3 行
- L2-05 → 丢弃 0 行、**忽略 3 行**（只查丢弃会漏掉它）

还原后两者均归零。

### 结论记录

JD8 原写「独立重算不得复用被判据的代码路径」，但 JD8a 两计数共用同一解析器，
自我违反。现将责任按三环拆开：枚举（JD8a）· 解析（JD8c）· 测试覆盖（JD8b）。
**独立性是链条的性质，不是某一点的性质。**

## [0.5.3] - 2026-12-13

### 修复：yaml-lite 对列表项块标量的静默截断

`- >-` 形式（列表项里的折叠块标量）未被支持：`>-` 被当作字符串，
后续缩进行被**逐行丢弃**，导致整个文档后半段消失——**没有任何报错**。

真实影响：L2-06 的 7 条规则（RM1–RM7）与 49 格网格在解析结果里完全消失，
`rules` 计数从 93 掉到 86，而所有门仍报绿。

### 同时加的守卫

`check-statute-grid` 现在检查「原文有 `grid:` 但解析结果没有 `grid`」→ 判为解析截断并报错，
不再静默跳过。**静默丢数据比报错危险得多。**

## [0.5.2] - 2026-12-13

### 新增：判据覆盖自检（落实 L2-04 JD8）

起因：`lawIdentity` 只读 `statutes/`，漏掉 `corpus/statutes/` 的 54 条法条——
它不是算错了，是**看漏了整个房间**，而所有门都报绿。

`scripts/check-coverage.mjs` 做两件事：

- **JD8a 规则覆盖**：独立数一遍磁盘上的法条条目（不复用被判据的代码路径），
  与指纹读到的数量比对；不一致即报，并列出明细
- **JD8b 门测试覆盖**：每个门必须有测试手段——fixtures 用例，或内置自测
  （`--self-test` / `--tamper-test`）

负例已验证：把 `lawIdentity` 临时回退成只读 `statutes/`，
JD8a 立刻报 `指纹只读到 38 条，磁盘实有 92 条（差 54）`。

按 V1 标注未发布。

## [0.5.1] - 2026-12-13

### 修复：法规指纹对 L2 基本法失明

外部复核输出显示 `rules … (38 条)`，而实际上本块所依附的法条为 92 条——
`lawIdentity` 只读 `statutes/`（领域法条），不读 `corpus/statutes/`（六部基本法），
54 条基本法从未进入指纹。

后果严重：**V1/V2 无法察觉大宪章以下任何一层法律的变更**，归属机制对整个 L2 体系失明。

已修正：同时读取两个法条根，并计入 `clauses` 形态。
gates 指纹随修正变化，按 V1 标注「未发布」。

## [0.5.0] - 2026-12-13

### 新增：契约级兼容检查器（落实 L2-05 V5）

`scripts/check-compat.mjs`：比较「上一个已发布 tag」与 HEAD 的契约面。

契约面 = 消费者真正依赖的三样：
- `PROJECT.yaml#provides[].id`
- `package.json#exports` 的键
- JSON Schema 顶层 `properties` 的键

**破坏性 = 有删除**；新增不算破坏。宣告方式：`compat.breaking: true` + 理由，
或在当前版本 CHANGELOG 写 `BREAKING`。

不判「值是否合理」——字段语义变化由 V4（变更说明）承担。

按 V1：gates 指纹已变但未发版，故标注「未发布」。

## [0.4.5] - 2026-12-13

### 修复：V2 的 doc-only 判据误判

原判据是「该版本条目里出现 doc-only 这个词」，结果把 CHANGELOG 里**解释这条规则**的文字
当成了声明，v0.4.4 立即被误判为「已声明 doc-only 免复核」。

已收紧为结构化行 `doc-only: true`（独占一行）。

这是「提及 vs 声明」的第三次重犯：BOOT-1（引文）→ OS6（文档里写路径）→ 本项。
教训：**任何基于文本匹配的判据，必须先问"我要匹配的是声明还是提及"。**

### 状态

修复后 v0.4.4 与 v0.4.5 均无复核记录 → V2 会正确报红，等待外部复核。

## [0.4.4] - 2026-12-13

### 新增：V2 外部复核触发检查

规则在 law 的 L2-05（V1 管「何时必须发版」，V2 管「发版之后谁来判定」）。

- 已发布版本须有该版本号的复核记录（`docs/EXTERNAL-REVIEW.md`）
- 纯文档版本可在 CHANGELOG 该版本条目声明 `doc-only` 免责——**自证可以被记录，但不可以被默认**
- 准备版本期间（包版本 ≠ 清单版本）豁免，发布后立即生效

### 本版即是 V2 的第一个对象

v0.4.2 / v0.4.3 连续两版只有 CI 与作者验证，没有外部复核，且没有任何机制提示——
缺口是隐形的。V2 把这件事变成会红的检查。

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
