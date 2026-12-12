# 用户文档目录（信息架构）

基线日期：2026-12-10（[ADR 0009](../decisions/0009-lean-ia-and-progressive-docs.md)）。英文主稿（`en`）、简体中文（`zh-CN`）与俄文（`ru`）共用相同的多段 `slug`，路径格式为 `/{locale}/docs/{slug}`（介绍页规范地址为 `/{locale}/docs`）。

本仓共维护 **12 个发布的文档单元**（36 份 MDX），分为 5 个一级分组。56 个用户可见的 API 接口参考页不在本仓保存，由主站直接读取 `cscheap-api` 的三语 OpenAPI 描述渲染，并自动挂载在「API 参考」分组下。

## 导航分组与阅读路径

参照 Firecrawl、Tavily 等现代工具站的信息架构，导航按用户从浅入深的使用顺序排列：

| 顺序 | 分组名称（zh-CN / en / ru） | 图标 | 核心目标 |
| --- | --- | --- | --- |
| 1 | 开始使用 / Get started / Начало работы | `circle-play` | 了解 cs.cheap 能做什么，5 分钟内体验网页工具或发出第一个 API 请求 |
| 2 | 页面工具 / Page features / Функции страниц | `compass` | 掌握价格查询、数据指标、挂刀比例三大核心网页工具与数据读法 |
| 3 | 自定义设置 / Customization / Персонализация | `sliders-horizontal` | 在 Standard / Pro 档位下自定义市场费率计算链与价格来源顺序 |
| 4 | 账号与计费 / Account and billing / Аккаунт и оплата | `wallet` | 管理登录方式、API 密钥、四档订阅、页面额度、点数与账单 |
| 5 | API 参考 / API reference / Справочник API | `code-xml` | 了解 API 协议约定、批量与导出模式、限速与错误码，并查阅各接口参考 |

## 12 个核心单元清单

