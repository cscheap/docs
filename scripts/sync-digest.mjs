// Stamps the translations of the given units with the digest of their current en.mdx: the sha256 of the
// whole file (frontmatter included), 64 lowercase hex characters, no prefix (pipeline contract §1.3).
// Run it only after the translations have been brought in line with the English text.
// Only the sourceDigest line changes; the rest of each translation is kept byte for byte.
// Usage: node scripts/sync-digest.mjs content/<section>/<page> [...]
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

if (process.argv.length < 3) {
  console.error('Usage: node scripts/sync-digest.mjs content/<section>/<page> [...]');
  process.exit(2);
}
for (const dir of process.argv.slice(2)) {
  const sourceDigest = createHash('sha256').update(await readFile(join(dir, 'en.mdx'))).digest('hex');
  const translations = (await readdir(dir)).filter((name) => name.endsWith('.mdx') && name !== 'en.mdx').sort();
  for (const name of translations) {
    const path = join(dir, name);
    const text = await readFile(path, 'utf8');
    const match = text.match(/^---\n([\s\S]*?)\n---\n/);
    if (!match) throw new Error(`${path}: missing frontmatter`);
    const lines = match[1].split('\n').filter((line) => !line.startsWith('sourceDigest:'));
    lines.push(`sourceDigest: ${JSON.stringify(sourceDigest)}`);
    await writeFile(path, `---\n${lines.join('\n')}\n---\n${text.slice(match[0].length)}`);
  }
  console.log(`${dir}: ${sourceDigest} (${translations.join(', ') || 'no translations'})`);
}
