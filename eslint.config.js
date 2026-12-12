import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

import noBrowserStorage from "./eslint-rules/no-browser-storage.js";

export default tseslint.config(
  { ignores: ["dist/", "dist-review/", "coverage/"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ["src/**/*.{js,mjs,cjs,jsx,ts,tsx}"],
    ignores: ["src/**/*.test.*", "src/test/**", "src/i18n/text.ts"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      parser: tseslint.parser,
      globals: globals.browser,
    },
    plugins: {
      local: {
        rules: {
          "no-browser-storage": noBrowserStorage,
        },
      },
    },
    rules: {
      "local/no-browser-storage": "error",
    },
  },
  {
    files: ["vite.config.ts"],
    languageOptions: {
      globals: globals.node,
    },
  },
);
