import { defineConfig } from "tsup"

export default defineConfig({
  // Icons, logos, and vectors are built one module per asset by scripts/build-assets.mjs.
  entry: {
    index: "src/index.ts",
    charts: "src/charts.ts",
    shaders: "src/shaders.ts",
  },
  format: ["esm"],
  dts: false,
  sourcemap: true,
  clean: true,
  splitting: true,
  treeshake: true,
  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    "ogl",
  ],
})
