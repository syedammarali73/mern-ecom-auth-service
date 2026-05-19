// @ts-check

import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import etc from 'eslint-plugin-etc';

export default defineConfig(
    {
        ignores: ['**/dist/**', '**/node_modules/**'],
    },
    eslint.configs.recommended,
    tseslint.configs.recommended,
    {
        plugins: {
            etc,
        },
        languageOptions: {
            globals: {
                ...globals.node,
            },
        },

        rules: {
            'dot-notation': 'error',
            '@typescript-eslint/require-await': 'off',
            '@typescript-eslint/no-unused-vars': 'warn',
            'no-console': 'warn',
            'etc/no-commented-out-code': 'warn',
        },
    },
);
