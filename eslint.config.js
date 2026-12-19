import javascriptRules from '@eslint/js'
import browserGlobals from 'globals'
import reactHooksPlugin from 'eslint-plugin-react-hooks'
import reactRefreshPlugin from 'eslint-plugin-react-refresh'
import typescriptEslint from 'typescript-eslint'

export default typescriptEslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      javascriptRules.configs.recommended,
      ...typescriptEslint.configs.recommended,
      reactHooksPlugin.configs.flat.recommended,
      reactRefreshPlugin.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: browserGlobals.browser,
    },
  },
)