# AGENTS.md · cs.cheap 文档仓

本文件面向进入本仓库的 AI 编码代理（Claude Code、Codex 等），是**必须遵守的约束**。人看的现状说明在 [README.md](README.md)。

## 1. 本仓是什么

- cs.cheap 对外文档（`/{locale}/docs/...`）的**权威内容仓**：只放手写正文、导航、重定向与维护资料。私有仓，单分支 `master`。
- 校验、编译、发布由公开的管线仓 [senjianlu/cscheap-cloudflare-pipeline](https://github.com/senjianlu/cscheap-cloudflare-pipeline)
  完成，当前钉 **v0.2.0**；页面由主站（cscheap-frontend）渲染。
- 规则以管线文档为准：`docs/architecture/usage.md`（接入与命令）、`contract.md`（字段与取值）、`pipeline.md`（目录约定、
  校验与编译规则）。本文只写本仓自己的约定；两者冲突时以管线为准，并告诉用户。
- **接口参考页不在本仓**：由主站直接读 cscheap-api 的接口描述渲染。本仓只用 `ref:api.operation:<operationId>` 链接到它们。
- 本仓**不套 rawf 工作流**（用户裁决）：不要加入 `.ai-workflow/`、`.claude/` 等目录。正文由 AI 代理直接维护，CI 是闸门。
- 发布：推送 `master` → `.github/workflows/publish.yml`：先跑文风检查与测试，再调用管线的可复用工作流：
  `validate --strict` → 迁移 → 构建并发布 `preview`、`production` 两个频道到 D1 库 `cscheap-docs` 与 R2 桶 `cscheap-docs`。
  PR 上只校验（`.github/workflows/validate.yml`），不发布。
- 主站从 D1 读取正文，接口页另读 OpenAPI。文档发布、前端部署与 API 部署彼此独立。发布工作流通过后，仍需区分频道和主站实际展示结果。

## 2. 目录约定

| 路径 | 放什么 | 是否发布 |
|---|---|---|
| `site.json` | 管线配置：语言、频道、参与者、启用的类型与 `urlPattern` | 部分（语言、类型与路径模式、资源域名） |
| `content/<栏目>/<页>/` | `docs.page` 单元：`item.json` 与 `en.mdx`、`zh-CN.mdx`、`ru.mdx`，可带本单元的图片 | 是 |
| `navigation.json` | 侧栏分组（三语标题）与页面顺序 | 是 |
| `redirects.json` | 重定向（改 `slug`、删页时登记） | 是 |
| `assets/` | 仓级资源，正文里用 `/assets/x` 引用（目前没有） | 被引用的才发布 |
| `notes/unit-sources.json` | 每个单元依赖的内部项目（`spider` / `refinery` / `api` / `frontend`），键为单元 `id` | **否** |
| `notes/api-reference-map.json` | 旧接口参考页网址 → operationId 的对照表（迁移时生成，供主站保留旧网址） | **否** |
| `baselines/` | 四个业务项目的固定提交记录 | 否 |
| `templates/docs.page/` | 新建单元的脚手架；不在 `content/` 下，不会被读取 | 否 |
| `scripts/` | 文风检查 `style.mjs`、译文摘要工具 `sync-digest.mjs`、已执行的一次性迁移脚本 | 否 |
| `tests/` | 文风、三语示例、链接与重定向测试 | 否 |
| `docs/` | 维护设计：架构、写作规范、决策记录、研究资料 | 否 |
| `.github/workflows/` | CI | 否 |

- `content/` 下**含 `item.json` 的目录就是一个单元**。目录路径与 `slug` 相同（如 `content/api/authentication/`），
  这是本仓的约定，管线本身不要求。
- 管线只读 `content/`、`assets/`、`taxonomy/` 与仓根的 `site.json`、`redirects.json`、`navigation.json`；
  其余位置的文件不会被发布。这些位置里不得有符号链接。

## 3. 单元的写法

### 3.1 `item.json`（信封）

| 字段 | 本仓约定 |
|---|---|
| `type` | 固定 `docs.page` |
| `id` | 类型内唯一，**永不改**；用 slug 把 `/` 换成 `.`（如 `api.authentication`）。站内链接与导航都按 `id` 引用 |
| `slug` | 页面路径 `/{locale}/docs/{slug}` 里的部分，可用 `/` 分成多段（如 `api/authentication`），每段只含小写字母、数字、短横线。改 `slug` 必须在 `redirects.json` 登记旧路径 → 新路径（管线不检查，靠自觉），并移动单元目录 |
| `stage` | `draft` / `reviewed` / `published` / `held` / `retired`。`preview` 频道收 `reviewed` 与 `published`，`production` 只收 `published`；其余不进任何频道，但仍被校验 |
| `workflow` | **只追加**。每次改 `stage` 追加一条 `{stage, by, at, note}`：`by` 取 `site.json` 的 `actors`（AI 代理写自己的名字 `claude` / `codex` / `gemini` / `copilot` / `cursor`，人工用 `author` / `editor`；旧记录里的 `claude-code` 已统一成 `claude`）；`at` 是 UTC 时间 `YYYY-MM-DDTHH:MM:SSZ`，不早于上一条；`note` 用简体中文；末项 `stage` 必须等于顶层 `stage`。不改写、不删除既有条目 |
| `updatedAt` | 实质修订时写当前 UTC 时间；错字修正不必 |
| `data.kind` | 必填：`tutorial` / `how-to` / `reference` / `explanation`（见写作规范第 1 节） |
| `data.deprecated` | 可选，`true` 表示已弃用 |

**不要**把依赖的内部项目写进 `item.json`（契约虽有 `data.projects`、信封 `sources` 字段，但它们会发布）。记在
`notes/unit-sources.json`，见第 5 节。

### 3.2 正文文件 `<locale>.mdx`

- 语言：`en`（**主稿**，必须有）、`zh-CN`、`ru`（译文；缺哪个语言，该语言就不出页，链接退到英文页）。
- frontmatter：`title`、`description` 必填（写法与长度见写作规范第 2 节）；可选 `seoTitle`、`summary`、`imageAlt`。
  值用 JSON 风格的双引号。
- 译文的 frontmatter 必须带 `sourceDigest` = 主稿 `en.mdx` **整个文件字节**（含 frontmatter）的 sha256，
  64 位小写十六进制，**不带** `sha256:` 前缀：

  ```bash
  sha256sum content/<栏目>/<页>/en.mdx | cut -d' ' -f1
  # 或者：核对完译文后，把该单元各译文的 sourceDigest 改成当前主稿的摘要（只改这一行）
  node scripts/sync-digest.mjs content/<栏目>/<页>
  ```

- 改了 `en.mdx` 的任何字节（包括 frontmatter）后，所有译文都会过期：`validate --strict` 失败，CI 不发布任何频道。
  必须先按新主稿核对并更新译文内容，再更新 `sourceDigest`；**不得只改摘要不改译文**。

### 3.3 新建单元

1. 把 `templates/docs.page/` 复制到 `content/<栏目>/<页>/`。
2. 改 `id`、`slug`、`data.kind`；`stage` 一般从 `draft` 开始；改 `workflow` 首条的 `by`、`at`、`note`。
3. 写 `en.mdx`，再写 `zh-CN.mdx`、`ru.mdx`（带 `sourceDigest`；模板里的摘要只对模板自己的 `en.mdx` 成立）。
4. 在 `notes/unit-sources.json` 登记依赖的内部项目；需要出现在侧栏时加进 `navigation.json` 对应分组。
5. 本地跑 `npm run check`（第 6 节）。

## 4. 正文的写法

- **站内链接一律写 `ref:`**，不写 `/docs/...`、`/en/docs/...` 或相对路径（会被拒）：
  - 手写页：`[认证](ref:docs.page:api.authentication)`。目标单元必须存在，并且在同一频道里（`published` 页不能链接
    `draft` / `reviewed` 的页，否则该频道构建失败）。
  - 接口参考页：`[价格接口](ref:api.operation:get_item_prices_prices_get)`。键是 cscheap-api 接口描述里的
    `operationId`；管线只校验格式，不检查它是否存在，**写之前到接口描述里核对**。`notes/api-reference-map.json` 仅用于迁移回归，现役网址见前端 `lib/docs/api/map.json`。有变动时按[编辑流程](docs/architecture/editing.md)用真实版本包验证。
  - `ref:` 不能带锚点（不支持跨页锚点）；同页锚点写 `#标题-id`。外链写完整的 `https://`。
- 管线在编译时把 `ref:docs.page:<id>` 解析成 `/{locale}/docs/<slug>`（目标没有该语言时退到英文页）；主站只负责把 `ref:api.operation:<id>`
  解析成它自己的接口参考页地址。
- 不支持：一级标题（标题来自 frontmatter）、原始 HTML 与 HTML 注释、`import` / `export`、`{表达式}`、脚注、
  任务列表、引用式链接。组件只用 `Callout`，`type` 只用 `info` / `warning`，可带 `title`。管线还接受 `tip` / `danger`
  与 `EntityCard`，但主站的文档渲染器是否支持尚未核对，要用先问用户。
- 图片只能引用仓内资源（单元目录里的 `./x.png`，或 `/assets/x.png`）。`site.json` 的 `assetHosts` 为空，不能引用外部资源。
- 介绍页 `get-started.introduction` 的规范地址是 `/{locale}/docs`，由主站特殊处理；`redirects.json` 里的三条 308 把
  `/{locale}/docs/get-started/introduction` 指向它。不要删这三条，也不要给介绍页改 `slug`。

## 5. 事实来源与内部记录

- 业务项目（spider、refinery、api、frontend）是领域事实来源，不是正文来源。写或改一页前，读该页依赖的项目在
  `baselines/` 记录的固定提交；基线必须是已验证存在于 GitHub 的完整 SHA。读取工作区时区分未提交改动；
  代码基线不等于生产部署证明。
- `notes/unit-sources.json` 记录每个单元依赖的内部项目，**不发布，但维护时仍要更新**：新建、删除单元或页面依赖变化时，
  同步改这里（键为单元 `id`，值为 `spider` / `refinery` / `api` / `frontend` 的非空列表）。
- 内部项目名、内部备注、商务信息不得写进会发布的字段：`item.json` 里除 `schemaVersion`、`stage`、`workflow` 之外的字段，
  以及 frontmatter 里除 `sourceDigest` 之外的字段，**都会发布到读取端**。`workflow[].note` 不发布，但只写阶段变更的说明。

## 6. 本地运行管线与检查

需要 Node 22.18 及以上，pnpm 版本取管线 `package.json` 的 `packageManager`（用 corepack）。`validate` 与 `build`
只读本仓、不联网、不需要任何凭据。

```bash
# 一次性：在本仓根目录检出管线并构建（.pipeline/ 已被 .gitignore 忽略，不会被管线扫描）
git clone --depth 1 --branch v0.2.0 https://github.com/senjianlu/cscheap-cloudflare-pipeline.git .pipeline
(cd .pipeline && corepack enable && pnpm install --frozen-lockfile)   # prepare 脚本会构建出 dist/cli.js
npm ci

# 提交前必须通过：文风检查 + 测试 + validate --strict（0 错误；过期译文也算失败）
npm run check

# 想看编译结果时构建版本包：输出目录必须不存在或为空；未提交时 --commit 可用 40 个 0
node .pipeline/dist/cli.js build . --channel production --commit "$(git rev-parse HEAD)" --out out/production
```

退出码：0 成功，1 有校验或编译错误，2 用法或环境错误。`validate` 会在内存里把每个频道完整构建一次，
svg、图片尺寸、页对象体积（256 KiB）等构建期问题也会报。

- **不要在本地对正式库与正式桶运行 `migrate`、`publish`、`rollback`**：发布只由 CI 做。回滚由用户决定，
  命令见管线 `usage.md`（`rollback --database cscheap-docs --source docs --channel <频道>`）。
- 升级管线版本时四处一起改：`publish.yml` 里 `uses:` 的 `@` 与 `pipeline-ref`、`validate.yml` 的 `ref`、本节的 `--branch`，
  并读管线 `CHANGELOG.md` 的「行为变化」。

## 7. 硬约束

1. **提交前 `npm run check` 必须通过**，不留过期译文。
2. **不放凭据**：令牌、账户标识、`.env`、私钥一律不入库。CI 用的 `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`
   只存在 GitHub 的仓库 Secrets 里。
3. **不改 `site.json`** 的 `source`、`locales`、`defaultLocale`、`channels`、`types` / `urlPattern`，除非用户明确要求：
   这些改动影响所有已发布页面的路径与准入。
4. **不重跑 `scripts/migrate-to-pipeline.mjs`**：那是已执行的一次性迁移，只认旧格式。
5. 所有正文遵守[写作规范](docs/architecture/writing-guide.md)；可机器判断的规则由 `npm run style:check` 检查，
   不通过时改正文，不放宽规则。
6. 不虚构账号、权限、许可证、生产承诺或版本号；不把计划中的功能写成现状。
7. 有疑问先问用户，不要猜；用户的明确裁决优先于本文。改变设计时同步更新维护文档（`docs/architecture/`、决策记录）。

## 8. 提交

- 不自动 `git commit` / `git push`，需用户明确要求（采集、审核、翻译代理的定时任务按其自身授权写入）。
- 提交信息用简体中文，写清改了哪些单元或配置、为什么。由 AI 代理参与的提交加 `Co-Authored-By:` 行。
- 推送 `master` 即发布；推送后到 GitHub Actions 确认「发布文档」工作流通过。
