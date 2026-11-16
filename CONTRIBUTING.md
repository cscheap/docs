# 文档维护规范

目前全部正文由 AI 代理在本仓维护（后续采集、审核、翻译代理各用自己的定时任务写入）。各业务项目提供事实依据，不需要等待项目 AI 提交文档；跨项目合并机制建立前持续采用此方式。

## 编写与复核

1. 读取页面涉及的项目，核对代码、测试和现有架构说明；不把计划中的功能当成现状。
2. 固定 baselines/ 中的 GitHub SHA。对比工作区与该 SHA；未提交代码不作为该版本的既成事实。
3. 在 `content/<section>/<page>/` 建立或修改单元：`item.json` 声明 `docId`、`slug`、`kind`、`sources`；英文正文写在 `en.mdx`。跨领域页面由同一代理同时核对所有相关项目。
4. 完成中文与俄文译文，各自写入整份 `en.mdx` 的 `sourceDigest`。
5. 更新 `navigation.json`（每个单元都必须列出）、引用、资源和 API 导出物；每次状态推进在 `item.json.workflow` 追加一条记录并把 `stage` 改为该条的值。
6. 用户明确授权提交、推送后才推送到 `master`；代理定时任务按自身授权执行。CI 校验通过后从事件 SHA 编译两个频道并激活：`reviewed` 单元出现在 preview，`published` 单元出现在 preview 与 production；不请求 frontend 重建或 revalidation。校验失败则两个频道都不更新。

独立变更使用独立提交或 PR；必须一起生效的业务变化才组成联合变更。`published` 页只能链接到 `published` 单元，否则 production 构建失败。

## 事实责任

| 领域 | 需要读取的项目 |
| --- | --- |
| 饰品、报价、来源、新鲜度、估值 | spider |
| 标准化、费用应用、数据筛选解释 | refinery，并按实际计算归属复核 spider / api |
| API、鉴权、限流、credits、官方费率定义 | api |
| 账号、API Key 管理、购买订阅与控制台操作 | frontend |

具体页面见[用户文档目录](docs/architecture/information-architecture.md)。所有事实责任最终都由当前代理完成阅读和复核，不创建虚构的团队审批人。

## 写作

遵循[对外文档写作规范](docs/architecture/writing-guide.md)：先让读者完成任务，再提供概念。教程必须包含前提、可执行步骤、成功判断和错误处理。栏目按阅读顺序组织，详细概念放在附录；目录见[信息架构](docs/architecture/information-architecture.md)。

- 使用[单元模板](templates/unit/)，正文不写 H1，语法见[内容契约](docs/architecture/content-contract.md)。
- 金额、时间、数量、百分比写清单位和空值含义；示例值明确标记为示例。
- API 字段由固定版本的客户 OpenAPI 提供；生成正文不得手改。
- 英文修改必须同步复核中文和俄文，不能只更新摘要。

## 编辑入口

代理直接编辑单元文件，获用户明确授权后推送 `master`（GitHub contents API 带 `sha`、409 重试，或 `git push`）。“编辑此页”链接本仓原始正文。API 参考（`generated: true`）没有正文文件，页面由编译器从 `openapi/` 渲染；接口文字在 cscheap-api 中修改，重新导出后运行 `npm run api:generate`；KV 对象与前端缓存都不是正文权威源。

修改后运行 `npm run check`。维护步骤见[编辑流程](docs/architecture/editing.md)与[发布操作](docs/architecture/release-operations.md)。不需要可视化后台或内容索引服务。

译文修改不能只机械更新 `sourceDigest`。必须先按新英文复核语义，再计算整份 `en.mdx`（含 frontmatter，UTF-8 / LF）的 sha256 写入对应译文。过期译文在构建中排除并报告警告，访问时 307 到英文；不以失败的翻译阻止其他已复核语言发布。
