// Writing-rule checks for every unit under content/ (docs/architecture/writing-guide.md, sections 2 and 4).
// Only rules a machine can decide without judgement live here. Structure, links and translation digests
// are checked by the pipeline's `validate`, not here.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'yaml';

const LOCALE_FILES = Object.freeze({ en: 'en.mdx', 'zh-CN': 'zh-CN.mdx', ru: 'ru.mdx' });

function splitFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error('Missing frontmatter');
  return { yaml: match[1], body: match[2] };
}

const LIMITS = { en: { title: 60, description: 160 }, 'zh-CN': { title: 20, description: 80 }, ru: { title: 60, description: 160 } };
const HAN = '\\p{Script=Han}';
const FULLWIDTH = '，。：；？！（）、“”‘’';
// Inline code is replaced by a Latin token so the spacing rule treats it like an English word.
const CODE = 'C0DE';

/** Markdown reduced to the prose a reader sees: no fences, link targets, emphasis markers or code text. */
export function proseLines(body) {
  const out = [];
  let fenced = false;
  for (const [index, raw] of body.split('\n').entries()) {
    if (/^\s*(```|~~~)/.test(raw)) { fenced = !fenced; continue; }
    if (fenced || /^\s*\|?[\s:|-]+\|?\s*$/.test(raw) && raw.includes('-')) continue;
    const text = raw
      .replace(/`[^`\n]+`/g, CODE)
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<\/?Callout[^>]*>/g, '')
      .replace(/\*\*|__/g, '')
      .replace(/\s*\|\s*/g, '|');
    out.push({ line: index + 1, raw, text });
  }
  return out;
}

const plain = text => text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').replace(/\s+/g, ' ').trim();

const RULES = [
  { locales: ['en', 'zh-CN', 'ru'], pattern: /[!！]/u, message: 'no exclamation marks' },
  { locales: ['en', 'zh-CN', 'ru'], pattern: /…|\.\.\./u, message: 'no ellipsis' },
  { locales: ['en', 'zh-CN', 'ru'], pattern: /[→←⇒]|->/u, message: 'no arrows; use numbered steps or words' },
  { locales: ['en', 'zh-CN', 'ru'], pattern: /[;；]/u, message: 'no semicolons; split the sentence' },
  { locales: ['en'], pattern: /[—–]/u, message: 'no em or en dashes' },
  { locales: ['en'], pattern: /[“”‘’]/u, message: 'use straight quotation marks' },
  { locales: ['ru'], pattern: /["“”]/u, message: 'use «» quotation marks' },
  { locales: ['zh-CN'], pattern: /—/u, message: 'no dashes; use parentheses or a new sentence' },
  { locales: ['zh-CN'], pattern: /[「」『』]/u, message: 'use “” quotation marks' },
  { locales: ['zh-CN'], pattern: new RegExp(`${HAN}[,:?()]|[,:?()]${HAN}`, 'u'), message: 'use full-width punctuation next to Chinese text' },
  { locales: ['zh-CN'], pattern: new RegExp(`${HAN}[A-Za-z0-9]|[A-Za-z0-9%]${HAN}`, 'u'), message: 'add a space between Chinese and Latin text, digits or code' },
  { locales: ['zh-CN'], pattern: new RegExp(` [${FULLWIDTH}]|[${FULLWIDTH}] `, 'u'), message: 'no space next to full-width punctuation' },
];

/** Returns [{ line, message }] for one locale file; line 0 means frontmatter. */
export function lint(locale, fileText) {
  const { yaml, body } = splitFrontmatter(fileText);
  const meta = parse(yaml);
  const problems = [];
  const limits = LIMITS[locale];
  const add = (line, message) => problems.push({ line, message });
  const title = String(meta.title ?? ''), description = String(meta.description ?? '');
  if ([...title].length > limits.title) add(0, `title is longer than ${limits.title} characters`);
  if (/[.。:：!！?？,，;；]$/u.test(title)) add(0, 'title must not end with punctuation');
  if ([...description].length > limits.description) add(0, `description is longer than ${limits.description} characters`);
  if (!/[.。]$/u.test(description)) add(0, 'description must be one sentence ending with a full stop');
  const offset = fileText.length - body.length ? fileText.slice(0, fileText.length - body.length).split('\n').length - 1 : 0;
  const lines = proseLines(body).map(l => ({ ...l, line: l.line + offset }));
  const bodyPlain = lines.map(l => plain(l.raw)).join(' ');
  if (description.length > 12 && bodyPlain.includes(plain(description))) add(0, 'description must not repeat a body sentence');
  for (const { text } of [{ text: title }, { text: description }])
    for (const rule of RULES) if (rule.locales.includes(locale) && rule.pattern.test(text)) add(0, `frontmatter: ${rule.message}`);
  for (const { line, text } of lines) {
    const heading = text.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      if (heading[1].length === 1 || heading[1].length > 3) add(line, 'use only level 2 and level 3 headings');
      if (/[.。:：!！?？,，;；]$/u.test(heading[2].trim())) add(line, 'heading must not end with punctuation');
      if (/\]\(/.test(lines.find(l => l.line === line).raw)) add(line, 'heading must not contain a link');
    }
    for (const rule of RULES) if (rule.locales.includes(locale) && rule.pattern.test(text)) add(line, rule.message);
  }
  return problems;
}

async function units(root) {
  const found = [];
  async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    if (entries.some(e => e.name === 'item.json')) { found.push(dir); return; }
    for (const entry of entries) if (entry.isDirectory()) await walk(join(dir, entry.name));
  }
  await walk(root);
  return found.sort();
}

export async function lintRepository(root = 'content') {
  const problems = [];
  for (const dir of await units(root)) {
    const files = new Set(await readdir(dir));
    // A missing translation is allowed by the contract (that locale is simply not published).
    for (const [locale, name] of Object.entries(LOCALE_FILES)) {
      if (!files.has(name)) continue;
      const path = join(dir, name);
      for (const problem of lint(locale, await readFile(path, 'utf8'))) problems.push({ path, ...problem });
    }
  }
  return problems;
}

if (import.meta.filename === process.argv[1]) {
  const problems = await lintRepository();
  for (const { path, line, message } of problems) console.error(`${path}${line ? `:${line}` : ''}: ${message}`);
  if (problems.length) { console.error(`${problems.length} writing-rule problems`); process.exitCode = 1; }
  else console.log('Writing rules: no problems');
}
