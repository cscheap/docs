# 仓库目录

正文集中在本仓。`.pipeline/`（本地检出的管线）、`out/`（本地版本包）、`node_modules/` 不提交；`dist/`、`.cache/`、`.ai/` 是旧体系与过往任务留下的本地产物，也不提交。

```text
docs/
├── README.md                     # 现状与入口
├── AGENTS.md                     # 代理约束：单元、链接、摘要、本地运行管线
├── CONTRIBUTING.md
├── site.json                     # 管线配置：source docs、语言、频道、参与者、docs.page 的 urlPattern
├── content/                      # docs.page 单元：<栏目>/<页>/{item.json, en.mdx, zh-CN.mdx, ru.mdx}
│   ├── get-started/              # introduction、quickstart
│   ├── tools/                    # price-lookup、indicators、balance-ratios
│   ├── customization/            # market-fees、price-sources
│   ├── account/                  # manage-account、plans-and-billing
│   └── api/                      # overview、prices-and-data、limits-and-errors（接口参考页不在本仓）
├── navigation.json               # 分组标题（三语）+ 有序的 docs.page:<id> 列表
├── redirects.json                # 显式旧路径 → 新路径（301 / 308）
├── notes/                        # 管线不读取、不发布
│   ├── unit-sources.json         # 单元 id → 依赖的内部项目
│   └── api-reference-map.json    # 旧接口参考页网址 → operationId、方法与路径
├── baselines/{spider,refinery,api,frontend}.json
├── templates/docs.page/{item.json,en.mdx,zh-CN.mdx}
├── scripts/
│   ├── style.mjs                 # 文风检查（npm run style:check）
│   ├── sync-digest.mjs           # 更新译文的 sourceDigest
│   └── migrate-to-pipeline.mjs   # 一次性迁移（已执行，不再运行）
├── tests/                           # style.test.mjs、content.test.mjs
├── package.json                  # 只有文风检查的依赖（yaml）
├── .github/workflows/
│   ├── publish.yml               # push master：文风检查与测试 → 管线可复用工作流发布两个频道
│   └── validate.yml              # PR：文风检查与测试 + validate --strict，不发布
└── docs/                         # 维护设计，不作为用户正文加载
    ├── architecture/
    ├── decisions/
    └── references/
```

## 管线与主站

管线只读 `content/`、`assets/`、`taxonomy/` 与仓根的 `site.json`、`navigation.json`、`redirects.json`（本仓没有 `assets/` 与 `taxonomy/`）。它校验单元、译文摘要、链接、导航与重定向，每页编译一次后按频道投影出版本包，再写入 D1 / R2。`docs/`、`notes/`、`baselines/`、`templates/`、`scripts/` 不会被读取或发布。

主站按频道指针读 D1 里的条目、译文、导航、重定向与页对象，按 AST 渲染；不在请求中编译 MDX 或运行 Shiki。遇到 `ref:api.operation:<operationId>` 时解析成它自己的接口参考页地址。内容修改只产生新的版本；渲染器代码或契约变化才部署主站。

## 基线记录

每个 JSON 保存项目、仓库、完整 commit、核对日期和复核状态。GitHub 远端引用与本地 HEAD 已一致时记录 remote-ref-matches-local-head；不得把分支名本身当成版本。

`notes/unit-sources.json` 列出每个单元关联的项目。基线是维护时的人工记录，管线不读取、不检查；改正文前按页面依赖的项目核对对应基线。
