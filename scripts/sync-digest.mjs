// Stamps the translations of the given units with the digest of their current en.mdx.
// Run it only after the translations have been brought in line with the English text.
// Usage: node scripts/sync-digest.mjs content/<section>/<page> [...]
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'yaml';
import { serializeLocaleFile, sourceDigestOf, splitFrontmatter, LOCALE_FILES } from './unit.mjs';

for (const dir of process.argv.slice(2)) {
  const sourceDigest = sourceDigestOf(await readFile(join(dir, LOCALE_FILES.en), 'utf8'));
  for (const locale of ['zh-CN', 'ru']) {
    const path = join(dir, LOCALE_FILES[locale]);
    const { yaml, body } = splitFrontmatter(await readFile(path, 'utf8'));
    const { title, description } = parse(yaml);
    await writeFile(path, serializeLocaleFile({ title, description, sourceDigest }, body));
  }
  console.log(`${dir}: ${sourceDigest}`);
}
