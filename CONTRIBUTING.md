# 文档维护规范

目前全部正文由 AI 代理在本仓维护（后续采集、审核、翻译代理各用自己的定时任务写入）。各业务项目提供事实依据，不需要等待项目 AI 提交文档；跨项目合并机制建立前持续采用此方式。单元、链接与摘要的具体写法见 [AGENTS.md](AGENTS.md)，字段规则以管线文档为准。

## 编写与复核

1. 读取页面涉及的项目（`notes/unit-sources.json`），核对代码、测试和现有架构说明；不把计划中的功能当成现状。
2. 固定 `baselines/` 中的 GitHub SHA。对比工作区与该 SHA；未提交代码不作为该版本的既成事实。
3. 在 `content/<栏目>/<页>/` 建立或修改单元：`item.json` 声明 `id`、`slug`、`data.kind`；英文正文写在 `en.mdx`。依赖的内部项目记在 `notes/unit-sources.json`，不写进 `item.json`。跨领域页面由同一代理同时核对所有相关项目。
4. 完成中文与俄文译文，各自写入整份 `en.mdx` 的 `sourceDigest`（64 位十六进制，不带前缀）。
5. 按需更新 `navigation.json`、`redirects.json` 与站内链接；每次状态推进在 `item.json.workflow` 追加一条记录并把 `stage` 改为该条的值。
6. 运行 `npm run check`（文风检查、测试、管线 `validate --strict`）。
7. 用户明确授权提交、推送后才推送到 `master`；代理定时任务按自身授权执行。CI 通过后发布两个频道：`reviewed` 单元出现在 preview，`published` 单元出现在 preview 与 production。校验失败则两个频道都不更新。

独立变更使用独立提交或 PR；必须一起生效的业务变化才组成联合变更。`published` 页只能链接 `published` 单元，否则 production 构建失败。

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

- 使用[单元模板](templates/docs.page/)，正文不写 H1，站内链接写 `ref:docs.page:<id>`，接口参考写 `ref:api.operation:<operationId>`。
- 金额、时间、数量、百分比写清单位和空值含义；示例值明确标记为示例。
- 接口的参数和字段只在接口参考页（主站按 cscheap-api 的接口描述渲染）里出现；手写正文链接过去，不复述。接口文字在 cscheap-api 中修改。
- 英文修改必须同步复核中文和俄文，不能只更新摘要。

## 编辑入口

代理直接编辑单元文件，获用户明确授权后推送 `master`（GitHub contents API 带 `sha`、409 重试，或 `git push`）。“编辑此页”链接本仓原始正文。D1 / R2 里的数据与主站缓存都不是正文权威源。不需要可视化后台或内容索引服务。

译文修改不能只机械更新 `sourceDigest`。必须先按新英文复核语义，再计算整份 `en.mdx`（含 frontmatter，UTF-8 / LF）的 sha256 写入对应译文（`node scripts/sync-digest.mjs content/<栏目>/<页>`）。过期译文会让 `validate --strict` 失败，CI 不发布任何频道，所以改英文的提交要带上译文的复核。维护步骤见[编辑流程](docs/architecture/editing.md)。
