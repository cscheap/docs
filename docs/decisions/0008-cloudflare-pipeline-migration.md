# 迁到公共内容管线：D1 / R2 交付，接口参考移出本仓

状态：2026-11-30 用户裁决并实施。取代 [ADR 0006](0006-content-contract-v3.md) 全部；取代 [ADR 0007](0007-openapi-rendered-reference-and-writing-rules.md) 的第 1–4 条与「影响」中关于 `openapi/` 和 `npm run api:generate` 的部分（第 5、6 条的书写规范继续有效）；取代 [ADR 0004](0004-drop-tina-fumadocs-toolchain.md) 中仍有效的编译工具链与正文节点契约部分。

## 背景

ADR 0006 把「共享工具抽取」列为后续事项：第二个内容仓出现时，把单元形状、校验、编译与发布抽成共享的东西。这件事已经做成公开的管线仓 [cscheap-cloudflare-pipeline](https://github.com/senjianlu/cscheap-cloudflare-pipeline)，内容契约 v1，发布到 Cloudflare D1（元数据、导航、重定向、页对象）与 R2（资源），内容仓 cscheap-content 已按 v0.1.0 接入并上线。

本仓的旧体系（自带的 v3 契约、Fumadocs + Shiki 编译器、KV + R2 发布器、`docs.yml`）与管线做的是同一件事，维护两份没有意义。旧发布用的令牌已由用户废除，旧 CI 已不能发布。

可行性试转换（2026-11-30）的结论：38 个手写单元经脚本机械转换后，管线校验与两个频道的构建都通过；与旧编译产物逐页比较，标题 id、代码块与正文结构一致。唯一的硬缺口是现有网址里的多段 slug，管线 v0.2.0 已原生支持，并新增了指向管线外接口参考页的同步类型 `api.operation`。

## 决定

1. **契约与工具**：本仓改为管线 v0.2.0 的内容仓。单元写法、校验、编译与发布全部以管线文档为准（`docs/architecture/usage.md`、`contract.md`、`pipeline.md`）。本仓只保留自己的约定、文风检查与内容。
2. **只迁 38 个手写单元**。56 个 `generated: true` 的 API 参考单元不迁，从仓里删除，`openapi/`、`assets/openapi-*.json`、生成与导出脚本一并删除。接口参考页以后由主站直接读 cscheap-api 的接口描述渲染，管线和本仓都不碰。
3. **网址不变**：`docs.page` 的 slug 保留现有的多段写法（如 `api/authentication`），`urlPattern` 为 `/{locale}/docs/{slug}`。单元 `id` 沿用旧 `docId`。
4. **介绍页**：根地址 `/{locale}/docs` 由主站特殊处理，管线不管。`redirects.json` 登记三条 308：`/{locale}/docs/get-started/introduction` → `/{locale}/docs`，与旧站行为一致。
5. **站内链接**：指向手写页的写 `ref:docs.page:<id>`；指向接口参考页的写 `ref:api.operation:<operationId>`（软引用，管线只校验格式，由主站解析）。迁移时 111 条接口链接全部映射到 22 个 operationId，没有映射不上的。旧参考页网址到 operationId 的对照表留在 `notes/api-reference-map.json`。
6. **导航**：去掉 56 个参考页后的分组如实保留（「API 参考」20 → 6，「进阶：自定义费率」44 → 2），不在导航里引用 `api.operation`。
7. **内部项目不发布**：旧 `sources`（页面依赖的 spider、refinery、api、frontend）不写进 `item.json` 的 `data`，改记在 `notes/unit-sources.json`（以单元 `id` 为键）。管线不读 `notes/`。
8. **参与者**：审核记录里的 `claude-code` 映射成 `claude`；`site.json` 的 `actors` 与 cscheap-content 一致（`author`、`editor`、`claude`、`codex`、`gemini`、`copilot`、`cursor`）。
9. **发布目标单独一套**：`source` 为 `docs`，D1 库 `cscheap-docs`、R2 桶 `cscheap-docs`（亚太）。工作流的 `database` 直接写库名。CI 只用仓库 Secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。
10. **CI**：推送 `master` 时先跑本仓的文风检查与测试，通过后调用管线的可复用工作流（`validate --strict` → 迁移 → 构建并发布 `preview`、`production`）。PR 上跑同样的检查与 `validate --strict`，不发布、不用密钥。
11. **不套 rawf 工作流**；接受破坏性迁移。一次性迁移脚本 `scripts/migrate-to-pipeline.mjs` 已执行，留作复核。

`stage` 的五个取值与频道准入、`workflow` 只追加、单分支 `master`、Git 是正文唯一来源这几条，管线契约与 ADR 0006 相同，继续有效。

## 没有选择的做法

- **把 slug 拍平成单段**（`api-authentication`）：管线 v0.1.0 就能用，但网址全变，要加 117 条重定向。
- **接口链接写 `https://cs.cheap/...` 绝对地址**：预览环境也会跳到正式站，主站会按外链渲染。
- **把 `sources` 发布为 `data.projects`**：契约为此留了字段，但内部项目名会进入读取端可见的数据，主站也不展示它。
- **与 cscheap-content 共用库和桶**：docs 由主站读，wiki 与 blog 由另一个应用读，分开后互不影响。

## 影响

- **主站暂时看不到新内容**：主站 `/docs` 仍读旧 KV 里的最后一版。在主站读取端改读 D1 之前，本仓推送后的改动只进 D1 / R2，不会显示。
- **能力变化**（相对旧编译器）：
  - 跨页锚点（`/docs/x#y`）不再支持，`ref:` 不带锚点。迁移时没有这种链接。
  - 缺译文或译文过期时的 307 跳转不再由本仓产出：管线在该语言不出页，链接退到英文，跳转由主站处理。`validate --strict` 让过期译文在 CI 上失败，不会悄悄少一种语言。
  - 按语言聚合的检索索引不再由本仓产出，主站从各页的 `structuredData` 聚合。
  - 导航不必列出全部单元；不在频道里的条目被滤除并给出警告。
  - 单元目录里可以放资源（`./x.png`），仓级资源用 `/assets/x`。管线的组件比旧契约多（`Callout` 的 `tip` / `danger`、`EntityCard`），主站的文档渲染器支持之前本仓不用。
  - `baselines/` 不再由机器检查（旧编译器要求四项基线 `documentationReview: reviewed`），改为维护时的人工记录。
- **operationId 的稳定性**：现有 operationId 是 cscheap-api 的框架按函数名和路径自动生成的（如 `get_item_prices_prices_get`）。函数改名或路径变化会让它变，而 `api.operation` 是软引用，管线不会报错。主站解析不到时应降级为纯文本并能被发现；改 cscheap-api 的接口时要同步检查本仓的 `ref:api.operation:` 链接。
- **旧存储**：旧 KV 命名空间与 `cscheap-content` 桶里的 `docs/` 数据不再更新，等主站切换后再清理。旧 Secrets `CSCHEAP_DOCS_CF_ACCOUNT_ID`、`CSCHEAP_DOCS_CF_API_TOKEN` 不再使用。
