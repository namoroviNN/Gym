/* Автоматический поиск ошибок: npm run lint.
   Части src/ живут в одной общей области видимости, поэтому проверяется склеенный из них app.jsx, а в отчёте указана часть и строка (lint.mjs). */
import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

const common = {
  ...js.configs.recommended.rules,
  /* пустой catch у нас намеренный: сбой хранилища или буфера обмена не должен ломать экран */
  'no-empty': ['error', { allowEmptyCatch: true }],
  /* имена аргументов и поля, вынутые из объекта ради остатка, оставляем: они объясняют код */
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true, varsIgnorePattern: '^_' }],
  'no-control-regex': 'off',
  'no-irregular-whitespace': ['error', { skipRegExps: true }],
  'no-useless-assignment': 'off',
  'no-implied-eval': 'error',
  'no-eval': 'error',
  'no-new-func': 'error',
  'no-script-url': 'error'
};

export default [
  {
    files: ['app.jsx'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', parserOptions: { ecmaFeatures: { jsx: true } }, globals: { ...globals.browser, React: 'readonly', ReactDOM: 'readonly' } },
    plugins: { 'react-hooks': hooks },
    /* exhaustive-deps не включаем: зависимости эффектов здесь выбраны вручную, чтобы таймеры не перезапускались */
    rules: { ...common, 'react-hooks/rules-of-hooks': 'error' }
  },
  { files: ['sw.js'], languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: globals.serviceworker }, rules: common },
  { files: ['*.mjs', 'tests/**/*.mjs', 'e2e/**/*.mjs', 'share-card/**/*.mjs'], languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.node, ...globals.browser } }, rules: { ...common, 'no-new-func': 'off', 'no-implied-eval': 'off' } }
];
