// 一次性迁移脚本：把本仓从旧的「内容契约 v3」就地转成 cscheap-cloudflare-pipeline v0.2.0 的内容契约 v1。
//
// 状态：已于 2026-11-30 对提交 7040c14（迁移前的 master）执行过一次，留在仓里只为复核。不要再运行：
// 它只认旧格式，在迁移后的仓上会直接退出。复核时的重放方法：
//   git worktree add /tmp/docs-old 7040c14 && (cd /tmp/docs-old && npm ci)
//   cp scripts/migrate-to-pipeline.mjs /tmp/docs-old/scripts/   # 脚本要放进旧检出里:依赖按脚本所在位置解析
//   (cd /tmp/docs-old && node scripts/migrate-to-pipeline.mjs .)
// 依赖 yaml、unified、remark-parse、remark-gfm、remark-mdx，都在 7040c14 的 package-lock.json 里；
// 迁移后本仓的 package.json 不再带后四个，所以只能在旧提交的检出里运行。
//
// 做了什么（用户 2026-11-30 的裁决）：
// 1. 只迁 38 个手写单元；56 个 `generated: true` 的 API 参考单元不迁（随后用 git rm 删除），
//    以后由主站直接按接口描述渲染。
// 2. 网址不变：slug 保留多段写法（如 `api/authentication`），`docs.page` 的 urlPattern 为 `/{locale}/docs/{slug}`。
// 3. 介绍页的根地址 `/{locale}/docs` 由主站特殊处理；旧站「介绍页 308 → /docs」的跳转按语言手写进 redirects.json。
// 4. 正文链接：指向手写页的 `/docs/<slug>` 改成 `ref:docs.page:<id>`；指向 API 参考页的改成
//    `ref:api.operation:<operationId>`，映射取自旧生成脚本的 operations 表与 openapi/*.json，
//    同时写入 notes/api-reference-map.json（旧网址 → operationId，不发布）。映射不上的链接一律报错，不硬凑。
// 5. 旧 `sources`（依赖的内部项目）不发布：写入 notes/unit-sources.json（以单元 id 为键），不进 item.json 的 data。
// 6. 审核记录里的 `claude-code` 映射成 `claude`；site.json 的 actors 与 cscheap-content 一致。
//    另追加一条迁移记录（stage 不变），publishedAt 仍取首次进入 published 的时间。
// 7. 译文的 sourceDigest 去掉 `sha256:` 前缀；算法相同（主稿整个文件的 sha256）。主稿因链接改写而变化，
//    所以对新主稿重算；迁移前已过期的译文保持过期。
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';

const repo = resolve(process.argv[2] ?? '.');
const LOCALES = ['en', 'zh-CN', 'ru'];
const INTRO_SLUG = 'get-started/introduction';
const ACTOR_MAP = { 'claude-code': 'claude', claude: 'claude' };
const ACTORS = ['author', 'editor', 'claude', 'codex', 'gemini', 'copilot', 'cursor'];
const MIGRATED_AT = '2026-11-30T05:00:00Z';
const MIGRATION_NOTE = '从文档仓内容契约 v3 迁入管线内容契约 v1（cscheap-cloudflare-pipeline v0.2.0）';

const exists = (p) => access(p).then(() => true, () => false);
if (await exists(join(repo, 'site.json'))) throw new Error('已有 site.json：仓库已迁移过，本脚本只处理旧格式');

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMdx);
const json = (v) => JSON.stringify(v, null, 2) + '\n';
const frontmatter = (fields) => `---\n${Object.entries(fields).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n`;
function splitFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error('缺 frontmatter');
  return { meta: parseYaml(m[1]), body: m[2] };
}

// ---- 读旧仓 ----
const units = [];
async function scan(dir) {
  const entries = (await readdir(dir, { withFileTypes: true })).sort((a, b) => (a.name < b.name ? -1 : 1));
  if (entries.some((e) => e.name === 'item.json')) {
    const item = JSON.parse(await readFile(join(dir, 'item.json'), 'utf8'));
    if (item.schemaVersion !== 3) throw new Error(`${dir}: 不是旧契约 v3 的单元`);
    units.push({ dir, rel: relative(join(repo, 'content'), dir).split(sep).join('/'), item });
    return;
  }
  for (const e of entries) if (e.isDirectory()) await scan(join(dir, e.name));
}
await scan(join(repo, 'content'));
const bySlug = new Map(units.map((u) => [u.item.slug, u]));
const handwritten = units.filter((u) => !u.item.generated);
const generated = units.filter((u) => u.item.generated);

