<!-- GENERATED FILE — 改内容请改规范或门，然后运行 node scripts/make-self-assay.mjs -->
# 自我判定（固定点）

> 版本 `0.3.2` · 法规身份 `law 0.1.0 · rules fef7f38b7b05 (30 条) · gates dba071019d8d (14 个执行器)`

## 这份文件是什么

本块用自己的规范判定自己，并把结论固定下来——这就是固定点。
但它**不是批准**：按 OS0 与 BOOT-2，发布批准只能由外部按本规范给出。
本文件的作用是给外部复核者一份可对照的凭据：他跑同一条命令，应当得到同一结论。

## 判定结果

| 步 | 内容 | 结果 | 计数 |
|---|---|---|---|
| `BOOT` | 自举条款 | PASS | PASS 1 |
| `GRID` | 合规网格 | PASS | PASS 1 |
| `OSS` | 开源就绪 | PASS | PASS 15 |
| `CH` | 发布渠道 | PASS | PASS 6 |
| `FIXTURE` | 门自身的测试 | PASS | PASS 12 |
| `GATE` | 门锁与篡改 | PASS | PASS 2 · SKIP 1 |
| `STAGE` | 阶段视图同步 | PASS | PASS 0 |

**VERDICT: PASS**

## 外部复核者怎么用

```bash
git clone https://github.com/wenjieflash/chatobuild-release.git && cd chatobuild-release
npm run audit        # 应得到与本文件相同的 VERDICT
npm run selfcheck -- --check   # 校验本文件未过期
```

若你的结论与本文件不同，以**你的结论**为准——那说明本块或本规范有问题，需要修。
