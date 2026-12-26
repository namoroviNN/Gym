/* npm run lint: проверяет src/ как одно целое и показывает, в какой части и строке ошибка */
import fs from 'node:fs';
import { ESLint } from 'eslint';

const parts = fs.readdirSync('src').filter(f => f.endsWith('.jsx')).sort().map(f => [f, fs.readFileSync('src/' + f, 'utf8').replace(/\r\n/g, '\n')]);
const where = [];
for (const [f, s] of parts) for (let i = 1; i < s.split('\n').length; i++) where.push('src/' + f + ':' + i);

const eslint = new ESLint();
const results = [
  ...await eslint.lintText(parts.map(p => p[1]).join(''), { filePath: 'app.jsx' }),
  ...await eslint.lintFiles(['sw.js', '*.mjs', 'tests', 'e2e', 'share-card'])
];
let bad = 0;
for (const r of results) for (const m of r.messages) {
  bad++;
  const app = r.filePath.endsWith('app.jsx');
  console.error((app ? where[m.line - 1] || 'src' : r.filePath.replace(process.cwd() + '/', '') + ':' + m.line) + ':' + m.column + '  ' + m.message + '  [' + m.ruleId + ']');
}
console.log(bad ? 'Найдено ошибок: ' + bad : 'Ошибок нет');
process.exitCode = bad ? 1 : 0;
