import { Component, FileText, SquareFunction } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import {
  HeaderDocsActions,
  type HeaderDocsActionsLabels,
} from "@/registry/gooseui/blocks/headers/header-docs.client"
import { GitHubStars } from "@/registry/gooseui/ui/github-stars"
import {
  type LanguageOption,
  LanguageSwitcher,
} from "@/registry/gooseui/ui/language-switcher"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderDocsLink {
  label: string
  href: string
}

export interface HeaderDocsSection {
  title: string
  links: HeaderDocsLink[]
}

export interface HeaderDocsSearchItem {
  title: string
  href: string
  description?: string
  /** Results with the same category are listed under one heading. */
  category?: string
  keywords?: string[]
  icon?: React.ReactNode
}

export interface HeaderDocsLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  "aria-current"?: "page"
}

export interface HeaderDocsLabels extends HeaderDocsActionsLabels {
  home: string
  language: string
}

export interface HeaderDocsProps {
  /** Replace the example controls, including the mobile menu. */
  actions?: React.ReactNode
  /** More buttons before the example controls: a cart, a contact form, a theme switch. */
  tools?: React.ReactNode
  homeHref?: string
  /** Name next to the logo mark. */
  brand?: string
  /** Replaces the default logo mark. */
  logo?: React.ReactNode
  links?: HeaderDocsLink[]
  /** href of the current section, shown in full contrast. */
  activeHref?: string
  /** Searchable pages. */
  searchItems?: HeaderDocsSearchItem[]
  /** hrefs of the results listed before typing. */
  popular?: string[]
  /** GitHub repository for the stars link, e.g. `{ owner, repo }`. Pass `null` to hide it. */
  github?: { owner: string; repo: string } | null
  /** Star count shown as is. Without it the count is loaded from the GitHub API. */
  stars?: number
  /** Languages of the switcher. Items with `href` work without JavaScript. */
  languages?: LanguageOption[]
  /** Code of the current language. */
  language?: string
  /** Link groups shown in the mobile sheet under the main links. */
  sections?: HeaderDocsSection[]
  labels?: Partial<HeaderDocsLabels>
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderDocsLinkProps) => React.ReactNode
  /**
   * Client-side navigation for search results (they are buttons, not links).
   * Works when the header is rendered from a client component; defaults to a
   * page load.
   */
  onNavigate?: (href: string) => void
}

const DEFAULT_LABELS: HeaderDocsLabels = {
  home: "Home",
  language: "Language",
  search: "Search",
  searchPlaceholder: "Search docs, components, hooks...",
  searchClear: "Clear search",
  searchNoResults: 'Nothing found for "{query}"',
  popular: "Popular",
  commands: "Commands",
  commandHint: "Start with",
  commandHintSuffix: "for commands",
  noCommands: "No commands found",
  navigate: "select",
  open: "open",
  close: "close",
  themeCommand: "Switch theme",
  themeCommandDescription: "Toggle between light and dark",
  languageCommand: "Switch language",
  languageCommandDescription: "Open this page in the next language",
  githubCommand: "Open GitHub",
  githubCommandDescription: "Source code of the project",
  openMenu: "Open menu",
  menuTitle: "Menu",
  navigation: "Main navigation",
}

const DEFAULT_LINKS: HeaderDocsLink[] = [
  { label: "Docs", href: "#docs" },
  { label: "Components", href: "#docs/components" },
  { label: "Blocks", href: "#blocks" },
]

const iconClass = "size-4 text-muted-foreground"

