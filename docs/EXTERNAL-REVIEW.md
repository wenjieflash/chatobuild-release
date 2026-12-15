# 外部复核记录（BOOT-2）

> 本文件是**记录**，不是渲染产物：它保存一次真实发生的外部判定。
> 按 OS0/BOOT-2，发布批准只能由作者以外的人给出；本文件记录该判定是否已发生。

## 复核依据的规范版本

```
specTag: v0.2.0
specRepo: self
```

本次复核以 chatobuild-release 的 `v0.2.0`（已批准发布版）为准；
指纹 `rules cf3b4b94b82e` · `gates 4112542d6aae` 可归属到该 tag。

## 复核者

`wenjie`，以**作者以外的身份**执行：只运行命令、读取输出，不参与实现、不改规范。

## 时间与环境

- 日期：2026-12-13
- 环境：macOS 26 终端（`ttys000`）
- Node 版本：**未记录**（复核者未提供 `node -v`）

## 复核方式

```bash
git clone https://github.com/wenjieflash/chatobuild-release.git
cd chatobuild-release
npm run audit
```

## 复核者原始输出

```
law 0.1.0 · rules cf3b4b94b82e (29 条) · gates 4112542d6aae (14 个执行器)

PASS  自举条款      PASS 1
PASS  合规网格      PASS 1
PASS  开源就绪      PASS 15
PASS  发布渠道      PASS 6
PASS  门自身的测试   PASS 8
PASS  门锁与篡改    PASS 2
PASS  阶段视图同步   PASS 0

VERDICT: PASS
```

## 与作者自证的一致性

| 项 | 作者自证（docs/SELF-ASSAY.md） | 外部复核 | 一致 |
|---|---|---|---|
| 法规版本 | `law 0.1.0` | `law 0.1.0` | ✅ |
| 规则指纹 | `rules cf3b4b94b82e`（29 条） | `rules cf3b4b94b82e`（29 条） | ✅ |
| 执行器指纹 | `gates 4112542d6aae`（14 个） | `gates 4112542d6aae`（14 个） | ✅ |
| 结论 | `VERDICT: PASS` | `VERDICT: PASS` | ✅ |

指纹一致意味着：**判定用的是同一版规范、同一版判定器**。这不是"看起来一样"，而是可归属的同一性。

## 判定

| 条款 | 条件 | 状态 |
|---|---|---|
| **BOOT-2** | 首次发布由外部判定，作者不自签 | ✅ **已满足**（判定由作者以外的人执行，指纹可归属） |
| **BOOT-1** | 不得为自身定义例外 | ✅ 自举门 PASS，且 `fixtures/fail-block` 证明该门对豁免声明会报错 |

## 发布批准

**已给出（2026-12-13）。**

| 项 | 内容 |
|---|---|
| 决定 | **批准发布** |
| 批准人 | `wenjie`（项目所有者；在本环节以非作者角色行事） |
| 依据 | 外部复核 `VERDICT: PASS` 且指纹一致（`rules cf3b4b94b82e` · `gates 4112542d6aae`）；自举门 PASS；fixtures 证明门会抓漏报与多报 |
| 范围 | 允许他人依赖本块；公开仓库继续公开 |
| 版本 | `v0.2.0`（首个带外部复核记录的发布） |

历史：批准前 `openSourceStatus` 为 `not-yet`，作者（AI）未自行填写该字段。
按 OS0，"复核通过" 与 "批准发布" 是两件事，此处记录后者由人给出。

## v0.4.0 复核（2026-12-13）

**方式**：外部执行者在自己的克隆上跑 `npm run audit`，并用本块的判定器判 law 块。

```
> @chatobuild/dsh-release@0.4.0 audit
law 0.1.0 · rules e3b0c44298fc (0 条) · gates 7e7e6a3614b3 (13 个执行器)

PASS  自举条款    PASS 1
PASS  开源就绪    PASS 16
PASS  发布渠道    PASS 6
PASS  门自身的测试  PASS 16
PASS  门锁与篡改   PASS 3
PASS  主体与授权   PASS 4
VERDICT: PASS
```

对 law 块的判定：开源就绪 16/16 · 发布渠道 6/6 · 主体与授权 4/4。
**HEAD**：`ed0508f`（v0.4.0 发布清单）

判定：外部复核通过。

## v0.4.1 复核（2026-12-13）

**方式**：外部执行者 `git pull` 后跑 `npm run audit`，并用本块判定器判定 law 块。

| 项 | 值 |
|---|---|
| 版本 / HEAD | `0.4.1` / `77ac54d` |
| 指纹 | `law 0.2.0 · rules 27be8125e129 (0 条) · gates 14b5577ef9ed (13 个执行器)` |
| 自检 | 自举 1 · 开源就绪 16 · 发布渠道 6 · 门自身测试 16 · 门锁 3 · 主体与授权 4 · **VERDICT: PASS** |
| 判 law | 开源就绪 16/16 · 发布渠道 6/6 · 主体与授权 4/4 |

与作者侧指纹逐位一致，判定：**外部复核通过**。

附注：本 patch 修的正是从 v0.4.0 外部复核输出里发现的两个问题
（lawContractRevision 落后、空规则集指纹碰撞）——外部复核第二次产生了实际改进。

## v0.4.5 复核（2026-12-13）

**方式**：外部执行者 `git pull` 后跑 `npm run audit`（含 V1/V2）。

| 项 | 值 |
|---|---|
| 版本 | `0.4.5` |
| 指纹 | `law 0.2.0 · rules 27be8125e129 (0 条) · gates 69221a3b034d (14 个执行器)` |
| 通过项 | 自举 1 · 开源就绪 16 · 发布渠道 6 · 门自身测试 **23** · 门锁 3 · 主体与授权 4 |
| V1 | PASS（三指纹与发布清单一致） |
| V2 | **FAIL** —— `v0.4.5 已发布但无外部复核记录` |

**V2 的 FAIL 是本次复核的触发点**：它自己指出"这个版本还没人判定"。
本段记录写入后，V2 转绿。这不是绕过，而是补齐。

判定：外部复核**通过**（所有实质检查全绿；唯一的红是"复核记录尚未写入"这一自指项）。

## 追溯记账：v0.4.2 / v0.4.3 / v0.4.4 未做外部复核

这三个版本只有 CI 与作者验证。当时 V2 尚未存在，没有任何机制提示该缺口。

**不补 `doc-only: true`** —— 它们改的是判定器行为，不是文档；那样的声明是假的。
如实记录于此，作为"缺口曾经无人看守"的证据。

后续版本由 V2 强制要求复核，此类缺口不再隐形。

## v0.5.0 复核（2026-12-13）

**方式**：外部执行者 `git pull` 后跑 `npm run audit`。

| 项 | 值 |
|---|---|
| 版本 | `0.5.0` |
| 输出指纹 | `law 0.2.0 · rules 27be8125e129 (0 条) · gates 4c5b992f2135 (15 个执行器)` |
| 通过 | 自举 1 · 开源 16 · 渠道 6 · **门自身测试 28** · 门锁 3 · 主体与授权 4 · **契约级兼容（V5）1** |
| 失败 | 仅 `V2: v0.5.0 无复核记录` —— 本次复核的触发项 |

