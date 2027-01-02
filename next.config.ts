import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"
import { LABS_ENABLED, PREVIEW } from "./lib/config/features"

const withNextIntl = createNextIntlPlugin("./i18n/request.ts")

// Pages moved from Components/Effects to Blocks. A block that is still a draft
// has no page in production: its old URL leads to the catalog instead of a 404.
const movedToBlocks = (
  slug: string,
  block: string,
  category = "headers",
  from: "components" | "effects" = "components",
  draft = false,
) => {
  const destination = (prefix: string) =>
    LABS_ENABLED || !draft
      ? `${prefix}/docs/blocks/${category}/${block}`
      : `${prefix}/docs/${from}`
  return [
    {
      source: `/docs/${from}/${slug}`,
      destination: destination(""),
      permanent: true,
    },
    {
      source: `/ru/docs/${from}/${slug}`,
      destination: destination("/ru"),
      permanent: true,
    },
  ]
}

// Removed on 2026-12-26: a bar, a cart or a form is a component of its own, not one more header
const removedHeaders = ["announcement", "portfolio", "game", "shop", "cobrand"].flatMap((slug) =>
  ["", "/ru"].map((prefix) => ({
    source: `${prefix}/docs/blocks/headers/header-${slug}`,
    destination: `${prefix}/docs/blocks/headers`,
    permanent: true,
  })),
)

// The newsroom header was the mega menu with another panel, now it is `panel="full"`
const newsroomHeader = ["", "/ru"].map((prefix) => ({
  source: `${prefix}/docs/blocks/headers/header-newsroom`,
  destination: `${prefix}/docs/blocks/headers/header-mega-menu`,
  permanent: true,
}))

