import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import mvvmConfig from "./lint/mvvm.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...mvvmConfig,
  {
    name: "wikahon/correctness",
    files: ["**/*.{js,cjs,mjs,jsx,ts,cts,mts,tsx}"],
    linterOptions: { noInlineConfig: true },
    rules: {
      "@next/next/no-img-element": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-fallthrough": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: "ConditionalExpression",
          message: "Use if, if/else, or switch for runtime branching.",
        },
      ],
      "no-unreachable": "error",
    },
  },
  {
    name: "wikahon/javascript-correctness",
    files: ["**/*.{js,cjs,mjs,jsx}"],
    rules: {
      "no-dupe-args": "error",
      "no-dupe-class-members": "error",
      "no-dupe-keys": "error",
      "no-redeclare": "error",
      "no-undef": "error",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "android/**/build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
