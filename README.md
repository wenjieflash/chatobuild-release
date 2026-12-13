# chatobuild-release

「成熟一个、开源一个」的可执行规范：**什么够格开源（OS）、交到哪里怎么交（CH）、规范不得为自己开例外（BOOT）**。

它是 vibe coding 宪法下的第一份法条集，也是**宪法链上第一个开源项目**——因为它必须先于宪法，
否则宪法没有判据可依。


## 定位（请先读这一节）

**这是自用的执法工具，开源的理由是可审计，不是承诺开箱价值。**

它执行的是 [`chatobuild-law`](https://github.com/wenjieflash/chatobuild-law) 规定的法条；
规则不在本仓库（立法归立法、执法归执法）。公开它，是为了让"我们是否遵守了规矩"可被外部检查。

**它不适合**：

- 普通的 Node / 前端项目。实测：把本块的门指向一个常规项目，结果是 `开源就绪 2/16`，
  但 **14 项失败里有 12 项只是因为缺少本体系特有的清单字段**（`PROJECT.yaml` 的
  `provides` / `capabilities` / `environment` / `depsPolicy` 等），
  并不能说明那个项目本身有问题。
- 想找现成"代码质量门"的人。

**如果你只想拿走一样东西**：读
[`chatobuild-law/docs/FAILURE-MODES.md`](https://github.com/wenjieflash/chatobuild-law/blob/main/docs/FAILURE-MODES.md)。
那是真实失败模式目录，不依赖本仓库。

## 快速开始

```bash
npm run check      # 自举判定：本块不得为自己定义例外（BOOT-1）
```

零外部依赖，Node ≥ 22。

## 三条律

| 律 | 回答什么 |
|---|---|
| `release.open-source`（OS1–OS8） | 一个块**够不够格**交出去 |
| `release.channels`（CH0–CH5） | 交到**哪里**、怎么证明交对了 |
| `release.bootstrap`（BOOT-1..3） | 规范是否在**为自己开例外** |

## 环境与兼容

- 已验证：macOS 26 · Node 25.9.0
- 未验证：Linux / Windows / Node < 22 / 任何非本机 shell 环境
- 版本 0.x：**未承诺兼容**

## 许可

MIT，见 [LICENSE](LICENSE)。

## 卸载

```bash
rm -rf node_modules dist
```
