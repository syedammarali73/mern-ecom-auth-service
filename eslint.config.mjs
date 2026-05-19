// @ts-check

import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import sonarjs from 'eslint-plugin-sonarjs';

export default defineConfig(
    {
        ignores: ['**/dist/**', '**/node_modules/**'],
    },
    eslint.configs.recommended,
    tseslint.configs.recommended,
    {
        plugins: {
            sonarjs,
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
            'sonarjs/no-commented-code': 'warn',
        },
    },
);
