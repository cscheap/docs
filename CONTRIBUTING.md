# 文档维护规范

全部正文由 AI 代理在本仓维护。四个业务项目（`cscheap-frontend`、`cscheap-api`、`steammarket-spider`、`steammarket-refinery`）提供领域事实依据。单元、链接与摘要的具体写法见 [AGENTS.md](AGENTS.md)，写作与文风约束见 [对外文档写作规范](docs/architecture/writing-guide.md)。

## 编写与复核流程

1. 读取页面涉及的业务项目（`notes/unit-sources.json`），核对代码与架构文档，更新 `baselines/` 中的固定 Git SHA。
2. 在 `content/<栏目>/<页>/` 建立或修改单元：`item.json` 声明 `id`、`slug`、`data.kind`；英文主稿写在 `en.mdx`。
3. 严格控制篇幅：单页正文 **不超过 60 行**，二级标题 **不超过 4 个**。遵循「网页工具优先 → 自定义设置 → 账号与计费 → API 接入」的渐进式结构，概念与常见异常直接用表格就地说明，不拆独立的排错页或概念百科页。
4. 完成简体中文（`zh-CN.mdx`）与俄文（`ru.mdx`）译文，并运行 `node scripts/sync-digest.mjs content/<栏目>/<页>` 写入 `en.mdx` 的 `sourceDigest`（64 位小写十六进制，不带前缀）。
5. 按需更新 `navigation.json`、`redirects.json` 与 `notes/unit-sources.json`；每次状态推进在 `item.json.workflow` 追加一条记录并更新顶层 `stage`。
6. 运行 `npm run style:check` 与 `npm test`（安装了 `.pipeline` 时运行 `npm run check`）。

## 事实责任

| 领域 | 查阅的业务仓库 |
| --- | --- |
| 页面工具（价格查询、数据指标、挂刀比例）、账号、四档订阅、页面额度、账单与工单 | `cscheap-frontend` |
| API 协议、认证、限速、点数计费、费率工作台与计算链接口、价格来源接口、OpenAPI 文案 | `cscheap-api` |
| 饰品名称、报价方向、新鲜度（`fresh_at`）、下架语义、CSCP 估值 | `steammarket-spider` |
| 名称规范化、三档费后金额（`buy_amount` / `sale_amount` / `payout_amount`）合并规则 | `steammarket-refinery` |

## 关键写作红线

- **定位口径**：先说页面功能，再说 API；不把整个产品称作「比价 API」；严禁出现「爬虫 / 爬取 / 抓取（crawler / scraper / spider / парсер）」及绝对化宣传词。
- **单一出处**：接口的参数和响应字段只在 OpenAPI 参考页出现，手写正文用 `ref:api.operation:<operationId>` 链接过去，绝不复述。
- **标点机检**：无感叹号、无省略号、无分号、无箭头符号；英文无破折号与弯引号；中文全角标点、盘古之白、弯引号“”、无破折号；俄文用 «» 引号且严格区分 `тариф`（档位/套餐）与 `комиссия`（费率）。