// ---- API 参考页 → operationId（删除旧生成脚本与 openapi/ 之前生成） ----
const { operations } = await import(pathToFileURL(join(repo, 'scripts/api-render.mjs')).href);
const specs = Object.fromEntries(await Promise.all(LOCALES.map(async (l) => [l, JSON.parse(await readFile(join(repo, `openapi/${l}.json`), 'utf8'))])));
const apiMap = {};
for (const [method, path, suffix] of operations) {
  const ids = LOCALES.map((l) => specs[l].paths[path]?.[method]?.operationId);
  if (!ids[0] || ids.some((id) => id !== ids[0])) throw new Error(`${method} ${path}: operationId 缺失或各语言不一致`);
  if (!/^[A-Za-z0-9_.-]{1,128}$/.test(ids[0])) throw new Error(`${ids[0]}: 不符合 api.operation 的键格式`);
  apiMap[`api/reference/${suffix}`] = { operationId: ids[0], method: method.toUpperCase(), path };
}
const opIds = Object.values(apiMap).map((v) => v.operationId);
if (new Set(opIds).size !== opIds.length) throw new Error('operationId 重复');
for (const u of generated) if (!apiMap[u.item.slug]) throw new Error(`${u.item.slug}: 生成单元在 operations 表里找不到`);
if (Object.keys(apiMap).length !== generated.length) throw new Error('operations 表与生成单元数量不一致');

const report = {
  units: units.length, generated: generated.length, migrated: handwritten.length,
  links: { page: 0, api: 0, anchor: 0, external: 0 }, apiLinkTargets: {}, apiLinkUnits: new Set(),
  unmapped: [], digests: { fresh: 0, stale: 0 }, navigation: [], redirects: 0,
};

