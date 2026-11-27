import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // O antd só pode ser importado dentro de components/ui (e no mapeamento de tema).
    // O resto do projeto usa os componentes próprios, para a base poder ser trocada depois.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/ui/**', 'src/theme/antd.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'antd', message: 'Use os componentes de @/components/ui em vez de importar o antd direto.' }],
          patterns: [
            { regex: '^(antd|@ant-design)/', message: 'Use os componentes de @/components/ui em vez de importar o antd direto.' },
          ],
        },
      ],
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'supabase/**', 'test-results/**', 'playwright-report/**', 'video/**']),
]);

export default eslintConfig;
