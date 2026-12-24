type HeaderDescriptor = {
  id: string
  slug: string
  title: string
  version: number
  status: "draft" | "public" | "editor"
}

// A layout only selects the presentation of the same header content.
const headers = [
  {
    id: "header-14",
    slug: "header-floating",
    title: "Floating",
    version: 1,
    status: "draft",
  },
  {
    id: "header-19",
    slug: "header-shop",
    title: "Shop",
    version: 1,
    status: "draft",
  },
  {
    id: "header-20",
    slug: "header-two-tier",
    title: "Two-Tier",
    version: 1,
    status: "draft",
  },
  {
    id: "header-12",
    slug: "header-announcement",
    title: "Announcement",
    version: 1,
    status: "draft",
  },
  {
    id: "header-13",
    slug: "header-docs",
    title: "Docs",
    version: 1,
    status: "draft",
  },
  {
    id: "header-15",
    slug: "header-portfolio",
    title: "Portfolio",
    version: 1,
    status: "draft",
  },
  {
    id: "header-16",
    slug: "header-centered",
    title: "Centered",
    version: 1,
    status: "draft",
  },
  {
    id: "header-18",
    slug: "header-game",
    title: "Game",
    version: 1,
    status: "draft",
  },
  {
    id: "header-21",
    slug: "header-newsroom",
    title: "Newsroom",
    version: 1,
    status: "draft",
  },
  {
    id: "header-22",
    slug: "header-cobrand",
    title: "Cobrand",
    version: 1,
    status: "draft",
  },
  {
    id: "header-01",
    slug: "header-simple",
    title: "Simple",
    version: 1,
    status: "editor",
  },
  {
    id: "header-02",
    slug: "header-with-cta",
    title: "With CTA",
    version: 1,
    status: "editor",
  },
  {
    id: "header-03",
    slug: "header-auth",
    title: "Auth",
    version: 1,
    status: "editor",
  },
  {
    id: "header-04",
    slug: "header-navigation-menu",
    title: "Navigation",
    version: 1,
    status: "editor",
  },
  {
    id: "header-05",
    slug: "header-mega-menu",
    title: "Mega Menu",
    version: 1,
    status: "editor",
  },
  {
    id: "header-11",
    slug: "header-morphing",
    title: "Morphing",
    version: 1,
    status: "editor",
  },
] as const satisfies readonly HeaderDescriptor[]

export type HeaderId = (typeof headers)[number]["id"]
export function getVariant(id: string) {
  return headers.find((item) => item.id === id)
}
export function listVariants(scope: "local" | "public") {
  return headers.filter(
    (item: HeaderDescriptor) => scope === "local" || item.status === "public",
  )
}

// Keep the full catalog for imports and direct links. Only these structures
// are offered when choosing a layout for a new project.
export const headerLayouts = [
  { id: "header-01", ru: "Слева", en: "Left" },
  { id: "header-16", ru: "По центру", en: "Centered" },
  { id: "header-14", ru: "Плавающая", en: "Floating" },
] as const satisfies readonly { id: HeaderId; ru: string; en: string }[]

export function isHeaderLayout(id: string) {
  return headerLayouts.some((layout) => layout.id === id)
}
