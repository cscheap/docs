// Renders one public API operation to page markdown, straight from the pinned OpenAPI projection in
// openapi/. The compiler calls this for `generated: true` units, so no reference prose lives in Git.
export const operations = [
  ['get', '/prices', 'prices/get-price'], ['post', '/prices/batch', 'prices/batch-prices'],
  ['get', '/prices/export', 'prices/export-prices'], ['get', '/market-hash-names', 'items/list-market-hash-names'],
  ['get', '/websites', 'markets/list-markets'],
  ['get', '/websites/{code}', 'markets/get-market'], ['get', '/websites/{code}/fee-schedule', 'markets/get-fees'],
  ['get', '/currencies', 'currencies/list-currencies'], ['get', '/currencies/{currency_id}', 'currencies/get-currency'],
  ['get', '/me', 'account/get-account'], ['get', '/config', 'platform/get-config'],
  ['get', '/endpoints', 'platform/list-endpoints'], ['get', '/health', 'platform/get-health'],
  ['get', '/status', 'platform/get-status'],
  ['get', '/fee-workspace', 'fees/get-fee-workspace'],
  ['get', '/calculation-chains', 'calculation-chains/list-chains'],
  ['post', '/calculation-chains', 'calculation-chains/create-chain'],
  ['get', '/calculation-chains/search', 'calculation-chains/search-chains'],
  ['post', '/calculation-chains/validate', 'calculation-chains/validate-chain'],
  ['post', '/calculation-chains/preview', 'calculation-chains/preview-chain'],
  ['get', '/calculation-chains/{calculation_chain_id}', 'calculation-chains/get-chain'],
  ['put', '/calculation-chains/{calculation_chain_id}', 'calculation-chains/update-chain'],
  ['post', '/calculation-chains/{calculation_chain_id}/deprecate', 'calculation-chains/deprecate-chain'],
  ['get', '/calculation-chains/{calculation_chain_id}/events', 'calculation-chains/list-chain-events'],
  ['post', '/calculation-chains/{calculation_chain_id}/fork', 'calculation-chains/fork-chain'],
  ['get', '/calculation-chains/{calculation_chain_id}/revisions', 'calculation-chains/list-chain-revisions'],
  ['get', '/calculation-chains/{calculation_chain_id}/revisions/{revision}', 'calculation-chains/get-chain-revision'],
  ['get', '/fee-operators', 'fee-operators/list-fee-operators'],
  ['post', '/fee-operators', 'fee-operators/create-fee-operator'],
  ['get', '/fee-operators/{op_id}', 'fee-operators/get-fee-operator'],
  ['put', '/fee-operators/{op_id}', 'fee-operators/update-fee-operator'],
  ['delete', '/fee-operators/{op_id}', 'fee-operators/delete-fee-operator'],
  ['post', '/fee-operators/{op_id}/fork', 'fee-operators/fork-fee-operator'],
  ['get', '/fee-operators/{op_id}/revisions', 'fee-operators/list-fee-operator-revisions'],
  ['get', '/convert-operators', 'convert-operators/list-convert-operators'],
  ['post', '/convert-operators', 'convert-operators/create-convert-operator'],
  ['get', '/convert-operators/{op_id}', 'convert-operators/get-convert-operator'],
  ['put', '/convert-operators/{op_id}', 'convert-operators/update-convert-operator'],
  ['delete', '/convert-operators/{op_id}', 'convert-operators/delete-convert-operator'],
  ['post', '/convert-operators/{op_id}/fork', 'convert-operators/fork-convert-operator'],
  ['get', '/convert-operators/{op_id}/revisions', 'convert-operators/list-convert-operator-revisions'],
  ['get', '/convert-operator-groups', 'convert-groups/list-convert-groups'],
  ['post', '/convert-operator-groups', 'convert-groups/create-convert-group'],
  ['get', '/convert-operator-groups/{op_id}', 'convert-groups/get-convert-group'],
  ['put', '/convert-operator-groups/{op_id}', 'convert-groups/update-convert-group'],
  ['delete', '/convert-operator-groups/{op_id}', 'convert-groups/delete-convert-group'],
  ['post', '/convert-operator-groups/{op_id}/fork', 'convert-groups/fork-convert-group'],
  ['get', '/convert-operator-groups/{op_id}/revisions', 'convert-groups/list-convert-group-revisions'],
  ['get', '/website-calculation-chain-bindings', 'bindings/list-bindings'],
  ['put', '/website-calculation-chain-bindings/{website_code}/{purpose}', 'bindings/set-binding'],
  ['delete', '/website-calculation-chain-bindings/{website_code}/{purpose}', 'bindings/reset-binding'],
  ['get', '/me/currencies', 'my-currencies/list-my-currencies'],
  ['post', '/me/currencies', 'my-currencies/create-my-currency'],
  ['get', '/me/currencies/{code}', 'my-currencies/get-my-currency'],
  ['put', '/me/currencies/{code}', 'my-currencies/update-my-currency'],
  ['delete', '/me/currencies/{code}', 'my-currencies/delete-my-currency'],
];
export const REFERENCE_PREFIX = 'api/reference/';
export const operationFor = slug => operations.find(([, , suffix]) => `${REFERENCE_PREFIX}${suffix}` === slug);

