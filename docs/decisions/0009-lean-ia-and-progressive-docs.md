# 0009：重构对外文档信息架构——对齐 SaaS 工具优先定位，38 页精简至 12 页，收敛 API 文档长度

> 2026-12-13 更新。入门顺序、篇幅约束、外部调研结论和部分重定向已由 [0010](0010-first-results.md) 修订。下文记录当时的方案。

状态：2026-12-10 用户裁决并实施。取代 [2026-11-06 文档阅读路径重构](../references/2026-11-06-documentation-redesign.md) 的 7 组 38 页结构；更新 [写作规范](../architecture/writing-guide.md) 与 [用户文档目录](../architecture/information-architecture.md)。[ADR 0008](0008-cloudflare-pipeline-migration.md) 的管线交付模型与 [ADR 0007](0007-openapi-rendered-reference-and-writing-rules.md) 第 5、6 条的机器检查机制继续有效。

## 背景

既有对外文档存在四个严重阻碍阅读的问题：

1. **产品定位脱节**：主站已于 2026-11-27（cscheap-frontend ADR 0085）确立「面向 Steam 饰品交易者的比价与数据工具（SaaS）」定位，讲究「先说页面功能，再说 API」。但 `docs/` 仍把整个产品当作纯 API 服务，首屏直接要求用户配置终端和 `curl`，对价格查询、数据指标、挂刀比例、价格来源等核心网页工具只字未提。
2. **页面极度碎片化与重复**：38 个手写单元拆分过细。例如「点数 / 请求费用 / 套餐 / 余额与用量 / 账单页 / 计费排错」拆成 6 页；「单件查询 / 批量查询 / 导出 / 轮询」拆成 4 页；10 篇「概念附录」和 5 篇「问题排查」把同一套字段（`fresh_at`、`delisted_at`、`buy_amount`、`CSCP`、状态码）反复解释了三四遍。
3. **业务事实严重过期**：文档仍停留在早期的「累计消费 $12 解锁市场费率」「任意订阅免扣点」，未反映现行的 **Free / Hobby / Standard / Pro 四档订阅制**（cscheap-frontend ADR 0082、cscheap-api ADR 0082 / 0087）、**网页端每账期额度与免费/付费模式切换**（ADR 0084 / 0096）、**首次消费永久解锁签到**（ADR 0102）以及**银行卡、支付宝（Creem）与数字货币（NOWPayments）支付**（ADR 0101）。
4. **cscheap-api 的接口说明过长**：`OPERATION_DOCS` 中单个接口（如 `GET /prices`、`GET /balance-ratios`、`POST /prices/batch`）动辄 12～18 条长要点，把已经在参数表和响应模型里写清的字段规则又复述了一遍，阅读负担极重。

## 外部参考标的调研（Firecrawl、Tavily、Resend）

调研同规模、带网页工作台与 API 的现代开发者/工具站点（Firecrawl、Tavily、Resend），提炼出以下共同特征：

- **扁平、高密度的左侧导航**：核心手写文档通常控制在 10～15 页，按「快速开始 → 核心功能 → 平台与计费 → API 接入」展开，不设庞大的「概念百科附录」或独立的「排错专区」。
- **任务与概念合一**：用户在使用某项功能（如价格查询或费率自定义）时，直接在同一页读到核心字段与边界条件，无需在「操作指南」「概念附录」「排错表」三个目录之间来回跳转。
- **单一事实源**：套餐额度、计费单价、错误码、认证与限速全站只写一处；OpenAPI 接口描述只用 1～2 句话概括用途，再列 3～6 条跨参数或关键状态规则，字段细节完全交给参数与 Schema 表。

## 决定

1. **确立「网页工具 → 自定义设置 → 账号与计费 → API 接入」的渐进式路径**：
   - 第 1 组 **开始使用（Get started）**：`get-started/introduction`（产品总览、三大网页工具入口、API 入口）与 `get-started/quickstart`（体验免费工具、登录完善账号、认识付费档位与首个 API 请求）。
   - 第 2 组 **页面工具（Page features）**：`tools/price-lookup`（价格查询、报价方向、三档费后金额、估值与新鲜度）、`tools/indicators`（数据指标与每日分析）、`tools/balance-ratios`（挂刀比例查询与筛选）。
   - 第 3 组 **自定义设置（Customization）**：`customization/market-fees`（市场费率工作台与计算链）、`customization/price-sources`（价格来源优先级与排除）。
   - 第 4 组 **账号与计费（Account and billing）**：`account/manage-account`（登录、邮箱验证、绑定、通知、签到与工单）、`account/plans-and-billing`（四档订阅、页面额度、点数、购买、升级与激活码）。
   - 第 5 组 **API 参考（API reference）**：`api/overview`（基础地址、认证、响应信封与核心接口速览）、`api/prices-and-data`（单件、批量、导出、挂刀比例调用与轮询缓存）、`api/limits-and-errors`（按档限速、点数计费与错误码表），后接主站自动挂载的「全部接口」与 OpenAPI 子分组。
2. **手写文档从 38 页缩减至 12 页**：
   - 新增或重写的 12 个单元设为 `stage: published`。
   - 被合并取代的 36 个旧单元从 `content/` 与 `notes/unit-sources.json` 移除（历史留存于 Git 记录），并在 `redirects.json` 中为每个旧路径配置三语 308 重定向，指向合并后的对应新页，确保外部书签与搜索引擎链接不产生 404。
3. **收紧写作规范与长度上限**：
   - 手写页面正文严格控制在 **60 行以内**（含 frontmatter 约 65 行），二级标题不超过 4 个。
   - 概念就地解释，不再单独拆出 `concepts/*` 和 `support/*` 栏目。
   - 术语全面对齐 `cscheap-frontend/docs/architecture/copywriting.md`（例如中文用「档位 / 套餐」不用「计划」，英文用 `plan` 不用 `tier`，俄文档位用 `тариф`、费率用 `комиссии`，禁用「爬虫 / 抓取」等字眼）。
4. **精简 `cscheap-api` 的三语 OpenAPI 文案**：
   - `API_INTRO` 精简为紧凑的认证、计费、限速、信封、费率引擎与错误码速查。
   - 每个 `OPERATION_DOCS` 条目限制为 **1～2 句概述 + 最多 5 条核心行为要点**，删去与参数/响应字段说明重复的文字，同步更新 `zh_cn.py` 与 `ru.py` 的译文及哈希指纹。
5. **更新四项目基线**：将 `baselines/{api,frontend,spider,refinery}.json` 更新至当前工作区已核对的 commit SHA。

## 影响

- 对外手写文档从 38 页（114 份 MDX）精简为 12 页（36 份 MDX），总字数缩减约 65%，导航一眼可见全貌。
- 旧的 36 个对外路径全部通过 `redirects.json`（108 条三语 308 规则 + 3 条介绍页规则 = 111 条）平滑跳转到新页面。
- `cscheap-api` 的 `/openapi.json`、`/openapi/zh-CN.json`、`/openapi/ru.json` 接口说明大幅缩短，主站渲染的接口参考页更加清爽易读。
  实际执行记录见 cscheap-api ADR 0092：44 个公开 operation 的三语说明重写为「一两句 + 3 到 5 条」，英文说明由 63,472 字符降到约 47,000；
  隐藏的机器面（`/sync/*` 与三个 delayed 读）文案未动；`API_INTRO` 暂保持原样，因为改短就要在 Scalar 里指向按语言分路径的站内文档页。