判定：**内容全绿，外部复核通过**。

### 归属缺陷（同日发现并修正）

本次复核所用的指纹算法只读 `statutes/`，**不读 `corpus/statutes/`**，
因此六部基本法（54 条）从未进入 `rules` 指纹。

- law 侧显示 `rules … (38 条)`，而实际法条为 92 条
- 后果：V1/V2 无法察觉基本法的任何变更——**归属机制对 L2 全体系失明**
- 已修正：`lawIdentity` 同时读取 `statutes/` 与 `corpus/statutes/`，并计入 `clauses` 形态
- 修正后指纹：law `rules c8e5a23cf4d0 (92 条)` · release `gates 3f812fdcbcf1`

**本段记录保留旧指纹**，因为它如实反映了当时的判定依据；新指纹见后续版本。

## v0.5.1 复核（2026-12-13）

**方式**：外部执行者 `git pull` 后跑 `npm run audit`。

| 项 | 值 |
|---|---|
| 版本 | `0.5.1` |
| 指纹 | `law 0.2.0 · rules 27be8125e129 (0 条) · gates 3f812fdcbcf1 (15 个执行器)` |
| 通过 | 自举 1 · 开源 16 · 渠道 6 · 门自身测试 28 · 门锁 3 · 主体与授权 4 · 契约级兼容（V5）1 |
| 唯一红 | `V2: v0.5.1 无复核记录` —— 本次复核的触发项 |

**本版的关键变化**：`gates 4c5b992f2135 → 3f812fdcbcf1`，
即 `lawIdentity` 修正（覆盖 `corpus/statutes`）已进入发布版。

判定：外部复核**通过**。本段写入后 V2 转绿。

## v0.5.4 复核（2026-12-13）

**方式**：外部执行者 `git pull` 后跑 `npm run audit`。

| 项 | 值 |
|---|---|
| 版本 | `0.5.4` |
| 指纹 | `law 0.2.0 · rules 27be8125e129 (0 条) · gates fdbc4a326d57 (16 个执行器)` |
| 通过 | 自举 1 · 开源 16 · 渠道 6 · 门自身测试 28 · 门锁 3 · 主体与授权 4 · 契约级兼容（V5）1 · **判据覆盖（JD8）4** |
| 唯一红 | `V2: v0.5.4 无复核记录` —— 本次复核的触发项 |

**JD8 的四项**：JD8a（规则枚举）· JD8-self（自测）· JD8c（解析完整性）· JD8b（门测试覆盖）。

判定：外部复核**通过**。

## 追溯记账：v0.5.2 / v0.5.3 未做外部复核

两版处于「修一个门发现门自己也有洞」的紧循环中，间隔不足数十分钟，
被 v0.5.4 取代。**不补 doc-only 声明**（它们改的是判定器），如实记录于此。
教训：紧循环里每版都做外部复核不现实，但缺口必须留痕。

## v0.6.1 复核（2026-12-13）

| 项 | 值 |
|---|---|
| 版本 | `0.6.1` |
| 指纹 | `law 0.3.0 · rules 27be8125e129 (0 条) · gates cd7c080b0ffb (17 个执行器)` |
| 通过 | 自举 1 · 开源 16 · 渠道 6 · 门自身测试 31 · 门锁 3 · 主体与授权 4 · V5 契约兼容 1 · **JD8 判据覆盖 4** · 单一来源（SKIP，本块无法条）|
| 唯一红 | `V2: v0.6.1 无复核记录` |

**本版验证点**：`law 0.3.0` 与 law 块的 `law 0.3.0` 一致——
即 v0.6.0 里落后的 `lawContractRevision` 快照已修正。

判定：外部复核**通过**。

## 追溯记账：v0.6.0 未做外部复核

发布后即刻发现 `lawContractRevision` 仍写 0.2.0，数分钟内由 v0.6.1 取代，未及复核。
**不补 doc-only 声明**（它改的是判定器与元数据），如实记录。


## v0.6.3 复核（2026-12-14）

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14 10:10–10:40 CST |
| 系统 | macOS 14.5（23F79）· arm64 |
| 运行时 | node v25.9.0 |
| 复核时点 | release HEAD `64625bb`（工作区干净）· tag `v0.6.3` → commit `7b48c87` · `tags@HEAD` 为空 |

时间说明：复核开始时（10:10）`release.manifest.json` 刚要重新生成；10:11:42 作者提交了 `64625bb`。
本节以该提交 + tag `v0.6.3` 为准。复核期间作者仍在提交，证据均可按"复核时点"复现。

### 依据的规范版本

- 所依的法规：law 的 `constitution.v1.yaml#revision` = **0.3.0**（`PROJECT.yaml#lawContractRevision: "0.3.0"`）
- 判定器：`chatobuild-judge` **0.5.0**（16 个门脚本，`gates.lock` version 1）
- 本块版本：0.6.3（`package.json` / `PROJECT.yaml` / `skills/chatobuild-release/skill.yaml` 三处一致）

### 逐条验证（实际运行的命令 + 输出摘要）

#### 1. 委派判定器的全量自审

```
$ node scripts/judge.mjs audit .
PASS  自举条款 1 · 开源就绪 16 · 发布渠道 6 · 门自身的测试 32 · 门锁与篡改 3
PASS  主体与授权 4 · 契约级兼容(V5) 1 · 判据覆盖(JD8) 3+SKIP1 · 单一来源 SKIP1 · 边界声明 4
FAIL  版本递增（V1）   PASS 3 · FAIL 1
      FAIL  V2  v0.6.3 已发布但无外部复核记录：补复核段，或声明 doc-only
VERDICT: FAIL（VERSION）
EXIT=1
```

**VERDICT = FAIL，且只红在 VERSION 一步的 V2 一项**（无其他失败混进来）。
与"待本次复核"的声明一致。V6 已绿，说明 tag 与 `published` 自洽。

#### 2. 逐判据（V1/V2/V6/V7）

```
$ node ../chatobuild-judge/scripts/check-version.mjs .
PASS  V1  三指纹与发布清单一致（v0.6.3）
FAIL  V2  v0.6.3 已发布但无外部复核记录：补复核段，或声明 doc-only
PASS  V6  v0.6.3 有 tag
PASS  V7  清单与当前版本一致（0.6.3）
EXIT=1
```

V1 绿的实际含义：`release.manifest.json#lawIdentity`（在 tag 树上算得）与工作区的 `lawIdentity` 一致，
即 tag 之后 law 侧的规则/门没有漂移。V6 绿：`v0.6.3` tag 存在（`7b48c87`）。V7 绿：清单 0.6.3 = package 0.6.3。

#### 3. `make-manifest` 是否真能从 tag 复现

为**不改动原仓库**，把仓库克隆到 `/tmp/relclone` 并 checkout 到 tag：

```
$ git clone -q …/chatobuild-release /tmp/relclone && cd /tmp/relclone && git checkout -q v0.6.3
$ node scripts/make-manifest.mjs
FAIL  前置  找不到共享库 scripts/lib（来自 chatobuild-judge）；设 JUDGE_DIR
理由：本块拆分时 lib/ 留在了 judge 块；缺库即失败关闭，不静默降级。
EXIT=1                            ← 顺带验证了 lib-resolve 的失败关闭（无同级 judge）

$ JUDGE_DIR=~/Projects/chatobuild-judge node scripts/make-manifest.mjs
tag v0.6.3 · tarball 9494e30ccba2b80b… · files 20 · 渠道 1     EXIT=0
```

