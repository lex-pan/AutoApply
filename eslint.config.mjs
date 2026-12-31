import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const reactHooksConfig = reactHooks.configs.flat['recommended-latest'];

export default tseslint.config(
  { ignores: ['.output/**', '.wxt/**', 'node_modules/**'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...tseslint.configs.stylistic,
  {
    files: ['app/**/*.{js,jsx,ts,tsx}'],
    plugins: reactHooksConfig.plugins,
    rules: reactHooksConfig.rules,
  },
  prettier,
);
