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
