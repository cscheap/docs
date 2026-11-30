# cs.cheap docs

cs.cheap 对外文档（`/{locale}/docs/...`）的权威内容仓，私有仓，单分支 `master`。正文按**内容单元**存放：
`content/<栏目>/<页>/` 下一个 `item.json`（元数据与流程状态）加 `en.mdx`、`zh-CN.mdx`、`ru.mdx`；英文为主稿，中文与俄文为译文。

校验、编译与发布到 Cloudflare D1 / R2 由公开的管线仓 [cscheap-cloudflare-pipeline](https://github.com/senjianlu/cscheap-cloudflare-pipeline)
完成（钉 **v0.2.0**），页面由主站渲染。接口参考页不在本仓，由主站直接读 cscheap-api 的接口描述渲染。
AI 代理的工作约束见 [AGENTS.md](AGENTS.md)。

内容流程：**Git 单元 → 推送 `master` → CI（文风检查、`validate --strict`、逐频道构建）→ D1 库 `cscheap-docs` + R2 桶 `cscheap-docs` → 主站按频道读取**。
单元的 `stage` 决定它进哪个频道：`reviewed` 进 `preview`，`published` 进 `preview` 与 `production`。

## 目录

```
site.json                      管线配置（source docs；语言、频道、参与者；docs.page → /{locale}/docs/{slug}）
content/<栏目>/<页>/           docs.page 单元：item.json、en.mdx、zh-CN.mdx、ru.mdx
navigation.json                侧栏分组（三语标题）与页面顺序
redirects.json                 重定向（介绍页的三条 308）
notes/unit-sources.json        每个单元依赖的内部项目（管线不读取，不发布）
notes/api-reference-map.json   旧接口参考页网址 → operationId（管线不读取，不发布）
baselines/                     四个业务项目的固定提交记录
templates/docs.page/           新建单元的脚手架（不发布）
scripts/style.mjs              文风检查（写作规范里可机器判断的部分）
scripts/sync-digest.mjs        核对完译文后更新 sourceDigest
scripts/migrate-to-pipeline.mjs  一次性迁移脚本（已执行，留作复核）
tests/                         文风检查的测试
docs/                          维护设计：架构、写作规范、决策记录、研究资料
.github/workflows/             publish.yml（推送 master 时发布）、validate.yml（PR 上只校验）
```

## 配置要点（`site.json`）

| 项 | 取值 |
|---|---|
| `source` | `docs` |
| 语言 | `en`（默认，主稿）、`zh-CN`、`ru` |
| 频道 | `preview` 收 `reviewed` 与 `published`；`production` 只收 `published` |
| 参与者 | `author`、`editor`、`claude`、`codex`、`gemini`、`copilot`、`cursor`（与 cscheap-content 一致） |
| 类型与路径 | 只启用 `docs.page` → `/{locale}/docs/{slug}`，slug 可多段（如 `api/authentication`） |
| `assetHosts` | 空（不允许引用外部资源） |

## 现状（2026-11-30）

**已从旧体系迁入 38 个手写单元**（`scripts/migrate-to-pipeline.mjs`，源提交 `7040c14`，[ADR 0008](docs/decisions/0008-cloudflare-pipeline-migration.md)）：

- 全部 `stage: published`，114 份正文（38 × 3 语言），76 份译文都不过期。`id` 沿用旧 `docId`，`slug` 与网址不变。
- 站内链接 315 条改成 `ref:docs.page:<id>`；指向接口参考页的 111 条改成 `ref:api.operation:<operationId>`（22 个接口，全部映射成功）。
- 56 个 API 参考单元、`openapi/`、旧契约、旧编译与发布脚本、旧 CI 已删除。
- 导航 7 组：「API 参考」去掉参考页后剩 6 页，「进阶：自定义费率」剩 2 页，其余不变。
- 重定向 3 条：`/{locale}/docs/get-started/introduction` 308 → `/{locale}/docs`（介绍页的根地址由主站特殊处理）。
- 每页依赖的内部项目记在 `notes/unit-sources.json`，不发布。

**本地验证**（管线 v0.2.0）：`validate --strict` 0 错误 0 警告；两个频道都能构建，各 38 个条目、114 个正文对象（约 1.2 MB）、
420 条引用边、3 行导航、3 条重定向、0 个资源。与迁移前的旧编译产物逐页比较，114 页的标题 id、代码块、正文结构与站内链接一致。
`production` 版本包曾发布到测试库与测试桶做端到端验证（读回核对通过，测试数据已清理）。

**正式库 `cscheap-docs` 与正式桶 `cscheap-docs` 尚未写入过**，首次发布由 CI 完成；需要仓库 Secrets
`CLOUDFLARE_API_TOKEN`（D1 编辑权限，桶的读写权限）与 `CLOUDFLARE_ACCOUNT_ID`。

**主站尚未切换**：主站 `/docs` 仍读旧 KV 里的最后一版内容。主站读取端改读 D1、并自行渲染接口参考页之前，
本仓推送后的改动不会显示在线上。

## 本地命令

见 [AGENTS.md 第 6 节](AGENTS.md#6-本地运行管线与检查)：在仓根检出管线 v0.2.0 到 `.pipeline/` 并构建，`npm ci`，然后 `npm run check`。

| 命令 | 作用 |
|---|---|
| `npm run style:check` | 文风检查 |
| `npm test` | 文风检查的测试 |
| `npm run validate` | `.pipeline/dist/cli.js validate . --strict` |
| `npm run check` | 以上三项 |

## 阅读入口

| 文档 | 用途 |
| --- | --- |
| [AGENTS.md](AGENTS.md) | 单元、链接、摘要的写法与硬约束 |
| [架构总览](docs/architecture/README.md) | 边界与内容链路 |
| [仓库目录](docs/architecture/repository-layout.md) | 各目录放什么、哪些发布 |
| [编辑流程](docs/architecture/editing.md) | stage 流转、workflow 日志、代理写入 |
| [用户文档目录](docs/architecture/information-architecture.md) | 栏目和页面归属 |
| [写作规范](docs/architecture/writing-guide.md) | 页面类型、结构、标点、术语、示例与翻译 |
| [贡献指南](CONTRIBUTING.md) | 事实来源与编写规范 |
| [迁到公共内容管线](docs/decisions/0008-cloudflare-pipeline-migration.md) | 为什么迁、迁了什么、能力变化 |

对外导航按“开始使用 → 常用操作 → 账号与费用 → 问题排查 → API 参考 → 进阶：自定义费率 → 附录：概念与原理”组织。
目录路径保持不变，`concepts/` 对应附录；项目名称只用于维护责任与来源追踪。