复现结果与仓库里记录的 0.6.3 清单**逐字段一致**：

```
复现: {"version":"0.6.3","tag":"v0.6.3","tarball":{"name":"dsh-release-0.6.3.tar.gz","sha256":"9494e30c…"},"files":20,"identity":{"law":"0.3.0","rules":"27be8125e129","gates":"ccfab065e643",…}}
记录: （完全相同）
tarball sha 一致: true   files 逐项一致: true   identity 一致: true
```

另外做了独立核对：

```
$ git ls-tree -r v0.6.3 --name-only | wc -l     → 20
$ diff <tag 路径> <清单 files 路径>             → 完全一致
逐文件 sha256（除清单自身）                     → 19/19 一致
$ node -e "…manifest.tarball.sha256"            → 9494e30c…
```

**清单确实是从 tag `v0.6.3` 生成的，可复现，无手改痕迹。**

#### 4. 三个脚本是否真能执行

| 脚本 | 结果 | 证据 |
|---|---|---|
| `make-manifest.mjs` | ✅ 可用 | 见上一节，在 clone 里从 tag 复现成功 |
| `make-self-assay.mjs` | ❌ **仍不可用** | `ERR_MODULE_NOT_FOUND: …/scripts/run-audit.mjs`。文件第 14 行仍是 `import { runAll, verdictOf } from "./run-audit.mjs"`，而 `run-audit.mjs` 在拆分时已随 judge 迁出（v0.6.2 起 release 的 `scripts/` 里就没有它） |
| `publish.mjs` | ❌ **语法错误** | `node --check scripts/publish.mjs` → `SyntaxError: Unexpected identifier 'as'`，`EXIT=1` |

`publish.mjs` 的错误是本次重构引入的：

```
- import { parse as parseYaml } from "./lib/yaml-lite.mjs";     ← v0.6.2，合法
+ const { parse as parseYaml } = await import(libUrl("yaml-lite.mjs"));   ← v0.6.3
```

`as` 只在 `import` **声明**里合法；放到 `await import()` 的解构里就是语法错误。正确写法是
`const { parse: parseYaml } = await import(…)`。脚本连解析都过不去，所以它**不可能**被执行过。

`publish.mjs` 只做了静态/语法检查（按指示不真发）；`make-self-assay.mjs` 只用 `--check`（只读）执行。
两个脚本的坏版本都**在 tag `v0.6.3` 里**（`git show v0.6.3:scripts/publish.mjs` → `node --check` `EXIT=1`；
`git show v0.6.3:scripts/make-self-assay.mjs` 第 14 行仍是悬空 import），即"发布出去的产物里带着不能用的工具"。

#### 5. `lib-resolve.mjs` 的 fail-closed

```
# (a) 真·缺席：/tmp/relclone 无同级 judge
$ node -e "import('./scripts/lib-resolve.mjs').then(m=>m.libDir())"
FAIL  前置  找不到共享库 scripts/lib（来自 chatobuild-judge）；设 JUDGE_DIR
EXIT=1

# (b) 显式设置但无效：JUDGE_DIR 指向不存在目录（在真实仓库里，同级 judge 存在）
$ JUDGE_DIR=/nonexistent node -e "import('./scripts/lib-resolve.mjs').then(m=>m.libDir())"
libDir = ~/Projects/chatobuild-judge/scripts/lib      ← 静默回退
```

(a) 失败关闭成立，文案明确，不是"跳过"。(b) 有边界问题见 P5。

#### 6. 复核记录与版本历史是否如实

```
$ grep -nE '^## v0\.6' docs/EXTERNAL-REVIEW.md
209:## v0.6.1 复核（2026-12-13）
$ grep -n "0.6.2" docs/EXTERNAL-REVIEW.md
（无匹配）
```

v0.6.2 与 v0.6.3 都缺复核段；v0.6.0 有"追溯记账"，**v0.6.2 没有**。
本节补上 0.6.3，但 0.6.2 仍是空档（它的 CHANGELOG 条目也没有 `doc-only: true` 声明）。

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | **高** | `publish.mjs` 在 v0.6.3 **语法错误**、无法执行（`const { parse as parseYaml } = await import(…)`，`node --check EXIT=1`）。它是本次重构引入的（v0.6.2 的静态 import 合法）。`npm run publish` 完全不可用，且坏文件已进 tag。 |
| **P2** | **高** | `make-self-assay.mjs` **仍不可用**（`ERR_MODULE_NOT_FOUND …/scripts/run-audit.mjs`）：本次只把 `lib/*` 改成了动态 `libUrl`，没有处理它依赖的 judge 侧 `run-audit.mjs`。所以"发布工具链整体可用"这个目标**没有达成**——三个脚本里只有 `make-manifest` 真能跑。`CHANGELOG#验证` 只写了 `make-manifest` 成功，从实际状态看这是唯一被验证过的一条。 |
| **P3** | **中** | 由此产生一处**声明 ≠ 事实**：`docs/SELF-ASSAY.md`（"固定点"）里写着 `版本 0.6.1`，而当前是 0.6.3；该文件还在 v0.6.3 的 20 文件清单里被一起发布。`npm run selfcheck`（`make-self-assay --check`）本身是坏的，所以没人能发现它过期——这正是 v0.6.3 想修的那类"没有任何门会发现"的问题，只是换了个位置复现。 |
| **P4** | **中低** | 清单提交在 tag 之后（`64625bb` 无 tag），tag `v0.6.3` 树里的 `release.manifest.json` 仍是 **0.6.1**（89 文件）。用 V7 判 tag 树会红（0.6.1 vs 0.6.3 = 落后 2 个 minor）。这是 `make-manifest` 的自指设计使然（清单描述 tag 树，不能含自己），历史各版也如此，但"清单在 tag 后提交"这条约定没有任何文档写明。 |
| **P5** | 低 | `lib-resolve` 对"显式设置但无效的 `JUDGE_DIR`"不失败关闭，而是**静默回退**到同级 judge（实测）。真正缺席才失败。含义：想把共享库钉在某个判定器版本时，写错路径不会报错，会悄悄用另一个。第三个候选路径同样是死路径（`…/Personal/chatobuild-judge/scripts/lib` 不存在），并把个人目录布局写死。 |
| **P6** | 低 | v0.6.2 既无复核段、也无"追溯记账"段（v0.6.0 有、v0.4.2~0.4.4 与 v0.5.2~0.5.3 都有）。同一体例没有一致执行。 |
| **P7** | 低 | `CHANGELOG#验证` 只覆盖 `make-manifest`，没有对另外两个脚本给出任何验证记录——而这两个正是"修复"声明的主体。属证据不足，不是虚假陈述（它没说另外两个跑过）。 |

### 结论

**技术事实：部分成立。**