const LABELS = {
  en: {
    usage: 'Usage', authentication: 'Authentication', apiKey: 'API key required', publicAccess: 'No authentication',
    cost: 'Credit cost', perRequest: n => `${n} per request`, perUnit: (n, size) => `${n} per started block of ${size} items`,
    rateLimit: 'Rate limit', rate: (n, s) => `${n} requests per ${s} seconds`, interval: 'Recommended interval', seconds: n => `${n} seconds`,
    parameters: 'Parameters', body: 'Request body', responses: 'Responses', models: 'Models',
    name: 'Name', location: 'In', type: 'Type', required: 'Required', description: 'Description', status: 'Status', schema: 'Schema', field: 'Field',
    yes: 'Yes', no: 'No', none: 'None', free: 'Free', arrayOf: t => `array of ${t}`, or: ' or ', oneOf: 'One of: ', defaultValue: 'Default: ', values: 'Values: ', gap: ' ',
    download: 'Download the public OpenAPI schema',
  },
  'zh-CN': {
    usage: '用量', authentication: '认证', apiKey: '需要 API 密钥', publicAccess: '无需认证',
    cost: '点数费用', perRequest: n => `每次请求 ${n} 点`, perUnit: (n, size) => `每 ${size} 件饰品 ${n} 点，不足 ${size} 件按 ${size} 件计`,
    rateLimit: '速率限制', rate: (n, s) => `每 ${s} 秒 ${n} 次请求`, interval: '建议间隔', seconds: n => `${n} 秒`,
    parameters: '参数', body: '请求体', responses: '响应', models: '模型',
    name: '名称', location: '位置', type: '类型', required: '必填', description: '说明', status: '状态', schema: '结构', field: '字段',
    yes: '是', no: '否', none: '无', free: '免费', arrayOf: t => `${t} 数组`, or: ' 或 ', oneOf: '以下之一：', defaultValue: '默认值：', values: '可选值：', gap: '',
    download: '下载公开 OpenAPI schema',
  },
  ru: {
    usage: 'Использование', authentication: 'Аутентификация', apiKey: 'Нужен API-ключ', publicAccess: 'Без аутентификации',
    cost: 'Стоимость в кредитах', perRequest: n => `${n} за запрос`, perUnit: (n, size) => `${n} за каждый начатый блок из ${size} предметов`,
    rateLimit: 'Ограничение частоты', rate: (n, s) => `${n} запросов за ${s} секунд`, interval: 'Рекомендуемый интервал', seconds: n => `${n} секунд`,
    parameters: 'Параметры', body: 'Тело запроса', responses: 'Ответы', models: 'Модели',
    name: 'Имя', location: 'Где', type: 'Тип', required: 'Обязательный', description: 'Описание', status: 'Статус', schema: 'Схема', field: 'Поле',
    yes: 'Да', no: 'Нет', none: 'Нет', free: 'Бесплатно', arrayOf: t => `массив ${t}`, or: ' или ', oneOf: 'Одно из: ', defaultValue: 'По умолчанию: ', values: 'Значения: ', gap: ' ',
    download: 'Скачать публичную схему OpenAPI',
  },
};