const DEFAULT_SEARCH_ITEMS: HeaderDocsSearchItem[] = [
  {
    title: "Introduction",
    href: "#docs",
    description: "What the library is and how it works",
    category: "Pages",
    icon: <FileText className={iconClass} />,
  },
  {
    title: "Installation",
    href: "#docs/installation",
    description: "Add components with the CLI",
    category: "Pages",
    keywords: ["setup", "cli"],
    icon: <FileText className={iconClass} />,
  },
  {
    title: "Theming",
    href: "#docs/theming",
    description: "Colors, radius and dark mode",
    category: "Pages",
    keywords: ["tokens", "dark"],
    icon: <FileText className={iconClass} />,
  },
  {
    title: "Button",
    href: "#docs/components/button",
    description: "Actions in forms, dialogs and toolbars",
    category: "Components",
    icon: <Component className={iconClass} />,
  },
  {
    title: "Dialog",
    href: "#docs/components/dialog",
    description: "Modal window on the native dialog element",
    category: "Components",
    keywords: ["modal"],
    icon: <Component className={iconClass} />,
  },
  {
    title: "Tabs",
    href: "#docs/components/tabs",
    description: "Switch between related panels",
    category: "Components",
    icon: <Component className={iconClass} />,
  },
  {
    title: "Carousel",
    href: "#docs/components/carousel",
    description: "Scroll-snap slides with arrows",
    category: "Components",
    keywords: ["slider"],
    icon: <Component className={iconClass} />,
  },
  {
    title: "Search panel",
    href: "#docs/components/search-panel",
    description: "Instant search and a command palette",
    category: "Components",
    keywords: ["command", "palette"],
    icon: <Component className={iconClass} />,
  },
  {
    title: "useMediaQuery",
    href: "#docs/hooks/use-media-query",
    description: "Match a CSS media query in React",
    category: "Hooks",
    icon: <SquareFunction className={iconClass} />,
  },
  {
    title: "useCopyToClipboard",
    href: "#docs/hooks/use-copy-to-clipboard",
    description: "Copy text and show feedback",
    category: "Hooks",
    keywords: ["clipboard"],
    icon: <SquareFunction className={iconClass} />,
  },
]

const DEFAULT_POPULAR = [
  "#docs/components/button",
  "#docs/components/dialog",
  "#docs/components/tabs",
  "#docs/components/search-panel",
]

const DEFAULT_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", href: "#en" },
  { code: "de", label: "Deutsch", href: "#de" },
  { code: "es", label: "Español", href: "#es" },
]

const DEFAULT_SECTIONS: HeaderDocsSection[] = [
  {
    title: "Getting started",
    links: [
      { label: "Introduction", href: "#docs" },
      { label: "Installation", href: "#docs/installation" },
      { label: "Theming", href: "#docs/theming" },
    ],
  },
  {
    title: "Components",
    links: [
      { label: "Button", href: "#docs/components/button" },
      { label: "Dialog", href: "#docs/components/dialog" },
      { label: "Tabs", href: "#docs/components/tabs" },
      { label: "Search panel", href: "#docs/components/search-panel" },
    ],
  },
]

const DEMO_REPO = { owner: "arkelmo", repo: "arkelmo" }

const defaultRenderLink = ({ children, ...props }: HeaderDocsLinkProps) => (
  <a {...props}>{children}</a>
)

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Documentation header: logo, section links, a search field that morphs into
 * a command palette (Cmd/Ctrl+K or "/"), GitHub stars and a language switcher.
 * Below 1024px the links, the language and the section index move into a
 * sheet; the search field shows from 768px, the stars from 640px.
 *
 * Server component: links are rendered here with `renderLink`; the palette and
 * the sheet live in a client island.
 */
