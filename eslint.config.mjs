import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({ baseDirectory: __dirname })

const eslintConfig = [
  // Files/dirs ESLint should never touch
  {
    ignores: [
      '.next/**',
      'coverage/**',
      'out/**',
      'build/**',
      'dist/**',
      'public/**',
      'node_modules/**',
      'pnpm-lock.yaml',
      'next-env.d.ts',
      '*.tsbuildinfo',
      'supabase/**',
    ],
  },

  ...compat.extends(
    'next/core-web-vitals', // React, hooks, a11y, perf rules
    'next/typescript', // TypeScript-aware Next.js rules
    'prettier', // Disable style rules that conflict with Prettier
  ),
  {
    rules: {
      // ─── TypeScript ───────────────────────────────────────────────
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],

      // ─── React ────────────────────────────────────────────────────
      'react/self-closing-comp': 'warn',

      // ─── General ──────────────────────────────────────────────────
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
    },
  },
]

export default eslintConfig
