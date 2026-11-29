import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lucide-react",
              message: 'Use "honestui/icons" or "honestui/logos" instead.',
            },
          ],
          patterns: [
            {
              group: ["lucide-react/*"],
              message: 'Use "honestui/icons" or "honestui/logos" instead.',
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "registry/default/examples/**/*.{ts,tsx}",
      // Copied into any React project, so next/image is not available.
      "registry/default/marketing/**/*.{ts,tsx}",
    ],
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  {
    files: ["package/honestui/src/**/*.test.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    files: ["registry/honest-ai/examples/**/*.{ts,tsx}"],
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  {
    // Honest AI's generative runtime keeps its upstream types and hook
    // mechanics; behavior is covered by its unit suite. Adapters keep the
    // site rules.
    files: ["registry/honest-ai/generative/runtime/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-empty-object-type": "off",
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    files: ["registry/honest-ai/generative/catalog/**/schema.ts"],
    rules: { "@typescript-eslint/no-explicit-any": "off" },
  },
  {
    // Copied components also ship to non-Next applications.
    files: ["registry/honest-ai/generative/renderers/generated-component.tsx"],
    rules: { "@next/next/no-img-element": "off" },
  },
  {
    // These upstream tests register render callbacks through defineComponent.
    files: ["registry/honest-ai/generative/runtime/**/*.test.{ts,tsx}"],
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".source/**",
    "out/**",
    "build/**",
    "dist/**",
    "package/honestui/dist/**",
    // The asset catalogs are generated source verified by the HonestUI package
    // typecheck and export tests.
    "package/honestui/src/assets/**",
    // The package registry is copied from the root registry by
    // package/honestui/scripts/copy-registry.mjs. Lint the source copy once.
    "package/honestui/registry/**",
    "next-env.d.ts",
    "public/vendor/**",
    "package/prose-syntax/dist/**",
  ]),
]);

export default eslintConfig;
