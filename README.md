# cs.cheap docs

cs.cheap 对外文档（`/{locale}/docs/...`）的权威内容仓，私有仓，单分支 `master`。正文按**内容单元**存放：
`content/<栏目>/<页>/` 下一个 `item.json`（元数据与流程状态）加 `en.mdx`、`zh-CN.mdx`、`ru.mdx`；英文为主稿，中文与俄文为译文。

校验、编译与发布到 Cloudflare D1 / R2 由公开的管线仓 [cscheap-cloudflare-pipeline](https://github.com/senjianlu/cscheap-cloudflare-pipeline)
完成（钉 **v0.2.0**），页面由主站渲染。接口参考页不在本仓，由主站直接读 `cscheap-api` 的接口描述渲染。
AI 代理的工作约束见 [AGENTS.md](AGENTS.md)。

内容流程：**Git 单元 → 推送 `master` → CI（文风检查、`validate --strict`、逐频道构建）→ D1 库 `cscheap-docs` + R2 桶 `cscheap-docs` → 主站按频道读取**。
单元的 `stage` 决定它进哪个频道：`reviewed` 进 `preview`，`published` 进 `preview` 与 `production`，`retired` 不进任何频道（旧路径通过 `redirects.json` 308 跳转）。

## 目录

```text
site.json                      管线配置（source docs；语言、频道、参与者；docs.page → /{locale}/docs/{slug}）
content/<栏目>/<页>/           docs.page 单元：item.json、en.mdx、zh-CN.mdx、ru.mdx
navigation.json                侧栏 5 个分组（三语标题）与 12 个核心页面顺序
redirects.json                 重定向（介绍页 3 条 + 退役旧单元 108 条三语 308）
notes/unit-sources.json        每个已发布单元依赖的内部项目（管线不读取，不发布）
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

## 现状（2026-12-10，[ADR 0009](docs/decisions/0009-lean-ia-and-progressive-docs.md)）

对外文档已按「内容缩减、循序渐进、容易理解」原则重构为 **5 组 12 个已发布单元**（36 份三语正文）：

1. **开始使用（Get started）**：`get-started/introduction`、`get-started/quickstart`
2. **页面工具（Page features）**：`tools/price-lookup`、`tools/indicators`、`tools/balance-ratios`
3. **自定义设置（Customization）**：`customization/market-fees`、`customization/price-sources`
4. **账号与计费（Account and billing）**：`account/manage-account`、`account/plans-and-billing`
5. **API 参考（API reference）**：`api/overview`、`api/prices-and-data`、`api/limits-and-errors`（后接主站自动挂载的「全部接口」与 OpenAPI 接口子分组）

原先碎片化的 36 个旧单元已从 `content/` 移除（历史留存于 Git 提交记录），并在 `redirects.json` 中配置了完整的三语 308 重定向（共 111 条规则，含 3 条介绍页规范地址重定向）。

## 本地命令

见 [AGENTS.md 第 6 节](AGENTS.md#6-本地运行管线与检查)。

| 命令 | 作用 |
| --- | --- |
| `npm run style:check` | 文风检查 |
| `npm test` | 文风检查的测试 |
| `npm run validate` | `.pipeline/dist/cli.js validate . --strict` |
| `npm run check` | 以上三项 |

## 阅读入口

| 文档 | 用途 |
| --- | --- |
| [AGENTS.md](AGENTS.md) | 单元、链接、摘要的写法与硬约束 |
| [写作规范](docs/architecture/writing-guide.md) | 篇幅上限、定位口径、标点、术语、示例与 OpenAPI 规范 |
| [用户文档目录](docs/architecture/information-architecture.md) | 5 组 12 页结构与旧路径重定向映射 |
| [架构总览](docs/architecture/README.md) | 边界与内容链路 |
| [仓库目录](docs/architecture/repository-layout.md) | 各目录放什么、哪些发布 |
| [编辑流程](docs/architecture/editing.md) | stage 流转、workflow 日志、代理写入 |
| [贡献指南](CONTRIBUTING.md) | 事实来源与编写规范 |
| [ADR 0009](docs/decisions/0009-lean-ia-and-progressive-docs.md) | 为什么从 38 页精简至 12 页及设计约束 |
