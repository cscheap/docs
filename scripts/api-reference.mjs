import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { Item } from '../contracts/schema.ts';
import { serializeItem, LOCALE_FILES } from './unit.mjs';
import { operations, closure, renderOperation } from './api-render.mjs';

const locales = ['en', 'zh-CN', 'ru'];
// Public user docs leave out admin-only content (2026-10-24 ruling): the API keeps it in a trailing
// Administrators section of each operation description, and the `scope` query parameter (whose
// non-default value is administrator-only) is dropped from every scoped operation.
// Same patterns as cscheap-api apps/api/tests/test_api_docs_i18n.py _ADMIN_WORDING.
const adminWording = {
  en: /\bscopes?\b|administrator|platform admin|official_required|no_official_currency|for an official chain/i,
  'zh-CN': /官方范围|个人范围|所在范围|请求的范围|管理员|official_required|no_official_currency|官方计算链只能/,
  ru: /официальн[а-яё]*\s+област|личн[а-яё]*\s+област|вашей\s+области|запрошенной\s+области|администратор|official_required|no_official_currency|для\s+официальной\s+цепочки/i,
};
const sha = value => createHash('sha256').update(value).digest('hex');
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const check = process.argv.includes('--check');
// --from-openapi regenerates units from the committed openapi/*.json without touching .cache/openapi.
const fromOpenapi = process.argv.includes('--from-openapi');
async function output(path, value) {
  const bytes = typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n';
  if (check) {
    if (await readFile(path, 'utf8') !== bytes) throw new Error(`Generated file differs: ${path}`);
  } else {
    await mkdir(resolve(path, '..'), { recursive: true }); await writeFile(path, bytes);
  }
}
// Keep only public/user operations and their reachable schema graph. Never copy a full service schema.
function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [key, v] of Object.entries(value)) {
    if (key.startsWith('x-') || ['example', 'examples', 'externalDocs'].includes(key)) continue;
    out[key] = key === 'description' && typeof v === 'string'
      ? v.split(/\n#### (?:Usage|用量|Использование|Administrators|管理员|Администраторам)\n/)[0]
      : clean(v);
  }
  return out;
}
const baseline = await read('baselines/api.json');
if (!check && !fromOpenapi) {
  const provenance = await read('.cache/openapi/provenance.json');
  if (provenance.commit !== baseline.commit) throw new Error('API export baseline mismatch');
  for (const locale of locales) {
    const raw = await read(`.cache/openapi/${locale}.json`);
    const eligible = Object.entries(raw.paths).flatMap(([path, methods]) => Object.entries(methods)
      .filter(([, op]) => op['x-cscheap'] && !op['x-cscheap'].hidden &&
        (!op['x-cscheap'].roles.length || op['x-cscheap'].roles.includes('user')))
      .map(([method]) => `${method} ${path}`)).sort();
    if (JSON.stringify(eligible) !== JSON.stringify(operations.map(([m,p]) => `${m} ${p}`).sort()))
      throw new Error('Public API operation set changed; review the documentation scope');
    const paths = {}, billing = {};
    for (const [method, path] of operations) {
      const op = raw.paths[path][method];
      const publicOp = clean(op);
      if (op['x-cscheap'].scoped) {
        publicOp.parameters = (publicOp.parameters ?? []).filter(p => !(p.in === 'query' && p.name === 'scope'));
        if (!publicOp.parameters.length) delete publicOp.parameters;
      }
      (paths[path] ??= {})[method] = publicOp;
      const { credit_cost, premium, recommended_interval_seconds, rate_limit, unit_pricing, roles } = op['x-cscheap'];
      billing[`${method.toUpperCase()} ${path}`] = {
        authentication: roles.length ? 'user-api-key' : 'public', credit_cost, premium,
        recommended_interval_seconds, rate_limit, unit_pricing,
      };
    }
    const schemas = clean(raw.components.schemas);
    const schema = {
      openapi: raw.openapi, info: { title: 'cs.cheap public user API', version: baseline.commit },
      servers: [{ url: 'https://api.cs.cheap' }], paths,
      components: { schemas: closure(paths, schemas), securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', description: 'cs.cheap API key' },
      } },
    };
    const leaked = [];
    (function scan(value, at) {
      if (Array.isArray(value)) value.forEach((v, i) => scan(v, `${at}[${i}]`));
      else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => scan(v, `${at}.${k}`));
      else if (typeof value === 'string' && adminWording[locale].test(value)) leaked.push(at);
    })({ paths: schema.paths, components: schema.components.schemas }, locale);
    if (leaked.length) throw new Error(`Admin-only wording in public ${locale} API reference: ${leaked.slice(0, 5).join(', ')}`);
    await output(`openapi/${locale}.json`, schema);
    await output(`openapi/${locale}.billing.json`, billing);
  }
  await output('openapi/provenance.json', { ...await read('.cache/openapi/provenance.json'),
    files: Object.fromEntries(await Promise.all(locales.map(async l => [l, sha(await readFile(`openapi/${l}.json`))]))) });
}
const provenance = await read('openapi/provenance.json');
if (provenance.commit !== baseline.commit) throw new Error('Regenerate API reference after updating its baseline');
// Unit ownership: the generator owns docId/slug/kind/sources/generated. A generated unit is only its
// item.json; the compiler renders the page from openapi/ (scripts/api-render.mjs), so no reference
// prose is committed. stage/deprecated/workflow belong to the review flow and are preserved verbatim.
// New units start as draft with a deterministic timestamp derived from the API baseline date.
const GENERATED_FIELDS = ['schemaVersion', 'docId', 'slug', 'kind', 'sources', 'generated'];
const initialWorkflow = () => [{ stage: 'draft', by: 'claude-code', at: `${baseline.capturedOn}T00:00:00Z`, note: `generated from api baseline ${baseline.commit.slice(0, 12)}` }];
async function existingItem(path) {
  try { return Item.parse(JSON.parse(await readFile(path, 'utf8'))); } catch (error) { if (error.code === 'ENOENT') return null; throw new Error(`Cannot read ${path}: ${error.message.split('\n')[0]}`); }
}
async function outputItem(dir, generated) {
  const path = `${dir}/item.json`, current = await existingItem(path);
  const merged = { ...generated, stage: current?.stage ?? 'draft', ...(current && 'deprecated' in current ? { deprecated: current.deprecated } : {}), workflow: current?.workflow ?? initialWorkflow() };
  const bytes = serializeItem(merged);
  if (check) {
    if (!current) throw new Error(`Generated unit missing: ${path}`);
    for (const key of GENERATED_FIELDS) if (JSON.stringify(current[key]) !== JSON.stringify(generated[key])) throw new Error(`Generated field ${key} differs: ${path}`);
  } else { await mkdir(dir, { recursive: true }); await writeFile(path, bytes); }
}
for (const locale of locales) {
  const schema = await read(`openapi/${locale}.json`), billing = await read(`openapi/${locale}.billing.json`);
  if (sha(await readFile(`openapi/${locale}.json`)) !== provenance.files[locale]) throw new Error('OpenAPI source digest mismatch');
  const actual = Object.entries(schema.paths).flatMap(([p, ms]) => Object.keys(ms).map(m => `${m} ${p}`)).sort();
  if (JSON.stringify(actual) !== JSON.stringify(operations.map(([m,p]) => `${m} ${p}`).sort())) throw new Error('Unexpected public operation');
  await output(`assets/openapi-${locale}.json`, await readFile(`openapi/${locale}.json`, 'utf8'));
  for (const [method, path, suffix] of operations) {
    const slug = `api/reference/${suffix}`, docId = slug.replaceAll('/', '.'), dir = `content/${slug}`;
    renderOperation({ locale, schema, billing, method, path }); // every operation must render in every locale
    if (locale === 'en') await outputItem(dir, { schemaVersion: 3, docId, slug, kind: 'reference', sources: ['api'], generated: true });
    if (!check) await rm(`${dir}/${LOCALE_FILES[locale]}`, { force: true });
  }
}
function structural(value) {
  if(Array.isArray(value))return value.map(structural);
  if(!value||typeof value!=='object')return value;
  return Object.fromEntries(Object.keys(value).sort().filter(k=>!(['description','summary','title'].includes(k)&&typeof value[k]==='string')).map(k=>[k,structural(value[k])]));
}
const englishShape=JSON.stringify(structural(await read('openapi/en.json')));
for(const locale of locales.slice(1))if(JSON.stringify(structural(await read(`openapi/${locale}.json`)))!==englishShape)throw new Error(`Localized API structure differs: ${locale}`);
console.log(`API reference ${check?'verified':'generated'}: ${operations.length} operations × ${locales.length} locales`);