// Table cells are one line of MDX: escape cell separators everywhere and MDX syntax outside code spans.
const cell = text => String(text ?? '').replace(/\s*\n\s*/g, ' ').trim()
  .split(/(`[^`]*`)/).map((part, i) => i % 2 ? part : part.replace(/[{}<>]/g, '\\$&')).join('').replace(/\|/g, '\\|');
const code = value => `\`${String(value).replace(/\|/g, '\\|')}\``;
const refName = ref => ref.split('/').at(-1);

function references(value, found = new Set()) {
  if (Array.isArray(value)) value.forEach(v => references(v, found));
  else if (value && typeof value === 'object') {
    if (value.$ref) {
      if (!value.$ref.startsWith('#/components/schemas/')) throw new Error('Unexpected external schema reference');
      found.add(refName(value.$ref));
    }
    Object.values(value).forEach(v => references(v, found));
  }
  return found;
}
/** Schemas reachable from a value, by name, sorted. */
export function closure(value, schemas) {
  const needed = references(value);
  for (const key of needed) {
    if (!schemas[key]) throw new Error(`Missing API schema ${key}`);
    references(schemas[key], needed);
  }
  return Object.fromEntries([...needed].sort().map(k => [k, schemas[k]]));
}

function typeOf(schema, l) {
  if (!schema) return '';
  if (schema.$ref) return `[${code(refName(schema.$ref))}](#${anchor(refName(schema.$ref))})`;
  const variants = schema.anyOf ?? schema.oneOf;
  if (variants) return variants.map(v => typeOf(v, l)).join(l.or);
  if (schema.const !== undefined) return code(JSON.stringify(schema.const));
  if (schema.type === 'array') return l.arrayOf(typeOf(schema.items, l) || 'any');
  if (schema.type) return schema.format ? `${schema.type} (${schema.format})` : schema.type;
  return 'any';
}
// Constraints the schema already states; rendered next to the description so prose never repeats them.
function constraints(schema, l) {
  const out = [];
  const inner = (schema.anyOf ?? schema.oneOf)?.find(v => v.type !== 'null') ?? schema;
  const target = inner.type === 'array' && inner.items ? inner.items : inner;
  const values = target.enum ?? inner.enum;
  if (values) out.push(`${l.values}${values.map(v => code(v)).join(', ')}`);
  if (schema.default !== undefined && schema.default !== null) out.push(`${l.defaultValue}${code(typeof schema.default === 'string' ? schema.default : JSON.stringify(schema.default))}`);
  return out;
}
// Constraints end with a full stop of their own so they read as sentences after the description.
const stop = l => l.gap ? '.' : '。';
const withConstraints = (text, schema, l) => [cell(text), ...constraints(schema, l).map(c => c + stop(l))].filter(Boolean).join(l.gap);
const describe = (schema, l) => withConstraints(schema.description, schema, l);
// GitHub-slugger form of a heading that is a single code span.
const anchor = name => name.toLowerCase().replace(/[^a-z0-9 _-]/g, '').replace(/ /g, '-');
const table = (head, rows) => rows.length ? `| ${head.join(' | ')} |\n| ${head.map(() => '---').join(' | ')} |\n${rows.map(r => `| ${r.join(' | ')} |`).join('\n')}\n` : '';

function fields(schema, l) {
  const required = new Set(schema.required ?? []);
  return table([l.field, l.type, l.required, l.description], Object.entries(schema.properties ?? {})
    .map(([name, s]) => [code(name), typeOf(s, l), required.has(name) ? l.yes : l.no, describe(s, l)]));
}
function model(name, schema, l) {
  const lines = [`### ${code(name)}`, ''];
  if (schema.description) lines.push(cell(schema.description), '');
  if (schema.properties) lines.push(fields(schema, l));
  else lines.push(withConstraints(typeOf(schema, l), schema, l), '');
  return lines.join('\n');
}
function usage(billing, l) {
  const { authentication, credit_cost: cost, rate_limit: limit, recommended_interval_seconds: interval, unit_pricing: unit } = billing;
  const rows = [[l.authentication, authentication === 'public' ? l.publicAccess : l.apiKey]];
  rows.push([l.cost, !cost ? l.free : unit ? l.perUnit(cost, unit.unit_size) : l.perRequest(cost)]);
  if (limit) rows.push([l.rateLimit, l.rate(limit.max_requests, limit.window_seconds)]);
  if (interval) rows.push([l.interval, l.seconds(interval)]);
  return table([l.name, l.description], rows);
}
// First sentence of the description; falls back to the summary when there is none.
function lead(op) {
  const first = (op.description ?? '').replace(/\*\*/g, '').split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim();
  const sentence = first.replace(/`/g, '').match(/^.*?(?:。|\.(?=\s|$))/u)?.[0] ?? '';
  return sentence && sentence.length <= 400 ? sentence : `${op.summary}.`;
}

export function renderOperation({ locale, schema, billing, method, path }) {
  const l = LABELS[locale];
  const op = schema.paths[path]?.[method];
  if (!op) throw new Error(`Operation missing from the ${locale} OpenAPI projection: ${method.toUpperCase()} ${path}`);
  const key = `${method.toUpperCase()} ${path}`;
  if (!billing[key]) throw new Error(`Usage facts missing for ${key}`);
  const schemas = schema.components.schemas;
  const parts = [`\`${key}\``, '', (op.description ?? op.summary).trim(), '', `## ${l.usage}`, '', usage(billing[key], l)];
  if (op.parameters?.length) parts.push(`## ${l.parameters}`, '', table([l.name, l.location, l.type, l.required, l.description],
    op.parameters.map(p => [code(p.name), p.in, typeOf(p.schema, l), p.required ? l.yes : l.no, withConstraints(p.description ?? p.schema?.description, p.schema ?? {}, l)])));
  const bodySchema = op.requestBody?.content?.['application/json']?.schema;
  if (bodySchema) {
    const resolved = bodySchema.$ref ? schemas[refName(bodySchema.$ref)] : bodySchema;
    parts.push(`## ${l.body}`, '', resolved?.properties ? fields(resolved, l) : `${typeOf(bodySchema, l)}\n`);
  }
  parts.push(`## ${l.responses}`, '', table([l.status, l.description, l.schema], Object.entries(op.responses).map(([status, r]) => {
    const s = Object.values(r.content ?? {})[0]?.schema;
    return [code(status), cell(r.description), s ? typeOf(s, l) : l.none];
  })));
  // The request body model is already expanded above; everything else reachable is listed once.
  const models = closure({ parameters: op.parameters, responses: op.responses, body: bodySchema?.$ref ? schemas[refName(bodySchema.$ref)] : bodySchema }, schemas);
  if (Object.keys(models).length) parts.push(`## ${l.models}`, '', ...Object.entries(models).map(([name, s]) => model(name, s, l)));
  parts.push(`[${l.download}](/assets/openapi-${locale}.json)`, '');
  // Models repeat across operations, so the compiler leaves that section out of the search index.
  return { title: op.summary, description: lead(op), body: parts.join('\n'), unindexedHeading: l.models };
}
