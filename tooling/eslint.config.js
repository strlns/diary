import js from '@eslint/js';
import ts from 'typescript-eslint';

export default ts.config(js.configs.recommended, ...ts.configs.recommended, {
  files: ['frontend/**/*.{ts,tsx}'],
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});
