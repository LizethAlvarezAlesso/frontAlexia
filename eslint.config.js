import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Reglas de arquitectura (se validan en el editor y en CI):
 *   app → layouts → features → shared
 *   - shared NO puede importar de features, layouts ni app.
 *   - features NO pueden importar de layouts ni app.
 *   - Una feature solo puede usar otra a través de su index.ts (@features/x).
 */
export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'src/shared/api/generated'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, boundaries },
    settings: {
      'import/resolver': { typescript: { project: './tsconfig.app.json' } },
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app' },
        { type: 'layouts', pattern: 'src/layouts' },
        { type: 'features', pattern: 'src/features/*', capture: ['feature'] },
        { type: 'shared', pattern: 'src/shared' },
      ],
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/consistent-type-imports': 'error',

      // Capas: quién puede depender de quién.
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            { from: { element: { type: 'app' } }, allow: { to: { element: { types: ['layouts', 'features', 'shared'] } } } },
            { from: { element: { type: 'layouts' } }, allow: { to: { element: { types: ['features', 'shared'] } } } },
            { from: { element: { type: 'features' } }, allow: { to: { element: { types: ['features', 'shared'] } } } },
            { from: { element: { type: 'shared' } }, allow: { to: { element: { type: 'shared' } } } },
          ],
        },
      ],

      // Nada de imports "profundos" a otra feature o al interior de shared/ui.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@features/*/*'],
              message: 'Importa otras features solo desde su index: @features/<nombre>.',
            },
            {
              group: ['@shared/ui/*'],
              message: 'Importa los componentes compartidos desde @shared/ui.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['vite.config.ts'],
    languageOptions: { globals: globals.node },
    rules: { 'boundaries/dependencies': 'off' },
  },
);
