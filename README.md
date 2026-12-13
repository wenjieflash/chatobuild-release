# chatobuild-release

「成熟一个、开源一个」的可执行规范：**什么够格开源（OS）、交到哪里怎么交（CH）、规范不得为自己开例外（BOOT）**。

它是 vibe coding 宪法下的第一份法条集，也是**宪法链上第一个开源项目**——因为它必须先于宪法，
否则宪法没有判据可依。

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
