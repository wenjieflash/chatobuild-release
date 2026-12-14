<!-- GENERATED FILE — 改内容请改规范或门，然后运行 node scripts/make-self-assay.mjs -->
# 自我判定（固定点）

> 版本 `0.6.4` · 法规身份 `law 0.3.0 · rules 52dadbe896b3 (0 条) · judge v0.5.1 (17 个执行器)`

## 这份文件是什么

本块用自己的规范判定自己，并把结论固定下来——这就是固定点。
但它**不是批准**：按 OS0 与 BOOT-2，发布批准只能由外部按本规范给出。
本文件的作用是给外部复核者一份可对照的凭据：他跑同一条命令，应当得到同一结论。

## 判定结果

| 步 | 内容 | 结果 | 计数 |
|---|---|---|---|
| `BOOT` | 自举条款 | PASS | PASS 1 |
| `OSS` | 开源就绪 | PASS | PASS 16 |
| `CH` | 发布渠道 | PASS | PASS 6 |
| `FIXTURE` | 门自身的测试 | PASS | PASS 32 |
| `GATE` | 门锁与篡改 | PASS | PASS 3 |
| `AUTH` | 主体与授权 | PASS | PASS 4 |
| `COMPAT` | 契约级兼容（V5） | PASS | PASS 1 |
| `COVERAGE` | 判据覆盖（JD8） | PASS | PASS 4 |
| `SINGLESRC` | 单一来源 | PASS | PASS 0 · SKIP 1 |
| `VERSION` | 版本递增（V1） | PASS | PASS 2 · SKIP 2 |
| `LIMITS` | 边界声明（M4） | PASS | PASS 4 |
| `SELFTEST` | 版本门自测（临时仓库回归） | PASS | PASS 8 |

**VERDICT: PASS**

## 外部复核者怎么用

```bash
git clone https://github.com/wenjieflash/chatobuild-release.git && cd chatobuild-release
npm run audit        # 应得到与本文件相同的 VERDICT
npm run selfcheck -- --check   # 校验本文件未过期
```

若你的结论与本文件不同，以**你的结论**为准——那说明本块或本规范有问题，需要修。