// ---- 正文：只改链接目标，其余字节原样保留 ----
function rewriteBody(body, unit, where) {
  const tree = parser.parse(body);
  const edits = [];
  const visit = (node) => {
    if (node.type === 'link' || node.type === 'definition') {
      const url = node.url;
      const m = url.match(/^\/(?:(en|zh-CN|ru)\/)?docs(?:\/([^#?]*?))?\/?(#.*)?$/);
      if (url.startsWith('#')) report.links.anchor++;
      else if (/^(https?|mailto):/.test(url)) report.links.external++;
      else if (!m) report.unmapped.push(`${where}: ${url}（不是站内文档链接）`);
      else {
        const slug = m[2] || INTRO_SLUG;
        const target = bySlug.get(slug);
        if (m[3]) report.unmapped.push(`${where}: ${url}（跨页锚点，管线的 ref: 不带锚点）`);
        else if (!target) report.unmapped.push(`${where}: ${url}（目标不是任何单元，例如参考页的索引或分组页）`);
        else if (!target.item.generated) { edits.push({ node, url, replacement: `ref:docs.page:${target.item.docId}` }); report.links.page++; }
        else {
          const op = apiMap[slug];
          edits.push({ node, url, replacement: `ref:api.operation:${op.operationId}` });
          report.links.api++;
          report.apiLinkTargets[slug] = (report.apiLinkTargets[slug] ?? 0) + 1;
          report.apiLinkUnits.add(unit.item.docId);
        }
      }
    }
    for (const c of node.children ?? []) visit(c);
  };
  visit(tree);
  let text = body;
  for (const { node, url, replacement } of edits.sort((a, b) => b.node.position.start.offset - a.node.position.start.offset)) {
    const { start, end } = node.position;
    const slice = text.slice(start.offset, end.offset);
    const at = slice.lastIndexOf(`](${url}`);
    if (at < 0) throw new Error(`${where}: 找不到链接源码 ${url}`);
    text = text.slice(0, start.offset) + slice.slice(0, at + 2) + replacement + slice.slice(at + 2 + url.length) + text.slice(end.offset);
  }
  return text;
}

// ---- 先在内存里算出全部输出，有映射不上的链接就整体放弃 ----
const writes = [];
const unitSources = {};
for (const u of handwritten) {
  const it = u.item;
  const workflow = it.workflow.map((w) => {
    if (!ACTOR_MAP[w.by]) throw new Error(`${u.rel}: 未裁决的参与者 ${w.by}`);
    return { stage: w.stage, by: ACTOR_MAP[w.by], at: w.at, ...(w.note ? { note: w.note } : {}) };
  });
  workflow.push({ stage: it.stage, by: 'claude', at: MIGRATED_AT, note: MIGRATION_NOTE });
  const item = {
    schemaVersion: 1, type: 'docs.page', id: it.docId, slug: it.slug, stage: it.stage, workflow,
    data: { kind: it.kind, ...(it.deprecated ? { deprecated: true } : {}) },
  };
  unitSources[it.docId] = it.sources;
  writes.push([join(u.dir, 'item.json'), json(item)]);

  const raw = {};
  for (const loc of LOCALES) if (await exists(join(u.dir, `${loc}.mdx`))) raw[loc] = await readFile(join(u.dir, `${loc}.mdx`), 'utf8');
  const oldEnDigest = `sha256:${sha256(raw.en)}`;
  const en = splitFrontmatter(raw.en);
  const newEn = frontmatter({ title: en.meta.title, description: en.meta.description }) + rewriteBody(en.body, u, `${u.rel}/en.mdx`);
  writes.push([join(u.dir, 'en.mdx'), newEn]);
  const newEnDigest = sha256(Buffer.from(newEn));
  for (const loc of LOCALES.slice(1)) {
    if (raw[loc] === undefined) continue;
    const t = splitFrontmatter(raw[loc]);
    const fresh = t.meta.sourceDigest === oldEnDigest;
    report.digests[fresh ? 'fresh' : 'stale']++;
    const sourceDigest = fresh ? newEnDigest : String(t.meta.sourceDigest).replace(/^sha256:/, '');
    writes.push([join(u.dir, `${loc}.mdx`), frontmatter({ title: t.meta.title, description: t.meta.description, sourceDigest }) + rewriteBody(t.body, u, `${u.rel}/${loc}.mdx`)]);
  }
}
if (report.unmapped.length) {
  console.error(`有 ${report.unmapped.length} 条链接无法映射，未写入任何文件：\n${report.unmapped.join('\n')}`);
  process.exit(1);
}

// ---- 导航：页改成全局引用，去掉 API 参考页；分组如实保留 ----
const oldNav = JSON.parse(await readFile(join(repo, 'navigation.json'), 'utf8'));
const groups = oldNav.groups.map((g) => {
  const pages = g.pages.filter((s) => !bySlug.get(s).item.generated).map((s) => `docs.page:${bySlug.get(s).item.docId}`);
  report.navigation.push({ group: g.title['zh-CN'], before: g.pages.length, after: pages.length });
  return { title: g.title, pages };
}).filter((g) => g.pages.length > 0);
writes.push([join(repo, 'navigation.json'), json({ schemaVersion: 1, groups })]);

// ---- 重定向：旧站 /{locale}/docs/get-started/introduction 308 → /{locale}/docs ----
const oldRedirects = JSON.parse(await readFile(join(repo, 'redirects.json'), 'utf8'));
if (oldRedirects.length) throw new Error('旧 redirects.json 非空，脚本未处理');
const redirects = LOCALES.map((loc) => ({ from: `/${loc}/docs/${INTRO_SLUG}`, to: `/${loc}/docs`, status: 308, locale: loc }));
report.redirects = redirects.length;
writes.push([join(repo, 'redirects.json'), json({ schemaVersion: 1, redirects })]);

writes.push([join(repo, 'site.json'), json({
  source: 'docs', locales: LOCALES, defaultLocale: 'en',
  channels: { preview: ['reviewed', 'published'], production: ['published'] },
  actors: ACTORS,
  types: { 'docs.page': { urlPattern: '/{locale}/docs/{slug}' } },
  assetHosts: [],
})]);
writes.push([join(repo, 'notes/unit-sources.json'), json(unitSources)]);
writes.push([join(repo, 'notes/api-reference-map.json'), json(apiMap)]);

await mkdir(join(repo, 'notes'), { recursive: true });
for (const [path, text] of writes) await writeFile(path, text);
console.log(JSON.stringify({ ...report, apiLinkUnits: report.apiLinkUnits.size, apiLinkTargetCount: Object.keys(report.apiLinkTargets).length }, null, 1));
