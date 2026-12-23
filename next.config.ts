import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";
import honestui from "./package/honestui/package.json";

// These routes enumerate files and read their source at request time. A
// compiled React import alone does not put the original file in a function.
const registrySources = [
  "./registry/default/{ui,animated,blocks,examples,marketing,product,saas,shaders}/**/*.{ts,tsx,css,json}",
  "./lib/*.{ts,tsx,css}",
  "./lib/hooks/*.{ts,tsx}",
];

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/r/*": [
      ...registrySources,
      "./registry/honest-ai/**/*.{ts,tsx,css,md,json}",
      "./registry/honest-ai/generative/LICENSE",
    ],
    "/api/v1/*": registrySources,
    "/mcp": registrySources,
  },
  reactStrictMode: true,
  experimental: {
    // Keep production compilation and page generation within the Vercel build budget.
    webpackBuildWorker: true,
    webpackMemoryOptimizations: true,
    cpus: 1,
  },
  webpack(config, { dev }) {
    // The persistent webpack cache grows to about 4 GB. Restoring, extending and
    // rewriting it in the build worker pushed Vercel's 8 GB machine out of memory,
    // so production builds compile cold (about 4.5 GB peak) and dev keeps its cache.
    if (!dev) config.cache = false;
    return config;
  },
  typescript: {
    // The build script checks generated route types before starting the bundler.
    ignoreBuildErrors: process.env.HONESTUI_BUILD_TYPECHECKED === "1",
  },
  // The docs pin CDN links to the package version without shipping package.json.
  env: { HONESTUI_VERSION: honestui.version },
  async headers() {
    return [
      {
        // Installed blocks can sample this public artwork in a canvas on another origin.
        source: "/marketing/:artwork.webp",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
      {
        // The home page also has a Markdown version, and says so to agents.
        source: "/",
        headers: [
          {
            key: "Link",
            value:
              '</index.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain", </sitemap.xml>; rel="sitemap"; type="application/xml"',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/docs/shaders/dithering", destination: "/docs/shaders/dither", permanent: true },
      // Asset categories are a filter on each collection's page, not pages of their own.
      {
        source: "/docs/icons/categories/:category",
        destination: "/docs/icons?category=:category",
        permanent: true,
      },
      {
        source: "/docs/icons/:collection(logos|vectors)/categories/:category",
        destination: "/docs/icons/:collection?category=:category",
        permanent: true,
      },
      { source: "/docs/animated/animated-button", destination: "/docs/animated", permanent: true },
      ...[
        "crm-customer-list",
        "ai-assistant-workspace",
        "coding-agent-session",
        "workspace-settings",
        "data-import",
        "inventory-orders",
        "project-board",
        "voice-assistant",
        "agent-observability",
        "creative-studio",
        "signup-onboarding",
      ].map((slug) => ({
        source: `/examples/${slug}`,
        destination: "/docs/examples",
        permanent: true,
      })),
      { source: "/docs/index", destination: "/docs", permanent: true },
      { source: "/docs/charts/box-plot", destination: "/docs/charts/box-plot/static", permanent: true },
    ];
  },
  rewrites() {
    return [
      {
        source: "/docs.md",
        destination: "/llm",
      },
      {
        source: "/docs/:a.md",
        destination: "/llm/:a",
      },
      {
        source: "/docs/:a/:b.md",
        destination: "/llm/:a/:b",
      },
      {
        source: "/docs/:a/:b/:c.md",
        destination: "/llm/:a/:b/:c",
      },
    ];
  },
};

export default createMDX()(nextConfig);
