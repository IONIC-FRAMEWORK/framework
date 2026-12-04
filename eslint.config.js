import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["**/dist/**", "**/.ionic/**", "**/node_modules/**", "**/.turbo/**", "benchmarks/results/**", "crates/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node } },
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "@typescript-eslint/consistent-type-imports": ["error", { disallowTypeAnnotations: false }],
      "@typescript-eslint/no-explicit-any": "warn",
      "no-console": "off",
    },
  },
  { files: ["**/*.mjs", "**/*.js"], rules: { "@typescript-eslint/no-require-imports": "off" } },
);
