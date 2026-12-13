# 单元编辑流程

代理在 `content/<栏目>/<页>/` 修改单元，并同步 `zh-CN.mdx` 与 `ru.mdx` 的实际翻译。Git 是唯一正文来源，D1 / R2 只存可重建的发布产物。字段的写法见 [AGENTS.md](../../AGENTS.md) 第 3、4 节，规则以管线 `contract.md` 为准。

1. 读取 `AGENTS.md`、`notes/unit-sources.json` 里该单元依赖的项目和相关 `baselines/`，确认当前文档对应的代码版本。
2. 新单元从 `templates/docs.page/` 复制：`item.json` 填 `id`、`slug`（= 目录路径，可多段）、`data.kind`；`en.mdx` 只有 `title`、`description` frontmatter。在 `notes/unit-sources.json` 登记依赖的项目。英文变更后先复核译文，再运行 `node scripts/sync-digest.mjs content/<栏目>/<页>` 把整份 `en.mdx` 的 sha256 写入各译文的 `sourceDigest`。
3. 页面移动保留 `id`：改 `slug`、移动目录，在 `redirects.json` 登记旧路径 → 新路径（**三种语言各登记一条完整路径**；省略 `locale` 只是不按语言筛选，不会把一条路径展开成三种语言的路径）。站内链接与导航按 `id` 引用，不用改。删除页面时同样登记重定向，并从 `notes/unit-sources.json` 删掉它。
4. 推进 `stage`：在 `workflow` 末尾追加 `{ stage, by, at, note? }`（`at` 为当前 UTC、不早于上一条），把顶层 `stage` 改为同值。不修改或删除既有条目。
5. 运行 `npm run check`（文风检查、测试、管线 `validate --strict`）。
6. 获用户明确授权后推送 `master`（定时代理按自身授权）（contents API 带 `sha`、409 重试，或 `git push`）。CI 通过后发布两个频道；`reviewed` 单元出现在 preview，`published` 单元出现在 preview 与 production。

## stage 流转

```text
draft ──→ reviewed ──→ published
  │           │            │
  └──→ held ←─┘            └──→ retired
```

| 从 | 到 | 谁 | 含义 |
| --- | --- | --- | --- |
| （新建） | draft | 采集 / 编写代理 | 正文已写，未审核；不进任何频道 |
| draft | reviewed | 审核 / 翻译代理 | 已审核并译完，进 preview |
| reviewed | published | 发布代理 | 进 production |
| 任意 | held | 任意 | 人工拦停，退出全部频道 |
| published | retired | 任意 | 退出全部频道；需要跳转时在 `redirects.json` 显式写 |

流转方向不受契约限制（`retired` 可以回到 `reviewed`），契约只要求 `workflow` 只追加、时间戳不减、末项与 `stage` 一致。进入频道的页面链接到不在该频道的单元会使该频道构建失败，因此降级一个被引用的单元前先处理引用它的页面。导航里指向频道外单元的条目只会被滤除并给出警告。

## 代理写入契约

- 写入对象：单元目录下的 `item.json` 与 `.mdx`，必要时 `navigation.json` / `redirects.json` / `notes/unit-sources.json` / 单元目录里的图片。
- GitHub contents API：`GET` 当前文件取 `sha` → `PUT` 带 `sha`（新文件不带）与 base64 内容 → 409 时重新 `GET` 并重试。一次流程推进至少同时写 `item.json` 与对应 `.mdx`；可以多次提交，CI 每次都会跑。
- 文件格式：`item.json` 两空格缩进、末尾换行，键序照模板（`schemaVersion`、`type`、`id`、`slug`、`stage`、`workflow`、`data`）；`.mdx` UTF-8 / LF，frontmatter 的值用双引号。
- 失败处理：文风检查、测试或校验失败时，两个频道都不发布，修正后再推。发布阶段失败（远端服务、权限等）时，可能一个频道已更新、另一个没有，按日志核对后重跑；发布是幂等的，重跑不会重复写入。
- 不写的内容：会发布的字段里的内部项目名或内部备注、指向 `/docs/...` 的路径链接、旧格式的 `sha256:` 摘要前缀。

## 正文语法

代码围栏支持语言标记。`Callout` 只用 `type="info"` 或 `type="warning"` 和可选 `title`。不允许 ESM、表达式、原始 HTML、H1、脚注、任务列表、引用式链接。站内链接写 `ref:docs.page:<id>`，接口参考写 `ref:api.operation:<operationId>`，`ref:` 不带锚点。完整规则见管线 `contract.md` §3 与 `pipeline.md`。

将来若需要可视化编辑，可添加只写回同一 Git 文件的编辑器。它不进入正式编译或阅读链路，也不能绕过 CI 校验。

## 跨仓验证

新增或调整 API 引用、导航、重定向时，先用当前主站的读端检查。旧网址迁移表只做回归对照。新增接口要先在前端仓用 `scripts/api-spec-export.py` 离线导出选定 API 提交，再运行 `pnpm api:snapshot` 更新三语快照、导航与网址表。确认变更与预期的接口、方法和权限一致。

以下命令从文档仓根目录执行。构建输出使用新目录，避免混入上一次构建的文件。提交前试跑可用 40 个零代替提交号。

```bash
npm run check
bundle="$(mktemp -d)/production"
node .pipeline/dist/cli.js build . --channel production --commit "$(git rev-parse HEAD)" --out "$bundle"
legacy="$PWD/notes/api-reference-map.json"
(cd ../cscheap-frontend && pnpm test:docs --tier L1 --docs-bundle "$bundle" --legacy-map "$legacy")
```

重点检查翻译与主稿的操作结果、界面术语、示例和费用是否一致。前端检查应覆盖真实版本包中的全部正文、图标、导航、接口链接和旧网址。前端文档测试包含当前快照的预期数量，结构变化时按真实输出核对名单后同步预期。手写正文与接口文案分开发布，发布后分别核对目标环境。
