# Changelog

> 版本 0.x：**未承诺兼容（no compatibility guarantee）**。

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