- ✅ 新增 `scripts/lib-resolve.mjs` 真实存在，解析顺序 `$JUDGE_DIR → 同级 ../chatobuild-judge → 失败关闭` 与 judge.mjs 同策略；真·缺席时失败关闭成立（实测 `EXIT=1`）。
- ✅ `make-manifest` 改为动态 `import(libUrl(...))` 后**确实可用**，并可从 tag `v0.6.3` **精确复现**清单（tarball sha256 / 20 个文件 / lawIdentity 全一致）。
- ✅ 版本四处同步（package / PROJECT / skill / 清单）一致；tag `v0.6.3` 存在；`judge.mjs audit .` 只红 V2。
- ❌ "三个脚本改为动态 import、发布工具链恢复可用"**不成立**：`publish.mjs` 语法错误（P1），`make-self-assay.mjs` 仍缺 `run-audit.mjs`（P2）。三缺二。
- ❌ 因此 `docs/SELF-ASSAY.md` 的固定点已过期且无人能检（P3），而它随本次发布一起出厂。
- ⚠️ 清单不在 tag 内（P4，设计使然，需写明）；`JUDGE_DIR` 显式无效时静默回退（P5）；v0.6.2 的复核空档仍未记账（P6）。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）。
本节写入后 `judge.mjs audit .` 预计从 `FAIL(VERSION)` 转 `PASS` ——**但那只是 V2 的"记录存在"被满足**，
P1/P2 这两个真实故障不会因此消失：发布流水线与自我判定脚本仍然是坏的。
人工签核待 wenjie。

#### 0.6.3 复核段写入后的复跑（同日）

写入本节后立即复跑（未改任何脚本）：

```
$ node ../chatobuild-judge/scripts/check-version.mjs .
PASS  V1  三指纹与发布清单一致（v0.6.3）
PASS  V2  v0.6.3 有外部复核记录
PASS  V6  v0.6.3 有 tag
PASS  V7  清单与当前版本一致（0.6.3）
EXIT=0

$ node scripts/judge.mjs audit .
VERDICT: PASS
```

**但这只说明"记录存在"。** 同一时点的真实故障仍在（复核结束时重验，均未修）：

```
$ node --check scripts/publish.mjs                     → EXIT=1（SyntaxError: Unexpected identifier 'as'）
$ node scripts/make-self-assay.mjs --check             → EXIT=1（ERR_MODULE_NOT_FOUND …/scripts/run-audit.mjs）
```

即 V2 转绿与 P1/P2 互不影响：门只判"有没有记录"，判不了"工具链是否可用"。
这正是本块 `CHANGELOG#0.6.3` 想解决的那类问题，只是它被记录缺失掩盖了。

## v0.6.4 复核（2026-12-14）

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14（第三轮，承接 v0.6.3 复核） |
| 系统 | macOS 14.5（23F79）· arm64 · node v25.9.0 |
| 复核时点 | HEAD `18692ec`（清单从 tag 重生成）· tag `v0.6.4` → commit `7ac9456` |
| 判定器 | `chatobuild-judge` 0.5.1（tag `v0.5.1` = HEAD） |

### 依据的规范版本

- law `constitution.v1.yaml#revision` = **0.3.0**；本块 `lawContractRevision: "0.3.0"`
- 本块版本：0.6.4（`package.json` / `PROJECT.yaml` / `skills/chatobuild-release/skill.yaml` 三处一致）

### 逐条验证（实际命令 + 输出摘要）

#### 1. 三个脚本的语法（v0.6.3 的 P1）

```
$ for f in scripts/*.mjs; do node --check "$f" >/dev/null 2>&1; echo "$f EXIT=$?"; done
scripts/judge.mjs EXIT=0
scripts/lib-resolve.mjs EXIT=0
scripts/make-manifest.mjs EXIT=0
scripts/make-self-assay.mjs EXIT=0
scripts/publish.mjs EXIT=0          ← v0.6.3 时是 SyntaxError
tag 树（git archive v0.6.4）同样 5/5 全 0
```

**真修好**：`{ parse: parseYaml }` 已改回合法的属性重命名，不再有 `as`。坏文件也不再进 tag。

#### 2. `make-manifest` 能否从 tag 复现

在 `/tmp` 克隆并 checkout 到 tag（不动原仓库）：

```
$ JUDGE_DIR=~/Projects/chatobuild-judge node scripts/make-manifest.mjs
tag v0.6.4 · tarball fa6c6056095fa640… · files 20 · 渠道 1     EXIT=0

复现 tarball fa6c6056095fa640 vs 记录 fa6c6056095fa640  一致: true
files 数 20 20                                          逐项一致: true
identity 一致: true
```

独立核对：`git ls-tree -r v0.6.4 --name-only | wc -l` = 20，与清单路径集合 `diff` 完全一致。

#### 3. `make-self-assay` 能否真跑 + `SELF-ASSAY` 是否更新（v0.6.3 的 P2/P3）

```
# 在 /tmp 克隆里真跑（写入 clone，不动原仓库）
$ JUDGE_DIR=~/Projects/chatobuild-judge node scripts/make-self-assay.mjs
docs/SELF-ASSAY.md 已生成 · VERDICT: FAIL      EXIT=0
→ 生成文件写的是 `版本 0.6.4`（脚本本身能跑）
```

**但仓库里（以及 tag `v0.6.4` 里）的 `docs/SELF-ASSAY.md` 仍是：**

```
> 版本 `0.6.3` · 法规身份 `law 0.3.0 · rules 52dadbe896b3 (0 条) · gates d0d6f91f1dfe (16 个执行器)`
$ git show v0.6.4:docs/SELF-ASSAY.md | sed -n 4p  → 版本 0.6.3
```

且它的自检是红的：

```
$ node scripts/make-self-assay.mjs --check
FAIL  SELF-ASSAY  docs/SELF-ASSAY.md 与当前状态不一致
EXIT=1
```

**P2 真修好（脚本能跑），P3 没修好**：文件停留在 0.6.3 并被一起打进 tag；
`CHANGELOG#0.6.4` 写的"本版重新生成到 0.6.4"与事实不符。见 P1。

顺带一个设计观察：`SELF-ASSAY` 里的"法规身份"取自 judge 的 `law-version.mjs`（`versionLine()`），
其 `gates` 是 **judge 的** 门指纹（`d0d6f91f1dfe` vs 当前 `69cbe99f942f`）。所以 **judge 每升一版，本块的固定点就过期**——
即使本块自身没变。这让"固定点"在跨块依赖下不稳（P2，低）。

#### 4. 全量审计

```
$ node scripts/judge.mjs audit .
FAIL  版本递增（V1）   PASS 3 · FAIL 1
      FAIL V2 v0.6.4 已发布但无外部复核记录
VERDICT: FAIL（VERSION）        ← 只红 V2
$ node ../chatobuild-judge/scripts/check-version.mjs .
PASS V1（三指纹与发布清单一致）· FAIL V2 · PASS V6（有 tag v0.6.4）· PASS V7（清单=0.6.4）
```

#### 5. 版本 / tag / 清单 / 跨块

| 位置 | 值 |
|---|---|
| package / PROJECT / skill / manifest | 0.6.4（四处一致） |
| tag | `v0.6.4` → `7ac9456` |
| 清单 files | 20 = tag 树 20（路径集合完全一致） |
| tag 内清单 | 0.6.3（发布记录在 tag 后提交，自指设计） |