export function HeaderDocs({
  actions,
  tools,
  homeHref = "/",
  brand = "Arkelmo",
  logo,
  links = DEFAULT_LINKS,
  activeHref = links[0]?.href,
  searchItems = DEFAULT_SEARCH_ITEMS,
  popular = DEFAULT_POPULAR,
  github = DEMO_REPO,
  // The demo repository does not exist, so its count is a sample
  stars = github === DEMO_REPO ? 1284 : undefined,
  languages = DEFAULT_LANGUAGES,
  language = languages[0]?.code ?? "en",
  sections = DEFAULT_SECTIONS,
  labels: labelsProp,
  className,
  renderLink = defaultRenderLink,
  onNavigate,
}: HeaderDocsProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }

  const logoLink = renderLink({
    href: homeHref,
    className: cn(
      "flex min-w-0 cursor-pointer items-center gap-2 rounded-md",
      focusRing,
    ),
    children: (
      <>
        {logo ?? <DemoLogo className="size-5" />}
        <span className="truncate font-bold">{brand}</span>
        <span className="sr-only">{labels.home}</span>
      </>
    ),
  })

  const isActive = (href: string) => href === activeHref

  const barLinks = links.map((link) => (
    <React.Fragment key={link.href}>
      {renderLink({
        href: link.href,
        "aria-current": isActive(link.href) ? "page" : undefined,
        className: cn(
          "cursor-pointer rounded-sm transition-colors hover:text-foreground/80",
          focusRing,
          isActive(link.href) ? "text-foreground" : "text-foreground/60",
        ),
        children: link.label,
      })}
    </React.Fragment>
  ))

  const sheetLinks = links.map((link) => (
    <React.Fragment key={link.href}>
      {renderLink({
        href: link.href,
        "aria-current": isActive(link.href) ? "page" : undefined,
        className: cn(
          "cursor-pointer self-start rounded-sm text-sm font-medium transition-colors hover:text-foreground",
          focusRing,
          isActive(link.href) ? "text-foreground" : "text-muted-foreground",
        ),
        children: link.label,
      })}
    </React.Fragment>
  ))

  const sheetSections =
    sections.length > 0
      ? sections.map((section) => (
          <div key={section.title}>
            <h4 className="mb-2 text-sm font-semibold">{section.title}</h4>
            <nav aria-label={section.title} className="flex flex-col gap-1">
              {section.links.map((link) => (
                <React.Fragment key={link.href}>
                  {renderLink({
                    href: link.href,
                    className: cn(
                      "cursor-pointer self-start rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground",
                      focusRing,
                    ),
                    children: link.label,
                  })}
                </React.Fragment>
              ))}
            </nav>
          </div>
        ))
      : null

  const currentIndex = languages.findIndex((item) => item.code === language)
  const nextLanguage =
    languages.length > 1
      ? languages[(currentIndex + 1) % languages.length]
      : undefined

  const switcher = (variant: "button" | "select", className: string) =>
    languages.length > 1 ? (
      <LanguageSwitcher
        languages={languages}
        value={language}
        variant={variant}
        labels={{ language: labels.language }}
        className={className}
      />
    ) : null

  const githubUrl = github
    ? `https://github.com/${github.owner}/${github.repo}`
    : undefined

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-background backdrop-blur-md backdrop-saturate-150 supports-backdrop-filter:bg-background/90",
        className,
      )}
    >
      <div className="mx-auto flex min-h-14 max-w-screen-2xl items-center gap-4 px-4 md:px-8">
        {logoLink}
        <div className="ms-auto flex min-w-0 items-center justify-end gap-4">
          <nav
            aria-label={labels.navigation}
            className="hidden min-w-0 flex-wrap items-center gap-x-6 gap-y-2 py-2 text-sm font-medium lg:flex"
          >
            {barLinks}
          </nav>
          {tools}
          {actions ?? (
            <HeaderDocsActions
              labels={labels}
              searchItems={searchItems.map((item) => ({
                id: item.href,
                ...item,
              }))}
              popular={popular}
              nextLanguageHref={nextLanguage?.href}
              githubUrl={githubUrl}
              stars={
                github ? (
                  <GitHubStars
                    owner={github.owner}
                    repo={github.repo}
                    initialStars={stars}
                    className="hidden shrink-0 rounded-md border-transparent bg-transparent px-2 sm:inline-flex"
                  />
                ) : null
              }
              languageSwitcher={switcher("button", "hidden lg:inline-flex")}
              sheetLogo={logoLink}
              sheetLinks={sheetLinks}
              sheetLanguageSwitcher={switcher("select", "")}
              sheetSections={sheetSections}
              sheetFooter={
                github ? (
                  <GitHubStars
                    owner={github.owner}
                    repo={github.repo}
                    initialStars={stars}
                    className="sm:hidden"
                  />
                ) : null
              }
              onNavigate={onNavigate}
            />
          )}
        </div>
      </div>
    </header>
  )
}
