import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

const record = {
  singleLine: {
    maxItems: 0,
  },
};

const blocks = ["block-like", "function", "if", "multiline-const", "multiline-let", "multiline-expression", "type"];

export default defineConfig(
  globalIgnores(["**/dist/", "**/.cloudflare/"]),
  js.configs.recommended,

  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommended],

    rules: {
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],

      "@typescript-eslint/consistent-type-imports": [
        "error",

        {
          fixStyle: "inline-type-imports",
        },
      ],
    },
  },

  {
    files: ["**/*.{js,ts,tsx}"],

    plugins: {
      "@stylistic": stylistic,
    },

    rules: {
      "@stylistic/list-style": [
        "error",

        {
          overrides: {
            "()": "off",
            "[]": "off",
            "{}": "off",
            "<>": "off",
            ObjectExpression: record,
            TSTypeLiteral: record,
          },
        },
      ],

      "@stylistic/padding-line-between-statements": [
        "error",

        {
          blankLine: "always",
          prev: "*",
          next: [...blocks, "break", "continue", "return", "throw"],
        },

        {
          blankLine: "always",
          prev: [...blocks, "import"],
          next: "*",
        },

        {
          blankLine: "never",
          prev: "import",
          next: "import",
        },
      ],

      curly: "error",
      "no-duplicate-imports": "error",
      "no-nested-ternary": "error",

      "no-restricted-syntax": [
        "error",

        {
          selector:
            "LogicalExpression, AssignmentExpression[operator='&&='], AssignmentExpression[operator='||='], AssignmentExpression[operator='??=']",
          message: "Use a guard, a named predicate or a default parameter.",
        },

        {
          selector: "ConditionalExpression[consequent.value=true], ConditionalExpression[alternate.value=false]",
          message: "Use an explicit condition.",
        },

        {
          selector: ":matches(VariableDeclarator, PropertyDefinition) > ArrowFunctionExpression[expression=true]",
          message: "Use a block body for a stored arrow function.",
        },
      ],

      "prefer-template": "error",
    },
  },

  {
    files: ["packages/react/src/**/*.{ts,tsx}", "playground/src/**/*.{ts,tsx}"],

    plugins: {
      "react-hooks": reactHooks,
    },

    rules: {
      "react-hooks/exhaustive-deps": "error",
      "react-hooks/rules-of-hooks": "error",
    },
  },
);