跨块：law 0.15.0（tag `v0.15.0`）、judge 0.5.1（tag `v0.5.1` = HEAD）、release 0.6.4（tag `v0.6.4`），
三块版本号与 tag 均一致；本块没有除 SELF-ASSAY 之外的新自违。

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | **中** | `docs/SELF-ASSAY.md` 仍是 **0.6.3**（工作区与 tag `v0.6.4` 都是），而 `CHANGELOG#0.6.4` 声称"本版重新生成到 0.6.4"；`npm run selfcheck`（`make-self-assay --check`）实测 exit 1。脚本修好了，但产物没重新生成就被 bump 了版本——**声明 ≠ 事实**，且过期文件随 tag 出厂。 |
| **P2** | 低 | `SELF-ASSAY` 的"法规身份"嵌的是 **judge 的** `gates` 指纹（经共享库 `law-version.mjs`）。judge 每升一版本块的固定点就过期（实测 `d0d6f91f1dfe` → `69cbe99f942f`）。建议要么改记依赖版本号而非指纹，要么把"judge 升级也会使本文件过期"写明。 |
| **P3** | 低 | tag 内 `release.manifest.json` 是 0.6.3（发布记录在 tag 后提交）。与 law 同构、第四次出现；建议在发布流程里一句话说明。 |
| **P4** | 低 | `npm run audit` 不包含 `selfcheck`（`make-self-assay --check`），所以 SELF-ASSAY 过期不会被任何门发现——这正是 P1 能悄悄发生的原因。建议把 `--check` 纳入 audit（或在 audit 里显式声明"不在链路内"）。 |

### 结论

**技术事实：大部分成立，一处声明失实。**

- ✅ v0.6.3 的 P1 真修好：5 个脚本 `node --check` 全 0，坏文件不再进 tag。
- ✅ v0.6.3 的 P2 真修好：`make-self-assay` 能执行（clone 里生成成功，版本行正确写出 0.6.4）。
- ✅ `make-manifest` 从 tag `v0.6.4` 精确复现：tarball sha / 20 个文件 / lawIdentity 全一致。
- ✅ `judge.mjs audit .` 只红 V2；V1/V6/V7 绿；四处版本号与 tag 一致。
- ❌ v0.6.3 的 P3 **未修好**：`SELF-ASSAY.md` 仍停在 0.6.3 并随 tag 出厂，自检红，
  而 CHANGELOG 声称已更新到 0.6.4（P1）。根因是 audit 不含 `selfcheck`（P4）。
- ⚠️ 固定点依赖 judge 指纹（P2）；tag 内清单滞后（P3）。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）；人工签核待 wenjie。
本节写入后 V2 转绿只说明"记录存在"；P1 那份过期文件仍在 tag 里。

#### 写入后的复跑（同日）

```
$ node ../chatobuild-judge/scripts/check-version.mjs .
PASS V1 · PASS V2（v0.6.4 有外部复核记录）· PASS V6 · PASS V7           EXIT=0
$ node scripts/judge.mjs audit .                                        VERDICT: PASS
$ node scripts/make-self-assay.mjs --check
FAIL  SELF-ASSAY  docs/SELF-ASSAY.md 与当前状态不一致                   EXIT=1
```

**审计绿、固定点红**——这一对正好说明 P4：`selfcheck` 不在 audit 链路里，所以 P1 的过期文件不会被任何门拦下。

## v0.6.5 复核（2026-12-14）

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14（第四轮收尾） |
| 系统 | macOS 14.5（23F79）· arm64 · node v25.9.0 |
| 复核时点 | HEAD `f5a0e07`（清单随版本重生成）· tag `v0.6.5` → commit `2571543` |
| 判定器 | `chatobuild-judge` **0.5.2**（tag `v0.5.2` = HEAD） |

### 依据的规范版本

- law `constitution.v1.yaml#revision` = **0.3.0**；本块 `lawContractRevision: "0.3.0"`
- 本块版本：0.6.5（package / PROJECT / skill 三处一致）

### 逐条验证（实际命令 + 输出摘要）

#### 1. "身份行免疫"是否成立（第三轮 P2）

在 `/tmp` 复制两份本块（不动原仓库）：A 用真实 judge，B 用一个**改了门源码但版本号不变**的 judge 副本
（`check-oss.mjs` 末尾追加一行注释；版本仍是 0.5.2，sha256 已从 `fa308fab…` 变为 `8ac9b58b…`）：

```
$ JUDGE_DIR=<真 judge>       node scripts/make-self-assay.mjs   # /tmp/rel-id-a
$ JUDGE_DIR=/tmp/judge-mut2  node scripts/make-self-assay.mjs   # /tmp/rel-id-b

A: > 版本 `0.6.5` · 法规身份 `law 0.3.0 · rules 52dadbe896b3 (0 条) · judge v0.5.2 (17 个执行器)`
B: > 版本 `0.6.5` · 法规身份 `law 0.3.0 · rules 52dadbe896b3 (0 条) · judge v0.5.2 (17 个执行器)`
```

**逐字符相同。** 身份行确实不再嵌 judge 的 gates 源码哈希，改为 `judge v<版本> (n 个执行器)`；
读代码确认 `identityLine()` 先取 `versionLine()` 再把 `gates <hex> (n 个执行器)` 替换掉。

#### 2. `npm run audit` 是否包含 selfcheck

```
$ node -e "console.log(require('./package.json').scripts.audit)"
node scripts/judge.mjs audit . && node scripts/make-self-assay.mjs --check
```

包含。但注意 `&&`：**audit 红的时候 selfcheck 根本不会执行**（下面 P2 会用到这一点）。

#### 3. 由 1 引出的新发现：SELF-ASSAY 判的是 **judge**，不是本块

先对比"同一行判据的计数形状"：

| 来源 | VERSION 行的计数 | 说明 |
|---|---|---|
| 本块自己的 audit（`node scripts/judge.mjs audit .`） | `PASS 3 · FAIL 1`（V2 红） | V1/V2/V6/V7 都在判 |
| 仓库里 / tag 里的 `docs/SELF-ASSAY.md` | `PASS 2 · SKIP 2` | = judge 的形状（V1/V7 因无清单 SKIP） |

代码层原因：

```
release/scripts/make-self-assay.mjs:16
const { runAll, verdictOf } = await import(judgeScriptUrl("run-audit.mjs"));
…
const results = runAll();                       ← 没有传目标

judge/scripts/run-audit.mjs:23-25
const TARGET = process.argv[2] && !process.argv[2].startsWith("--")
  ? (…argv[2]…) : HERE_ROOT;                    ← 默认是 judge 自己的根
run-audit.mjs:47   const at = s.selfOnly ? HERE_ROOT : TARGET;
```

`runAll()` 不接受目标参数（只接受 `{cwd}`），而 `TARGET` 在模块加载时就定成 **judge 的根**。
于是本块生成的 `SELF-ASSAY.md` 里那张表，是**判定器自审**的结果，却写在"本块用自己的规范判定自己"的标题下面。
这不是小瑕疵：它使本块的"固定点"失去意义——release 自己的红（例如 V2）不会出现在这张表里。

