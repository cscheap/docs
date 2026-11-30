# 接口参考由 OpenAPI 直接渲染，书写规范进入检查

> **部分已被取代**：第 1–4 条与「影响」中关于 `openapi/`、`npm run api:generate` 的部分由 [ADR 0008](0008-cloudflare-pipeline-migration.md) 取代（2026-11-30）：接口参考页移出本仓，由主站直接读接口描述渲染。第 5、6 条（书写规范强制、cscheap-api 的接口文字按本仓规范书写）继续有效。

状态：2026-11-16 用户确认方向并实施。修改 [ADR 0006](0006-content-contract-v3.md) 中“生成器拥有三个 `.mdx` 全文”的部分，其余继续有效。

## 背景

接口参考原先由 `npm run api:generate` 把 cscheap-api 的 OpenAPI 投影写成 `content/api/reference/` 下的 MDX，55 个接口乘以三种语言共 165 份正文。这些文件是 `openapi/` 的逐字派生物，却要随每次基线更新一起提交和审阅。页面内容是原样贴出的 JSON schema，读者难以查参数。

手写正文同时存在书写不一致：114 份文件中有 86 份的 description 照抄正文句子，标点和中英文混排没有统一规则，规范只靠人工遵守。

## 决定

1. **接口正文只有一个来源。** `generated: true` 的单元只保留 `item.json`。编译器在构建时调用 `scripts/api-render.mjs`，从 `openapi/<locale>.json` 和 `openapi/<locale>.billing.json` 渲染三种语言的页面。仓库中不再提交接口正文。
2. **渲染在本仓编译阶段完成，不在前端。** 产物仍是同一种页面对象，进入同一份频道 manifest。导航、搜索、语言切换和版本记录不变，前端无需部署。
3. **页面结构固定。** 接口说明、用量表、参数表、请求体字段表、响应表、模型字段表。枚举和默认值从 schema 读取，不靠文字重复。模型部分在各接口间大量重复，不进入搜索索引。
4. **`item.json` 仍是登记和流程状态的载体。** `stage`、`deprecated`、`workflow` 的规则不变。生成单元目录下出现 `.mdx` 会使构建失败。
5. **书写规范是强制的。** [写作规范](../architecture/writing-guide.md)约束手写正文和 OpenAPI 文字。可机器判断的规则由 `scripts/style.mjs` 检查。
6. **cscheap-api 的 OpenAPI 文字按本仓规范书写。** 那一侧的文档结构可以为适配本仓规范而调整，修改走该仓自己的 rawf 流程。

## 没有选择的做法

- **链接到 api 侧的 Swagger 或 Redoc 页面**：导航、搜索和语言切换会断开，等同于另建一个对外文档站。
- **由前端运行时渲染 OpenAPI**：需要新增前端组件并部署，前端还要读取和校验近 500 KB 的 schema。编译期渲染得到相同的单一来源，没有这些成本。

## 影响

- `openapi/` 仍按 `baselines/api.json` 的固定提交导出，保证构建可重复。它是导出物，不是手写正文。
- 接口文字的修改入口是 cscheap-api 的代码。更新后重新导出、更新基线，再运行 `npm run api:generate`。
- 接口页的 URL、docId 和 stage 全部保留，没有新增重定向。