const nextConfig: NextConfig = {
  devIndicators: false,
  // DISABLED: cacheComponents causes CPU usage on static routes in Next.js 16
  // See: https://github.com/vercel/next.js/discussions/85931
  // cacheComponents: true,

  // Reduce CPU usage on build
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },

  // Optimize output
  output: "standalone",
  serverExternalPackages: ["typescript"],
  // The private export handler reads original TSX, not compiled chunks.
  // Public assets are already copied by the Dockerfile.
  outputFileTracingIncludes: PREVIEW ? {
    "/api/builder/export": [
      "./LICENSE", "./app/{globals,fonts}.css",
      "./components.json",
      "./components/builder/{site-renderer.tsx,site.module.css,composition-view.tsx}",
      "./components/blocks/{classic-header,header-actions,header-renderer}.tsx",
      "./components/ui/*.{ts,tsx}",
      "./lib/{utils.ts,slot.tsx}", "./lib/blocks/**/*.ts",
      "./lib/builder/{catalog,document,validate}.ts",
      "./registry/gooseui/{blocks,ui,lib,hooks}/**/*.{ts,tsx,css}",
    ],
  } : {},
  // The image has its own copy of public. Pages that read files from it would put a second one into standalone
  outputFileTracingExcludes: { "/**": ["./public/**/*"] },

  // On GitHub a parallel job checks the types, and the deploy waits for it
  typescript: { ignoreBuildErrors: process.env.SKIP_TYPE_CHECK === "1" },

  // Reduce response headers
  poweredByHeader: false,

  // Pictures of the Pokémon grid on preview
  images: {
    remotePatterns: LABS_ENABLED
      ? [
          {
            protocol: "https",
            hostname: "raw.githubusercontent.com",
            pathname: "/PokeAPI/sprites/master/sprites/pokemon/other/home/**",
          },
        ]
      : [],
  },

  // There is no CDN: a browser keeps the page and asks every time whether it has changed.
  // With the default s-maxage Safari shows the previous version once after a release
  async headers() {
    const pageHeaders = ["/", "/ru", "/docs/:path*", "/ru/docs/:path*"].map(
      (source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      }),
    )
    return [
      ...pageHeaders,
      {
        source: "/fonts/:file([a-z0-9-]+).woff2",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ]
  },

  // Async Autocomplete was renamed to Searchbar
  // Thumbnail Gallery was merged into Carousel (CarouselThumbnails);
  // Install Prompt (PWA) became Notification Prompt
  // Markdown-версии страниц для языковых моделей (llms.txt): /docs/components/switch.md → app/md/…
  async rewrites() {
    return {
      beforeFiles: [
        ...(PREVIEW
          ? [{ source: "/examples/:slug([a-z]+)", destination: "/examples/:slug.html" }]
          : []),
        {
          source: "/docs/:kind(components|effects|hooks)/:slug([a-z0-9-]+)\\.md",
          destination: "/md/:kind/:slug",
        },
      ],
    }
  },
  async redirects() {
    return [
      {
        source: "/docs/experimental/anchor-tooltip",
        destination: "/docs/components/tooltip",
        permanent: true,
      },
      {
        source: "/ru/docs/experimental/anchor-tooltip",
        destination: "/ru/docs/components/tooltip",
        permanent: true,
      },
      {
        source: "/docs/experimental/corner-shape",
        destination: "/docs/components/card",
        permanent: true,
      },
      {
        source: "/ru/docs/experimental/corner-shape",
        destination: "/ru/docs/components/card",
        permanent: true,
      },
      {
        source: "/docs/experimental",
        destination: "/docs/components",
        permanent: true,
      },
      {
        source: "/ru/docs/experimental",
        destination: "/ru/docs/components",
        permanent: true,
      },
      {
        source: "/docs/components/async-autocomplete",
        destination: "/docs/components/searchbar",
        permanent: true,
      },
      {
        source: "/ru/docs/components/async-autocomplete",
        destination: "/ru/docs/components/searchbar",
        permanent: true,
      },
      {
        source: "/docs/components/install-prompt",
        destination: "/docs/components/notification-prompt",
        permanent: true,
      },
      {
        source: "/ru/docs/components/install-prompt",
        destination: "/ru/docs/components/notification-prompt",
        permanent: true,
      },
      {
        source: "/docs/hooks/use-pwa-install",
        destination: "/docs/hooks/use-notification-permission",
        permanent: true,
      },
      {
        source: "/ru/docs/hooks/use-pwa-install",
        destination: "/ru/docs/hooks/use-notification-permission",
        permanent: true,
      },
      {
        source: "/docs/components/thumbnail-gallery",
        destination: "/docs/components/carousel#thumbnails",
        permanent: true,
      },
      {
        source: "/ru/docs/components/thumbnail-gallery",
        destination: "/ru/docs/components/carousel#thumbnails",
        permanent: true,
      },
      // SVG Drawable was removed
      {
        source: "/docs/components/svg-drawable",
        destination: "/docs/components",
        permanent: true,
      },
      {
        source: "/ru/docs/components/svg-drawable",
        destination: "/ru/docs/components",
        permanent: true,
      },
      // Moon Phase was removed
      {
        source: "/docs/components/moon-phase",
        destination: "/docs/components",
        permanent: true,
      },
      {
        source: "/ru/docs/components/moon-phase",
        destination: "/ru/docs/components",
        permanent: true,
      },
      // Orbit was removed
      {
        source: "/docs/components/orbit",
        destination: "/docs/components",
        permanent: true,
      },
      {
        source: "/ru/docs/components/orbit",
        destination: "/ru/docs/components",
        permanent: true,
      },
      // Prize Wheel was removed
      {
        source: "/docs/components/prize-wheel",
        destination: "/docs/components",
        permanent: true,
      },
      {
        source: "/ru/docs/components/prize-wheel",
        destination: "/ru/docs/components",
        permanent: true,
      },
      // Typing Test was removed
      {
        source: "/docs/components/typing-test",
        destination: "/docs/components",
        permanent: true,
      },
      {
        source: "/ru/docs/components/typing-test",
        destination: "/ru/docs/components",
        permanent: true,
      },
      // Parallax Cards was removed
      {
        source: "/docs/effects/parallax-cards",
        destination: "/docs/effects",
        permanent: true,
      },
      {
        source: "/ru/docs/effects/parallax-cards",
        destination: "/ru/docs/effects",
        permanent: true,
      },
      // Card Pattern was removed
      {
        source: "/docs/effects/card-pattern",
        destination: "/docs/effects",
        permanent: true,
      },
      {
        source: "/ru/docs/effects/card-pattern",
        destination: "/ru/docs/effects",
        permanent: true,
      },
      // useKeySequence was removed
      {
        source: "/docs/hooks/use-key-sequence",
        destination: "/docs/hooks",
        permanent: true,
      },
      {
        source: "/ru/docs/hooks/use-key-sequence",
        destination: "/ru/docs/hooks",
        permanent: true,
      },
      // Variant Switcher was removed
      {
        source: "/docs/components/variant-switcher",
        destination: "/docs/components",
        permanent: true,
      },
      {
        source: "/ru/docs/components/variant-switcher",
        destination: "/ru/docs/components",
        permanent: true,
      },
      // Section Dock was replaced by ScrollSpy
      {
        source: "/docs/components/section-dock",
        destination: "/docs/components/scroll-spy",
        permanent: true,
      },
      {
        source: "/ru/docs/components/section-dock",
        destination: "/ru/docs/components/scroll-spy",
        permanent: true,
      },
      // Native Toast became the Toast
      {
        source: "/docs/components/native-toast",
        destination: "/docs/components/toast",
        permanent: true,
      },
      {
        source: "/ru/docs/components/native-toast",
        destination: "/ru/docs/components/toast",
        permanent: true,
      },
      ...removedHeaders,
      ...newsroomHeader,
      ...movedToBlocks("mega-menu", "header-mega-menu"),
      ...movedToBlocks("navigation-menu", "navigation-menu", "headers", "components", true),
      ...movedToBlocks("morphing-header", "header-morphing"),
      ...movedToBlocks("tap-coin", "tap-coin", "web3", "effects"),
      ...movedToBlocks("pricing-table", "pricing-table", "marketing", "components", true),
    ]
  },

  experimental: {
    // Reduce build time
    optimizePackageImports: ["lucide-react"],
    // On GitHub every build starts from scratch, a cache for the next one would only be thrown away
    turbopackFileSystemCacheForBuild: !process.env.CI,
  },
}

export default withNextIntl(nextConfig)