**为什么会这样**：v0.6.5 之前 `make-self-assay` 依赖本地的 `./run-audit.mjs`（拆分时丢在 judge），
上一轮 P2 修法改成从 judge 取脚本，连带把"审谁"也换成了 judge。

#### 4. SELF-ASSAY 是否被重新生成

```
$ sed -n 4p docs/SELF-ASSAY.md
> 版本 `0.6.4` · 法规身份 `law 0.3.0 · rules 52dadbe896b3 (0 条) · judge v0.5.1 (17 个执行器)`

$ git show v0.6.5:docs/SELF-ASSAY.md | sed -n 4p
> 版本 `0.6.4` · … · judge v0.5.1 (17 个执行器)        ← tag 里也是 0.6.4

$ node scripts/make-self-assay.mjs --check
FAIL  SELF-ASSAY  docs/SELF-ASSAY.md 与当前状态不一致     EXIT=1
```

**没重新生成**：工作区与 tag `v0.6.5` 里都是 `版本 0.6.4 / judge v0.5.1`。
原因是第 2 节那条 `&&`：上一轮记录落地前 audit 一直红，`selfcheck` 从未被执行；
版本 bump 到 0.6.5 之后也没有手工重生成。

#### 5. 版本 / tag / 清单 / 版本门

```
$ node ../chatobuild-judge/scripts/check-version.mjs .
PASS V1（三指纹与发布清单一致）· FAIL V2（缺本节）· PASS V6（有 tag v0.6.5）· PASS V7（清单=0.6.5）
EXIT=1
$ git ls-tree -r v0.6.5 --name-only | wc -l        → 20
$ diff <tag 路径排序> <清单路径排序>                → 完全一致（20 vs 20）
```

三处版本 0.6.5、清单 0.6.5、tag `v0.6.5` 存在；tag 内清单是 0.6.4（自指模式）。

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | **中（偏高）** | `SELF-ASSAY.md` 判的是 **judge 块**而不是本块：`make-self-assay` 从 judge 取 `run-audit.mjs`，而它的 `TARGET` 默认 = judge 根且 `runAll()` 不接受目标 → 表里是判定器自审结果。证据：本块 audit 的 VERSION 行是 `PASS 3 · FAIL 1`，文件里是 `PASS 2 · SKIP 2`（judge 形状）。文件里"本块用自己的规范判定自己"这句因此不成立，release 自身的失败也不会出现在该文件里。修法：给 `runAll({ target })` 增加参数并把 `ROOT` 传进去，或在 release 侧按 `judge.mjs audit .` 的命令行方式取结果。 |
| **P2** | **中** | `docs/SELF-ASSAY.md` 陈旧（`版本 0.6.4 / judge v0.5.1`），工作区与 tag `v0.6.5` 都是；`--check` 实测 exit 1。根因是 `audit = … audit . && … --check` 的 `&&` 短路：audit 红时 selfcheck 永不执行，于是"过期"无人发现；版本 bump 后也没手工重生成。建议把 selfcheck 放在 audit 之前，或用 `;`/分别报告而不是 `&&`。 |
| **P3** | 低 | tag 内 `release.manifest.json` 是 0.6.4（发布记录在 tag 后提交，自指设计）。第六次出现，建议在发布流程里写明。 |

### 结论

**技术事实：部分成立（两项中等问题）。**

- ✅ 第三轮 P2 真修好：身份行改为 `judge v<版本> (n 个执行器)`，实测"改 judge 门源码但不升版本"身份行逐字符不变。
- ✅ `npm run audit` 已包含 selfcheck。
- ✅ 版本三处 0.6.5、清单 0.6.5、tag `v0.6.5` 存在、清单 20 = tag 树 20；V1/V6/V7 绿，只剩 V2。
- ❌ **但 SELF-ASSAY 判错了对象**（P1）：它记录的是 judge 的自审，却署名为本块的固定点；release 自身的红不会体现在里面。
- ❌ SELF-ASSAY 仍陈旧且随 tag 出厂，`--check` 红（P2），而 `&&` 的结构让它长期不可见。
- ⚠️ tag 内清单滞后一版（P3，自指设计）。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）；人工签核待 wenjie。
本节写入后 V2 会转绿，但 `npm run audit` 会随即红在 `selfcheck`——那不是我的记录造成的，
是 P2 的过期文件终于被执行到了（见下方复跑）。

#### 写入后的复跑（同日）

```
$ node ../chatobuild-judge/scripts/check-version.mjs .
PASS V1 · PASS V2（v0.6.5 有外部复核记录）· PASS V6 · PASS V7        EXIT=0

$ node scripts/judge.mjs audit .                                   VERDICT: PASS
$ npm run audit
… VERDICT: PASS …                                                  ← audit 自身 PASS
FAIL  SELF-ASSAY  docs/SELF-ASSAY.md 与当前状态不一致              ← selfcheck 红
AUDIT EXIT=1
```

这是 `selfcheck` **第一次真正被执行到**：此前 audit 因 V2 红而 `&&` 短路。
它的结论与 P2 一致——`docs/SELF-ASSAY.md` 停在 0.6.4，需要重生成（`node scripts/make-self-assay.mjs`）。
重生成时请注意 P1：当前实现生成的是 **judge** 的自审结果，而不是本块的。

## v0.6.6 复核（2026-12-14）

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14（第五轮，收尾） |
| 系统 | macOS 14.5（23F79）· arm64 · node v25.9.0 |
| 复核时点 | HEAD `4f148e0`（清单随版本重生成）· tag `v0.6.6` → commit `eef2c6a` |
| 判定器 | `chatobuild-judge` **0.5.3**（tag `v0.5.3` = HEAD） |

### 依据的规范版本

- law `constitution.v1.yaml#revision` = **0.3.0**；本块 `lawContractRevision: "0.3.0"`
- 本块版本：0.6.6（package / PROJECT / skill 三处一致）

### 逐条验证（实际命令 + 输出摘要）

#### 1. SELF-ASSAY 现在记录的是不是**本块自己**的结论（上一轮 P1）

先看文件：`版本 0.6.6`，表里只有 8 个非 selfOnly 步骤（`FIXTURE / GATE / LIMITS / SELFTEST` 已消失）。

再把 `node scripts/judge.mjs audit .` 的输出与 `docs/SELF-ASSAY.md` 的表格**逐行核对**：

| 步 | `judge.mjs audit .` 输出 | `SELF-ASSAY.md` 表格 | 一致 |
|---|---|---|---|
| BOOT | PASS 1 | PASS 1 | ✅ |
| OSS | PASS 16 | PASS 16 | ✅ |
| CH | PASS 6 | PASS 6 | ✅ |
| AUTH | PASS 4 | PASS 4 | ✅ |
| COMPAT | PASS 1 | PASS 1 | ✅ |
| COVERAGE | PASS 3 · SKIP 1 | PASS 3 · SKIP 1 | ✅ |
| SINGLESRC | PASS 0 · SKIP 1 | PASS 0 · SKIP 1 | ✅ |
| VERSION | **FAIL** · PASS 3 · FAIL 1 | **FAIL** · PASS 3 · FAIL 1 | ✅ |
| （FIXTURE / GATE / LIMITS / SELFTEST） | 出现在 CLI 输出里 | **不在表中**（selfOnly 已排除） | ✅ 预期 |

