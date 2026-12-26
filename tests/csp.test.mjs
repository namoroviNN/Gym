// Запрет чужого кода: если отпечаток встроенного скрипта не совпадёт, сайт не запустится.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const policy = html => /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html)?.[1] ?? '';

test('у каждого встроенного скрипта страницы есть верный отпечаток', () => {
  const html = read('index.html'), csp = policy(html), scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length >= 5);
  for (const [, code] of scripts) assert.ok(csp.includes("'sha256-" + createHash('sha256').update(code).digest('base64') + "'"), code.slice(0, 80));
  const src = /script-src ([^;]*)/.exec(csp)[1];
  assert.doesNotMatch(src, /unsafe|https?:|\*/);
  assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('<script'));
});

test('страницы политики и условий скриптов не выполняют', () => {
  for (const f of ['privacy.html', 'terms.html']) { assert.match(policy(read(f)), /default-src 'none'/); assert.doesNotMatch(policy(read(f)), /script-src/); assert.doesNotMatch(read(f), /<script/); }
});
