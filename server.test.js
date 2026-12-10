// Basic unit tests for server utilities (no server required)
const test = require('node:test');
const assert = require('node:assert/strict');

function escapeHtml(text) {
  if (typeof text !== 'string') return String(text);
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

test('sanitization: escape HTML tags (prevent XSS)', () => {
  const input = '<script>alert("xss")</script>';
  const expected = '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;';
  assert.strictEqual(escapeHtml(input), expected);
});

test('sanitization: escape single and double quotes', () => {
  const input = `onerror="x" '`;
  const expected = 'onerror=&quot;x&quot; &#039;';
  assert.strictEqual(escapeHtml(input), expected);
});

test('sanitization: plain text remains unchanged', () => {
  const input = 'Hello, world! 123';
  assert.strictEqual(escapeHtml(input), input);
});

test('sanitization: empty string returns empty', () => {
  assert.strictEqual(escapeHtml(''), '');
});

test('rate limiting: allows messages within the limit', () => {
  const windowMs = 10000;
  const max = 30;
  const map = new Map();
  const now = Date.now();

  function check(key) {
    let record = map.get(key) || { count: 0, resetAt: now + windowMs };
    if (now > record.resetAt) record = { count: 0, resetAt: now + windowMs };
    record.count += 1;
    map.set(key, record);
    return record.count <= max;
  }

  let allowed = 0;
  for (let i = 0; i < max; i++) {
    if (check('127.0.0.1')) allowed++;
  }
  assert.strictEqual(allowed, max);
});

test('rate limiting: blocks after exceeding the limit', () => {
  const windowMs = 10000;
  const max = 5;
  const map = new Map();
  const now = Date.now();

  function check(key) {
    let record = map.get(key) || { count: 0, resetAt: now + windowMs };
    if (now > record.resetAt) record = { count: 0, resetAt: now + windowMs };
    record.count += 1;
    map.set(key, record);
    return record.count <= max;
  }

  let allowed = 0;
  for (let i = 0; i < 10; i++) {
    if (check('127.0.0.1')) allowed++;
  }
  assert.strictEqual(allowed, max);
});

console.log('All unit tests completed.');