**VERDICT: FAIL 也与本块当前 audit 一致**（V2 未过）。对比上一轮：那时表里是 `PASS 2 · SKIP 2`（judge 形状）+
`VERDICT: PASS` —— P1 真修好了，现在记录的确实是 release 自己的结论。

#### 2. `scripts/audit.mjs` 是否真的不短路（上一轮 P2）

读代码：两次 `run()` 顺序执行、各自打印输出，最后 `process.exit(a === 0 && b === 0 ? 0 : 1)`——
**不是 `a && b` 的 shell 短路**。`npm run audit` 已指向 `node scripts/audit.mjs`。

行为验证（在 `/tmp` 副本里做，不污染本仓库）：先伪造一份 v0.6.6 的复核记录让判定转绿，
再把 `docs/SELF-ASSAY.md` 追加一行"污染"，然后跑 `node scripts/audit.mjs`：

```
$ JUDGE_DIR=~/Projects/chatobuild-judge node scripts/audit.mjs
VERDICT: PASS                                       ← 判定跑了且通过
FAIL  SELF-ASSAY  docs/SELF-ASSAY.md 与当前状态不一致  ← 自证也跑了且失败
审计汇总：判定 exit=0 · 自证一致性 exit=1
TOTAL EXIT=1
```

**与 `CHANGELOG#0.6.6` 的验证声明一致**：判定通过没有掩盖自证失败，两项都执行，总退出码 1。

顺带（正面）：副本里没有同级 judge 时，`audit.mjs` 的前置直接 `FAIL 前置 找不到判定器块`（fail-closed），
不会拿"没跑"冒充"通过"。

#### 3. 版本 / 清单 / tag / 版本门

```
$ node ../chatobuild-judge/scripts/check-version.mjs .
PASS V1（三指纹与发布清单一致）· FAIL V2（缺本节）· PASS V6（有 tag v0.6.6）· PASS V7（清单=0.6.6）
EXIT=1

package 0.6.6 · PROJECT.yaml 0.6.6 · skill.yaml 0.6.6 · manifest 0.6.6 (tag v0.6.6) · files 21
$ git ls-tree -r v0.6.6 --name-only | wc -l   → 21
$ diff <tag 路径排序> <清单路径排序>           → 完全一致（21 vs 21）
```

清单里包含新增的 `scripts/audit.mjs` 与 `docs/SELF-ASSAY.md`；tag 内清单是 0.6.5（自指模式）。
`git show v0.6.6:docs/SELF-ASSAY.md` 的版本行是 `0.6.6`，说明这次**确实重新生成并提交了**（上一轮是 0.6.4）。

#### 4. CHANGELOG 与注释的声明核对

| 声明（`CHANGELOG#0.6.6`） | 实测 | 结论 |
|---|---|---|
| 根因是 `TARGET` 为模块级常量、release 拿到 judge 根 | 代码与行为均符合 | ✅ |
| 已改为 `runAll({ target: ROOT, includeSelfOnly: false })` | `make-self-assay.mjs:27` 实测如此 | ✅ |
| `audit.mjs` 两项都跑、不短路、打印 `判定 exit=X · 自证 exit=Y` | 副本实验输出正是这一行 | ✅ |
| 污染后：判定 PASS + 自证 FAIL + 总退出码 1 | 副本实测完全一致 | ✅ |

本轮 CHANGELOG 未声称"SELF-ASSAY 已是最新"或"审计全绿"，因此没有把未完成事实写成已完成。

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | 中低 | **固定点与复核记录互相触发过期**：`SELF-ASSAY` 记录的是"含 V2 的判定结论"，而 V2 恰好在外部复核记录落地的那一刻翻绿。于是：复核前文件写 `VERDICT: FAIL`（自洽，`--check` 实测 PASS）；本节写入后文件立刻过期（`--check` 会红，`audit.mjs` 汇总 `判定 exit=0 · 自证 exit=1`）。也就是说，**发布之后必须"再重生成一次 SELF-ASSAY 并提交"**，否则 `npm run audit` 永远红。建议：要么在发布流程里明确"复核记录 → 重生成 SELF-ASSAY → 提交"（与 manifest 同批的后置提交），要么让 SELF-ASSAY 不记录 V2（或记成 `复核在发布后`）。 |
| **P2** | 低 | tag 内 `release.manifest.json` 是 0.6.5（发布记录在 tag 后提交，自指设计）。第七次出现；建议写进发布流程说明。 |

### 结论

**技术事实：成立。**

- ✅ 上一轮 P1 真修好：SELF-ASSAY 的 8 行与本块 `judge.mjs audit .` 的非 selfOnly 行**逐行一致**，
  VERSION 行是 `PASS 3 · FAIL 1`（本块形状），`VERDICT: FAIL` 与本块当前状态一致，selfOnly 步骤已排除。
- ✅ 上一轮 P2 真修好：`audit.mjs` 两项都跑、不短路；副本实验复现了 `判定 exit=0 · 自证 exit=1`、总退出码 1。
- ✅ 版本三处 0.6.6 + 清单 0.6.6（21 = tag 树 21）+ tag `v0.6.6` 存在；V1/V6/V7 绿，只剩 V2。
- ✅ `CHANGELOG#0.6.6` 四条声明逐条核对成立，未发现新的"声明 ≠ 事实"。
- ⚠️ 但由此暴露一个**流程级**问题（P1）：复核记录落地后 SELF-ASSAY 必然过期，需要一次后置重生成；
  tag 里那份 `VERDICT: FAIL` 是如实的（tag 时刻就该是 FAIL），不是自违。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）；人工签核待 wenjie。

#### 写入后的复跑（同日）——P1 的实证

```
$ node ../chatobuild-judge/scripts/check-version.mjs .
PASS V1 · PASS V2（v0.6.6 有外部复核记录）· PASS V6 · PASS V7           EXIT=0

$ node scripts/audit.mjs
… VERDICT: PASS …                                    ← 判定全绿（V2 已过）
FAIL  SELF-ASSAY  docs/SELF-ASSAY.md 与当前状态不一致  ← 自证红
审计汇总：判定 exit=0 · 自证一致性 exit=1            AUDIT EXIT=1
```

这正是 P1：`SELF-ASSAY.md` 里记的是复核前的结论（VERSION: FAIL），记录一落地它就过期。
要收尾，需要在**复核记录之后**再跑一次 `node scripts/make-self-assay.mjs` 并把结果作为后置发布记录提交
（与 `release.manifest.json` 同一批）。这不是我这一侧能做的（只允许写复核文件）。

## v0.6.7 复核（2026-12-14）

> **顺序说明**：本节写于 `v0.6.7` **尚未打 tag** 时（按 S4：复核 → tag → 清单）。
> 本记录针对提交 `99d548b` 的内容。

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14（第十二轮） |
| 系统 | macOS 14.5（23F79）· arm64 · node v25.9.0 |
| 复核时点 | HEAD `99d548b` · `package.json` = **0.6.7** · 最新 tag = `v0.6.6`（v0.6.7 未 tag） |
| 判定器 | `chatobuild-judge` 0.5.7（19 个门） |

