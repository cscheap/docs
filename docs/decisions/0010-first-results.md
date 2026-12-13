# 0010 网页先比价，API 先验证密钥

2026-12-13 采纳。保留 [0009](0009-lean-ia-and-progressive-docs.md) 的五组十二页，取代其中的入门顺序、硬性篇幅要求和两条旧路径去向。接口说明与 API 仓决策 0093 一致。

## 为什么调整

旧快速开始把免登录试用、验证邮箱、密钥管理和付费价格查询串在一起。新账号可能在第一次 API 调用就遇到点数不足。旧稿还把分页默认值当成下限，把延迟存档时间当成每条报价的确认时间。只看行数和翻译摘要，发现不了这些问题。

## 参考与取舍

- [Firecrawl](https://docs.firecrawl.dev/introduction) 提供 Playground 入口，按能力组织后续内容。[Tavily](https://docs.tavily.com/) 在入口区分使用方式，并把 API 参考单列。本站首页也让读者直接选择网页或 API。撤销旧决策中把同类网站概括为“通常 10 到 15 页”的推断，页数由本站任务决定。
- [Resend 的 Node.js 教程](https://resend.com/docs/send-with-nodejs) 在操作前说明前提。[Google 的步骤写法](https://developers.google.com/style/procedures) 强调简单路径和独立步骤。本站用具体饰品演示网页比价，用免费的账号查询演示认证。两条路径都写明成功时要看什么。
- [Microsoft 本地化写作指南索引](https://learn.microsoft.com/en-us/globalization/reference/microsoft-style-guides) 用于查阅各语言习惯。产品名和操作名称以对应语言的界面为准。项目的标点与篇幅选择见[写作规范](../architecture/writing-guide.md)，不将仓库约定说成语言通则。

## 采用的规则

1. 旧版 `get-started/first-request` 指向 `api/overview`，`get-started/read-price-data` 指向 `tools/price-lookup`。每种语言独立配置直接跳转。
2. 网页额度、API 点数、钱包分开解释。价格与赠点数量由定价页维护。保留会影响结果或费用的条件，包括过期、下架、批量重复项、末页计费和导出缓存。
3. 取消最低行数、固定结尾和每个接口至少三条说明的要求。把四个二级标题、约 60 行作为复核提示。允许教程解释必要字段。完整参数表由 OpenAPI 生成。
4. 迁移旧表保留原样。新增接口同时检查 OpenAPI、前端网址表和三语快照。本轮前端快照共 60 个用户接口，补齐价格来源的三个操作和挂刀比例查询。若生产前端仍用旧表，未解析的引用只显示文字。

## 验证依据

- 四仓代码版本见 `baselines/`。前端核对 `messages/`、`lib/prices/lookup.ts`、`lib/balance-ratio/list.ts`、额度迁移 0016 和套餐常量。API 核对 `endpoint_meta.py`、`billing.py`、价格模型及路由。报价时间与费后金额分别核对数据视图和费率引擎。
- 统计三语 MDX 去掉 frontmatter 和首尾空白后的字符数，含链接和代码。旧主分支 `bdd66a9` 为 186,962，初稿 `4e41aa4` 为 93,624，本次为 50,056。该指标只记录差异，不作为写作配额。
- 提交前运行文风、三语示例和重定向检查，并按[编辑流程](../architecture/editing.md)验证前端实际渲染。发布工作流和业务仓部署分别核对。
