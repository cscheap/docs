# 文档架构

由 AI 代理读取四个项目的固定代码版本并维护 docs 正文。英文为主，中文和俄文为翻译。Git 保存权威正文（内容单元）；校验、编译与发布交给公共内容管线 [cscheap-cloudflare-pipeline](https://github.com/senjianlu/cscheap-cloudflare-pipeline)（钉 v0.2.0），产物写入 Cloudflare D1 与 R2，主站按频道读取并渲染。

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
| 业务项目 | 已核对的代码事实，不执行跨仓文档自动合并 |
| docs（本仓） | 单元、导航、重定向、翻译、基线、文风检查 |
| 管线 | 契约、校验、编译（标题 id、代码高亮、目录与检索文本）、发布与回滚 |
| D1 / R2 `cscheap-docs` | 不可变版本与每频道一个指针；`source` 为 `docs` |
| 主站 | 按环境选频道；路由、正文、导航、检索、SEO；介绍页根地址；接口参考页 |

保留 `/{locale}/docs/...`，介绍页规范地址为 `/{locale}/docs`（主站特殊处理，`redirects.json` 把 `/{locale}/docs/get-started/introduction` 308 到它）。法律页、博客、白皮书和产品 changelog 继续使用现有内容来源；wiki 与 blog 在 cscheap-content 仓，用同一条管线发布到它们自己的库与桶。

正文树（受限 hast、编译期代码高亮、structuredData）的形状见管线 `contract.md` §3。站内链接写 `ref:docs.page:<id>`，编译成该语言的站内路径；接口参考写 `ref:api.operation:<operationId>`，原样保留给主站解析。

普通文字、导航、译文变更无需重新构建主站。新增组件、改变属性契约需要先部署主站。

**现状（2026-11-30）**：主站 `/docs` 仍读旧 KV 里的最后一版内容，读取端改读 D1 是独立任务；在那之前本仓的发布不会显示在线上。

- [首版范围](v1-scope.md)
- [仓库目录](repository-layout.md)
- [写作规范](writing-guide.md)
- [用户目录](information-architecture.md)
- [编辑流程](editing.md)
- [迁到公共内容管线的决策](../decisions/0008-cloudflare-pipeline-migration.md)
- 契约、校验、编译与发布：管线仓的 `docs/architecture/`（`usage.md`、`contract.md`、`pipeline.md`、`publishing.md`）

38 个手写单元、114 页正文于 2026-11-30 从旧的内容契约 v3 迁入（源提交 `7040c14`，全部 `stage: published`）；56 个接口参考单元没有迁入，改由主站渲染。历史验证报告保留原时间点事实。