### 依据的规范版本

- law `constitution.v1.yaml#revision` = **0.3.0**；本块 `lawContractRevision: "0.3.0"`
- 本版性质：自证的身份行不再记 judge 版本/门指纹

### 逐条验证（实际命令 + 输出摘要）

#### 1. 语法（上一轮你报的"python 写坏换行"是否真修好）

```
$ for f in scripts/*.mjs; do node --check "$f" >/dev/null 2>&1; echo "$f EXIT=$?"; done
scripts/audit.mjs 0 · judge.mjs 0 · lib-resolve.mjs 0 · make-manifest.mjs 0 · make-self-assay.mjs 0 · publish.mjs 0
```

`make-self-assay.mjs` 确实能解析；`identityLine()` 的实现是 `versionLine()` 去掉 `" · gates … (n 个执行器)"` 一段。

#### 2. 版本门（未 tag 的预期形态）

```
$ node ../chatobuild-judge/scripts/check-version.mjs .
PASS  V1  正在准备 0.6.7（上一版 0.6.6）：差异属预期
PASS  V2  正在准备 0.6.7（上一版 0.6.6）：复核在发布后进行
FAIL  V6  声明 published 但缺 tag v0.6.7（未打 tag 就宣称该版可用）
PASS  V7  正在准备 0.6.7，清单记录的是最近发布 0.6.6
EXIT=1
```

V1/V2/V7 PASS + V6 FAIL（S3 形态），与你的描述一致。三处版本均 0.6.7（package/PROJECT/skill）。

```
$ node scripts/audit.mjs
PASS  SELF-ASSAY  自我判定记录与当前状态一致（VERDICT: FAIL）
审计汇总：判定 exit=1 · 自证一致性 exit=0        EXIT=1     ← 判定红只因 V6；自证是绿的
```

#### 3. 关键验证：去掉 judge 版本后，judge 升版还会不会让自证过期

在 `/tmp` 复制三份 release（**删掉 `docs/SELF-ASSAY.md` 后重新生成**），配三种 judge：

| 运行 | judge | 生成的身份行 | 生成的整份文件（与 base 逐字节比较） |
|---|---|---|---|
| base | 真 judge（0.5.7） | `law 0.3.0 · rules 52dadbe896b3 (0 条)` | — |
| bump1 | judge 副本，`version` 改 **0.5.8** | 同 base | **逐字节相同** |
| bump2 | judge 副本，版本 0.5.8 **且**给 `check-oss.mjs` 加一行注释（改 gates 指纹） | 同 base | **逐字节相同** |

`judge` 的版本号与门源码指纹都不再进入生成内容——**你这条修复成立**：与 release 无关的 judge 升级不会再让自证过期。
（我改的是 `/tmp` 里的副本，没动真 judge。）

#### 4. 新发现：删掉 SELF-ASSAY 再生成时，第一次生成的结果与"当前状态"不一致

生成的内容里那行 `STALEV`（judge 的 `check-stale-version`，会读 `docs/SELF-ASSAY.md` 自己的版本行）：

```
# 文件不存在时生成（我刚删过）
| `STALEV` | 版本字面量陈旧… | PASS | PASS 0 · SKIP 2 |      ← 它当时看不到自己
# 文件已存在时（仓库里已提交的是这一份）
| `STALEV` | 版本字面量陈旧… | PASS | PASS 1 · SKIP 1 |
```

所以"删了 SELF-ASSAY 之后跑一次 `make-self-assay`"会得到一个**立刻过不了 `--check`** 的文件；
必须再跑一次才稳定（我实测第二次生成与仓库已提交的逐字节一致、`--check` PASS）。
日常流程（文件一直在、只是重生成）不受影响。

#### 5. CHANGELOG 声明核对

| 声明（`CHANGELOG#0.6.7`） | 实测 | 结论 |
|---|---|---|
| 改前身份行含 "judge v0.5.3 (17 个执行器)"，改后只记 law | `sed -n 4p docs/SELF-ASSAY.md` 现为 `版本 0.6.7 · 法规身份 law 0.3.0 · rules 52dadbe896b3 (0 条)` | ✅ |
| 缺陷来源是 judge 升版 | 上一轮我实测过：`judge v0.5.3` 与 `v0.5.7` 不一致导致 `--check` 红 | ✅ |
| "验证：`node scripts/audit.mjs` → `判定 exit=0 · 自证一致性 exit=0`" | **实测 `判定 exit=1`**（V6 缺 tag），自证 exit=0 | ❌ **与当前提交不符**（见 P1） |

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | **中低** | `CHANGELOG#0.6.7` 的"验证"写成 `判定 exit=0`，但在这个提交（0.6.7 未 tag）上实测是 `判定 exit=1`（V6）。那句大概是在**版本还是 0.6.6 时**跑出来的。建议改成"自证一致性 exit=0；（判定 exit=1 仅因 V6 待 tag，tag 后应为 0）"，或打 tag 后再复跑并写实际值。这与上一轮 law 的"八门全过"是同一类失实。 |
| **P2** | 低 | `make-self-assay.mjs` 的注释块里有**自相矛盾的一段**：旧注释写"改为记录 judge 的**版本号**：人可读、语义稳定…"，紧接着新注释写"不记 judge 的版本号/gates 哈希"。旧那几行是上一版留下的，建议删掉（代码行为按新注释）。 |
| **P3** | 低 | `identityLine()` 用 `replace(/ · gates [0-9a-f]+ \(\d+ 个执行器\)/, "")` 从 `versionLine()` 抠字符串——**格式一改就会静默失配**（比如字段换名、加字段），那时 gates 指纹又回到身份行、过期问题复现。建议改成按字段拆（取 `law`/`rules` 两段）或让 `law-version.mjs` 直接导出结构化身份。 |
| **P4** | 低 | 见 §4：SELF-ASSAY 不存在时的**首次生成不稳定**（`STALEV` 行 `SKIP 2` vs `PASS 1·SKIP 1`）。建议从生成时的 audit 里排除 STALEV，或在文档里注明"删了要生成两次"。 |

### 结论

**技术事实：成立（一条 CHANGELOG 失实除外）。**

- ✅ `node --check scripts/make-self-assay.mjs` 通过（6 个脚本全 0），上一轮的 Python 事故没留下语法问题。
- ✅ `check-version`：V1/V2/V7 PASS、V6 FAIL（未 tag，预期）；三处版本 0.6.7。
- ✅ **judge 升版不再让自证过期**：judge 0.5.7 / 0.5.8 / 0.5.8+改门源码 三种情况下生成的 SELF-ASSAY **逐字节相同**。
- ✅ `audit.mjs` 里自证一致性 exit=0（自证与当前状态一致）。
- ❌ P1：CHANGELOG 的"验证"数字与这个提交的事实不符（判定实为 exit=1）。
- ⚠️ P2/P3/P4 是低优先级的清洁度/健壮性问题。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）；人工签核待 wenjie。
tag 之后记得重生成 `docs/SELF-ASSAY.md`（VERDICT 会从 FAIL 变 PASS）与 `release.manifest.json`，
再提交——那是 tag 后的发布记录，`run-audit` 应在此时转 0。
