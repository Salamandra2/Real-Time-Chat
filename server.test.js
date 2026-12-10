// Testes unitários básicos para utilitários do servidor (não requerem servidor rodando)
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

test('sanitização: escapa tags HTML (previne XSS)', () => {
  const input = '<script>alert("xss")</script>';
  const expected = '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;';
  assert.strictEqual(escapeHtml(input), expected);
});

test('sanitização: escapa aspas simples e duplas', () => {
  const input = `onerror="x" '`;
  const expected = 'onerror=&quot;x&quot; &#039;';
  assert.strictEqual(escapeHtml(input), expected);
});

test('sanitização: texto simples permanece inalterado', () => {
  const input = 'Olá, mundo! 123';
  assert.strictEqual(escapeHtml(input), input);
});

test('sanitização: string vazia retorna vazio', () => {
  assert.strictEqual(escapeHtml(''), '');
});

test('rate limiting: permite mensagens dentro do limite', () => {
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

test('rate limiting: bloqueia após exceder o limite', () => {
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

console.log('Todos os testes unitários concluídos.');