| 单元 `id` | 路径 `slug` | 类型 `kind` | 内容范围（合并自旧单元） | 事实来源 |
| --- | --- | --- | --- | --- |
| `get-started.introduction` | `get-started/introduction` | `explanation` | 产品定位、三大网页工具概览、自定义与 API 入口 | frontend, api |
| `get-started.quickstart` | `get-started/quickstart` | `tutorial` | 免登录体验工具、完善账号与验证邮箱、认识免费/付费模式、发送第一个 API 请求（合并旧 `first-request`、`read-price-data`） | frontend, api |
| `tools.price-lookup` | `tools/price-lookup` | `how-to` | 价格查询页面操作、实时与免费模式、报价方向（`ask`/`bid`/`mid`）、三档费后金额（`buy`/`sale`/`payout`）、CSCP 估值、新鲜度（`fresh_at`）与下架状态（合并旧 `concepts/items`、`prices`、`freshness`、`valuation`、`cost-calculation`、`normalization`、`support/missing-or-stale-data`） | frontend, api, spider, refinery |
| `tools.indicators` | `tools/indicators` | `how-to` | 数据指标页面、多空判定条、每日 AI 市场分析、涨跌颜色偏好、实时与延迟数据源 | frontend, api |
| `tools.balance-ratios` | `tools/balance-ratios` | `how-to` | 挂刀比例计算口径（买入成本 ÷ Steam 到手余额）、筛选条件（市场、日成交、成本区间、报价时效）、实时与免费延迟模式 | frontend, api |
| `customization.market-fees` | `customization/market-fees` | `how-to` | 市场费率矩阵（$100 试算）、计算链与算子、创建与适用个人费率链、Standard / Pro 档位要求与降档暂停规则、通过 API 管理费率（合并旧 `dashboard/market-fees`、`guides/customize-fees`、`concepts/marketplace-fees`、`concepts/currencies`） | frontend, api, refinery |
| `customization.price-sources` | `customization/price-sources` | `how-to` | 市场与来源代码的区别、官方默认顺位、拖拽调整个人来源顺序与排除来源、在价格查询和挂刀比例中的生效规则（合并旧 `concepts/markets-and-sources` 与新价格来源功能） | frontend, api, spider |
| `account.manage-account` | `account/manage-account` | `how-to` | 登录与关联账号（Steam / GitHub / 邮箱）、真实邮箱验证门槛、API 密钥查看与重置、本位币与语言、Telegram 通知、每日签到（首笔消费永久解锁）与客服工单（合并旧 `dashboard/account`、`api-keys`、`settings`、`support/authentication`、`contact`、`service-status`） | frontend, api |
| `account.plans-and-billing` | `account/plans-and-billing` | `reference` | 四档订阅（Free / Hobby / Standard / Pro）与周期（31 / 93 / 366 天）、页面功能每账期额度、API 点数与钱包余额、付款方式（银行卡 / 支付宝 / 数字货币）、同档续期、补差价升级与激活码折算（合并旧 `billing/plans`、`credits`、`balance-and-usage`、`dashboard/billing`、`support/billing`） | frontend, api |
| `api.overview` | `api/overview` | `reference` | 基础地址 `https://api.cs.cheap`、Bearer API 密钥认证、JSON 响应信封（`data`/`error`/`meta`）、十进制金额字符串约定、核心接口速查表（合并旧 `api/overview`、`authentication`、`responses`、`versioning`） | api |
| `api.prices-and-data` | `api/prices-and-data` | `how-to` | 单件查询（`GET /prices`）、批量与分页查询（`POST /prices/batch`）、全量快照导出（`GET /prices/export` 与 `ETag`）、挂刀比例接口（`GET /balance-ratios`）、个人费率与个人来源开关（`fee=personal`、`source_order=personal`）及轮询建议（合并旧 `guides/query-prices`、`batch-prices`、`export-prices`、`polling-and-retries`） | api |
| `api.limits-and-errors` | `api/limits-and-errors` | `reference` | 各接口点数费用与订阅包含关系（Standard 含单件/批量，Pro 含全部）、按档位速率限制（Pro 全额，其余 1/4）与响应头、常见 HTTP 状态码与 `error.code` 处理表（合并旧 `api/rate-limits`、`api/errors`、`billing/request-costs`） | api |

## 旧页面移除与 308 重定向对照

原 38 个单元中，保留并重写 `get-started/introduction` 与 `api/overview` 2 个路径；新增 10 个单元；其余 36 个旧单元已从 `content/` 与 `notes/unit-sources.json` 移除（历史留存于 Git 记录），并在 `redirects.json` 中登记三语 308 永久重定向：

| 旧路径（`/{locale}/docs/...`） | 重定向目标（`/{locale}/docs/...`） |
| --- | --- |
| `get-started/first-request`、`get-started/read-price-data` | `get-started/quickstart` |
| `guides/query-prices`、`guides/batch-prices`、`guides/export-prices`、`guides/polling-and-retries` | `api/prices-and-data` |
| `guides/customize-fees`、`dashboard/market-fees`、`concepts/marketplace-fees`、`concepts/currencies` | `customization/market-fees` |
| `concepts/markets-and-sources` | `customization/price-sources` |
| `concepts/items`、`concepts/prices`、`concepts/freshness`、`concepts/valuation`、`concepts/normalization`、`concepts/cost-calculation`、`concepts/glossary`、`support/missing-or-stale-data` | `tools/price-lookup` |
| `dashboard/account`、`dashboard/api-keys`、`dashboard/settings`、`support/authentication`、`support/contact`、`support/service-status` | `account/manage-account` |
| `dashboard/billing`、`billing/credits`、`billing/plans`、`billing/balance-and-usage`、`support/billing` | `account/plans-and-billing` |
| `api/authentication`、`api/responses`、`api/versioning` | `api/overview` |
| `api/errors`、`api/rate-limits`、`billing/request-costs` | `api/limits-and-errors` |
