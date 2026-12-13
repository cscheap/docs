# 文档维护规范

全部正文由 AI 代理在本仓维护。四个业务项目（`cscheap-frontend`、`cscheap-api`、`steammarket-spider`、`steammarket-refinery`）提供领域事实依据。单元、链接与摘要的具体写法见 [AGENTS.md](AGENTS.md)，写作与文风约束见 [对外文档写作规范](docs/architecture/writing-guide.md)。

## 编写与复核流程

1. 读取页面涉及的业务项目（`notes/unit-sources.json`），核对代码与架构文档，更新 `baselines/` 中的固定 Git SHA。
2. 在 `content/<栏目>/<页>/` 建立或修改单元：`item.json` 声明 `id`、`slug`、`data.kind`；英文主稿写在 `en.mdx`。
3. 每页解决一个主要任务。先给入口或前提，再写操作、成功标志和常见异常。网页比价与 API 验证密钥分开入门。按写作规范控制篇幅，无需凑足行数。
4. 完成简体中文（`zh-CN.mdx`）与俄文（`ru.mdx`）译文，并运行 `node scripts/sync-digest.mjs content/<栏目>/<页>` 写入 `en.mdx` 的 `sourceDigest`（64 位小写十六进制，不带前缀）。
5. 按需更新 `navigation.json`、`redirects.json` 与 `notes/unit-sources.json`；每次状态推进在 `item.json.workflow` 追加一条记录并更新顶层 `stage`。
6. 提交前运行 `npm run check`。改动接口引用或导航时，按[编辑流程](docs/architecture/editing.md)执行跨仓检查。

## 事实责任

| 领域 | 查阅的业务仓库 |
| --- | --- |
| 页面工具（价格查询、数据指标、挂刀比例）、账号、四档订阅、页面额度、账单与工单 | `cscheap-frontend` |
| API 协议、认证、限速、点数计费、费率工作台与计算链接口、价格来源接口、OpenAPI 文案 | `cscheap-api` |
| 饰品名称、报价方向、新鲜度（`fresh_at`）、下架语义、CSCP 估值 | `steammarket-spider` |
| 名称规范化、三档费后金额（`buy_amount` / `sale_amount` / `payout_amount`）合并规则 | `steammarket-refinery` |

## 关键写作红线

- **定位口径**：先说页面功能，再说 API；不把整个产品称作「比价 API」；严禁出现「爬虫 / 爬取 / 抓取（crawler / scraper / spider / парсер）」及绝对化宣传词。
- **单一出处**：手写正文只解释操作必需的参数与结果。完整字段表由 OpenAPI 生成，通过 `ref:api.operation:<operationId>` 引用。
- **标点机检**：无感叹号、无省略号、无分号、无箭头符号；英文无破折号与弯引号；中文全角标点、盘古之白、弯引号“”、无破折号；俄文用 «» 引号且严格区分 `тариф`（档位/套餐）与 `комиссия`（费率）。
