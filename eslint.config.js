import eslint from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPluginVue from "eslint-plugin-vue";
import globals from "globals";
import typescriptEslint from "typescript-eslint";
import vueParser from "vue-eslint-parser"; // Wichtig für SFCs

export default typescriptEslint.config(
  {
    ignores: [
      "*.d.ts",
      "**/coverage",
      "**/dist",
      "./*.{ts,js,json}",
      "locales/*",
    ],
  },
  {
    // Wir wenden die Konfiguration auf TS und Vue Dateien an
    files: ["src/**/*.{ts,vue}"],
    extends: [
      eslint.configs.recommended,
      ...typescriptEslint.configs.recommended,
      ...eslintPluginVue.configs["flat/recommended"],
    ],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.browser,
      // Der vue-eslint-parser muss der primäre Parser sein
      parser: vueParser,
      parserOptions: {
        // Der TS-Parser verarbeitet dann den Code innerhalb von <script>
        parser: typescriptEslint.parser,
        extraFileExtensions: [".vue"],
        sourceType: "module",
      },
    },
    rules: {
      "vue/multi-word-component-names": "off",
      "@typescript-eslint/ban-ts-comment": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],
    },
  },
  eslintConfigPrettier,
);
