# 文档架构

由 AI 代理读取四个业务项目的代码版本并维护 docs 正文。英文为主稿，简体中文和俄文为译文。Git 保存权威正文（内容单元）；校验、编译与发布交给公共内容管线 [cscheap-cloudflare-pipeline](https://github.com/senjianlu/cscheap-cloudflare-pipeline)（钉 v0.2.0），产物写入 Cloudflare D1 与 R2，主站按频道读取并渲染。

```mermaid
flowchart LR
    A[四项目固定 SHA] --> B[代理编辑 content/ 单元\nitem.json + en/zh-CN/ru.mdx]
    B --> C[push master → CI\n文风检查 → validate --strict]
    C --> D[管线逐频道构建\npreview / production]
    D --> E[D1 cscheap-docs\n条目、译文、导航、重定向、页对象、引用边]
    D --> F[R2 cscheap-docs\n资源与版本清单]
    E --> G[主站 /docs：频道指针 → 版本 → 单页]
    F --> G
    H[cscheap-api 接口描述] --> I[主站渲染接口参考页]
    G -. ref:api.operation .-> I
```

| 层 | 职责 |
| --- | --- |
| 业务项目 | 已核对的代码事实（`cscheap-frontend`、`cscheap-api`、`steammarket-spider`、`steammarket-refinery`） |
| docs（本仓） | 12 个已发布手写单元、导航、重定向、翻译、基线、文风检查 |
| 管线 | 契约、校验、编译（标题 id、代码高亮、目录与检索文本）、发布与回滚 |
| D1 / R2 `cscheap-docs` | 不可变版本与每频道一个指针；`source` 为 `docs` |
| 主站 | 按环境选频道；路由、正文、导航、检索、SEO；介绍页根地址；直接渲染 OpenAPI 接口参考页 |

保留 `/{locale}/docs/...`，介绍页规范地址为 `/{locale}/docs`（主站特殊处理，`redirects.json` 把 `/{locale}/docs/get-started/introduction` 308 到它）。

正文树（受限 hast、编译期代码高亮、structuredData）的形状见管线 `contract.md` §3。站内链接写 `ref:docs.page:<id>`，编译成该语言的站内路径；接口参考写 `ref:api.operation:<operationId>`，原样保留给主站解析。

## 导航与范围演进

- **2026-11-30（[ADR 0008](../decisions/0008-cloudflare-pipeline-migration.md)）**：迁入公共内容管线 v0.2.0，移除 56 个生成的接口参考单元，改由主站运行时拉取 `cscheap-api` 的 OpenAPI 渲染（cscheap-frontend ADR 0088～0091）。
- **2026-12-10（[ADR 0009](../decisions/0009-lean-ia-and-progressive-docs.md)）**：对标 Firecrawl / Tavily 等现代工具站，将 7 组 38 个碎片化手写单元精简重组为 **5 组 12 个核心单元**（开始使用 → 页面工具 → 自定义设置 → 账号与计费 → API 参考），全面对齐 SaaS 工具优先定位与四档订阅制；旧的 36 个单元已从 `content/` 移除并配置三语 308 重定向。

- **2026-12-13（[ADR 0010](../decisions/0010-first-results.md)）** 网页从免登录比价开始，API 从免费验证密钥开始。用实际文档包核对前端导航、渲染和接口地址。

## 核心设计文档

- [用户文档目录（信息架构）](information-architecture.md)
- [对外文档写作规范](writing-guide.md)
- [仓库目录](repository-layout.md)
- [编辑流程](editing.md)
- [首版范围](v1-scope.md)
- [ADR 0008：迁到公共内容管线](../decisions/0008-cloudflare-pipeline-migration.md)
- [ADR 0009：重构对外文档信息架构（38 页精简至 12 页）](../decisions/0009-lean-ia-and-progressive-docs.md)
