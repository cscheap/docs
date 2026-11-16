// Writing rules (docs/architecture/writing-guide.md): the machine-checkable subset, per locale.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lint } from '../scripts/style.mjs';

const file = (description, body, title = 'Title') => `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n---\n\n${body}\n`;
const messages = (locale, text) => lint(locale, text).map(p => p.message);

test('clean pages pass in every locale', () => {
  assert.deepEqual(lint('en', file('Query one item and read its quotes.', '## Send a request\n\nCall `GET /prices`, then read `data.markets`.')), []);
  assert.deepEqual(lint('zh-CN', file('查询一件饰品并读取报价。', '## 发送请求\n\n调用 `GET /prices`，读取 100 条（部分字段）。\n\n| 状态 | 处理 |\n| --- | --- |\n| `404` | 检查名称。 |', '查询饰品')), []);
  assert.deepEqual(lint('ru', file('Запросите один предмет и прочитайте котировки.', '## Отправьте запрос\n\nПоле `ask` — это «лот на продажу».', 'Запрос')), []);
});

test('frontmatter rules', () => {
  assert.ok(messages('en', file('Call GET /prices', '## A\n\nText.')).includes('description must be one sentence ending with a full stop'));
  assert.ok(messages('en', file('Call the price endpoint with a name.', '## A\n\nCall the price endpoint with a name. Then wait.')).includes('description must not repeat a body sentence'));
  assert.ok(messages('en', file('Fine sentence here.', '## A\n\nText.', 'Title.')).includes('title must not end with punctuation'));
  assert.ok(messages('zh-CN', file('好的。', '## 标题\n\n正文。', '一'.repeat(21))).some(m => m.startsWith('title is longer')));
});

test('punctuation rules', () => {
  assert.ok(messages('en', file('Fine sentence here.', '## A\n\nOne thing; another thing.')).includes('no semicolons; split the sentence'));
  assert.ok(messages('en', file('Fine sentence here.', '## A\n\nA value — explained.')).includes('no em or en dashes'));
  assert.ok(messages('zh-CN', file('好的句子。', '## 标题\n\n调用API读取。', '标题')).some(m => m.startsWith('add a space')));
  assert.ok(messages('zh-CN', file('好的句子。', '## 标题\n\n调用`GET /me`读取。', '标题')).some(m => m.startsWith('add a space')));
  assert.ok(messages('zh-CN', file('好的句子。', '## 标题\n\n第一,第二。', '标题')).some(m => m.startsWith('use full-width')));
  assert.ok(messages('ru', file('Хорошее предложение.', '## Раздел\n\nПоле "ask" важно.', 'Раздел')).includes('use «» quotation marks'));
});

test('code is never checked and headings are constrained', () => {
  assert.deepEqual(lint('en', file('Fine sentence here.', '## A\n\n```bash\necho "a; b" -> c\n```\n\nUse `a;b`.')), []);
  assert.ok(messages('en', file('Fine sentence here.', '# Top\n\nText.')).includes('use only level 2 and level 3 headings'));
  assert.ok(messages('en', file('Fine sentence here.', '## Why?\n\nText.')).includes('heading must not end with punctuation'));
});
