import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { parse } from 'yaml';

const read = path => readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));
const { locales, defaultLocale } = json('site.json');
const units = globSync('content/**/item.json').map(path => ({
  ...json(path),
  dir: dirname(path),
}));

test('published translations keep working examples and link to the same tasks', () => {
  const sources = json('notes/unit-sources.json');
  for (const { id, stage, dir } of units) {
    if (stage !== 'published') continue;
    assert.ok(sources[id]?.length, id);
    const inspect = locale => {
      const path = join(dir, locale + '.mdx');
      const text = read(path);
      const examples = [...text.matchAll(/^```[^\n]*\n[\s\S]*?^```$/gm)].map(m => m[0]);
      const links = [...text.matchAll(/\]\((ref:[^)]*|https:\/\/cs\.cheap\/[^)]*)\)/g)]
        .map(([, url]) => {
          if (url.startsWith('ref:')) return url;
          const prefix = 'https://cs.cheap/' + locale + '/';
          assert.ok(url.startsWith(prefix), path + ': ' + url);
          return url.slice(prefix.length);
        });
      return { examples, targets: [...new Set(links)].sort() };
    };
    const source = inspect(defaultLocale);
    for (const locale of locales.filter(l => l !== defaultLocale)) {
      assert.deepEqual(inspect(locale), source, id + ' / ' + locale);
    }
  }
});

test('legacy documentation links lead directly to the same task in each locale', () => {
  const redirects = json('redirects.json').redirects;
  const paths = new Set(units.filter(u => u.stage === 'published').map(u => u.slug));
  const byPath = new Map(redirects.map(r => [r.from, r]));
  assert.equal(byPath.size, redirects.length);
  const targets = new Map([
    ['get-started/introduction', ''],
    ['get-started/first-request', '/api/overview'],
    ['get-started/read-price-data', '/tools/price-lookup'],
  ]);
  for (const { from, to, locale } of redirects) {
    const root = '/' + locale + '/docs';
    assert.ok(from.startsWith(root + '/'), from);
    assert.ok(to === root || (to.startsWith(root + '/') && paths.has(to.slice(root.length + 1))), to);
    assert.ok(!byPath.has(to), 'redirect chain from ' + from);
    const slug = from.slice(root.length + 1);
    if (!targets.has(slug)) targets.set(slug, to.slice(root.length));
  }
  for (const [slug, target] of targets) {
    for (const locale of locales) {
      const root = '/' + locale + '/docs';
      const from = root + '/' + slug;
      const entry = byPath.get(from);
      assert.equal(entry?.status, 308, from);
      assert.equal(entry.to, root + target, from);
    }
  }
});

test('published pages keep distinct, localized search titles and descriptions', () => {
  for (const locale of locales) {
    const seen = new Map();
    for (const { id, stage, dir } of units) {
      if (stage !== 'published') continue;
      const file = join(dir, locale + '.mdx');
      if (!existsSync(file)) continue;
      const text = read(file);
      const { seoTitle, title, description } = parse(text.split(/^---$/m)[1]);
      for (const value of [seoTitle ?? title, description]) {
        const key = value?.trim().toLocaleLowerCase(locale).replace(/\s+/g, ' ');
        assert.ok(key, file);
        assert.ok(!seen.has(key), locale + ': ' + seen.get(key) + ' / ' + id + ' share ' + value);
        seen.set(key, id);
      }
    }
  }
});
