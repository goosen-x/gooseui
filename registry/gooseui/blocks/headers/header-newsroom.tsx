"use client"

import {
  ArrowRight,
  Check,
  ChevronDown,
  Menu as MenuIcon,
  Newspaper,
  Search,
  SearchX,
  X,
} from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"
import { flushSync } from "react-dom"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/registry/gooseui/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
} from "@/registry/gooseui/ui/drawer"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/gooseui/ui/popover"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@/registry/gooseui/ui/sheet"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderNewsroomArticle {
  slug: string
  title: string
  /** Overrides the default `/{category}/{slug}` link. */
  href?: string
  /** Publication date (ISO). Shown in search results, sorts the latest list. */
  date?: string
  /** Cover image URL for search results. */
  image?: string
}

export interface HeaderNewsroomCategory {
  slug: string
  name: string
  articles?: HeaderNewsroomArticle[]
  /** Overrides the default `/{slug}` link. */
  href?: string
}

export interface HeaderNewsroomLink {
  label: string
  href: string
}

export interface HeaderNewsroomSearchResult {
  id?: string
  title: string
  href: string
  category?: string
  /** ISO date, or any string your `formatDate` understands. */
  date?: string
  image?: string
  imageAlt?: string
}

export interface HeaderNewsroomLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  role?: string
  tabIndex?: number
  /** Forward it to the anchor: search results close the overlay with it. */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
  "aria-current"?: "page"
}

export interface HeaderNewsroomLabels {
  home: string
  categories: string
  formats: string
  more: string
  subscribe: string
  toggleTheme: string
  search: string
  closeSearch: string
  searchPlaceholder: string
  /** Shown in the search overlay when there is nothing to list yet. */
  searchHint: string
  openMenu: string
  closeMenu: string
  menuTitle: string
  goToSection: string
  /** aria-label of the desktop navigation. */
  navigation?: string
  /** Sections panel, a category without articles. */
  sectionEmpty?: string
  clearSearch?: string
  searchLoading?: string
  searchEmptyTitle?: string
  /** `{query}` is replaced with the search text. */
  searchEmptyDescription?: string
  /** Screen reader status, `{count}` is replaced with the number of results. */
  searchResults?: string
  subscribeTitle?: string
  emailLabel?: string
  emailPlaceholder?: string
  emailRequired?: string
  emailInvalid?: string
  subscribeSubmit?: string
  subscribing?: string
  /** Consent text: before, marketing link, between, privacy link. */
  consentBefore?: string
  consentMarketing?: string
  consentBetween?: string
  consentPrivacy?: string
  subscribeSuccessTitle?: string
  /** `{email}` is replaced with the address. */
  subscribeSuccessDescription?: string
  subscribeError?: string
}

type Labels = Required<HeaderNewsroomLabels>

export interface HeaderNewsroomConsentLinks {
  marketing: string
  privacy: string
}

export interface HeaderNewsroomProps {
  /** Replace the example controls, including the mobile menu. */
  actions?: React.ReactNode
  /** Brand name shown as `first ■ second`. */
  brand?: [string, string]
  /** Replaces the text brand mark in the bar and in the mobile menu. */
  logo?: React.ReactNode
  homeHref?: string
  categories?: HeaderNewsroomCategory[]
  /** Plain links in the desktop bar, between categories and formats. */
  featuredLinks?: HeaderNewsroomLink[]
  formatLinks?: HeaderNewsroomLink[]
  moreLinks?: HeaderNewsroomLink[]
  /** The link with this href gets aria-current="page". */
  activeHref?: string
  labels?: Partial<HeaderNewsroomLabels>
  /** Accent for the brand mark, the subscribe button and highlights. Defaults to --primary. */
  brandColor?: string
  /** Text on the accent. Defaults to --primary-foreground, or black/white by contrast when only `brandColor` is set. */
  brandForeground?: string
  /** Called instead of opening the built-in subscribe form. */
  onSubscribe?: () => void
  /** Sends the built-in form. Reject to show the error state. Without it the form succeeds at once (demo). */
  onSubscribeSubmit?: (email: string) => Promise<void>
  /** Links inside the consent text of the subscribe form. */
  consentLinks?: HeaderNewsroomConsentLinks
  /** Searched locally when `onSearch` is not set. Defaults to the articles of `categories`. */
  searchItems?: HeaderNewsroomSearchResult[]
  /** Remote search: called with "" on open (latest items), then debounced while typing. */
  onSearch?: (query: string) => Promise<HeaderNewsroomSearchResult[]>
  /** Max results of the local search and of the latest list. */
  searchLimit?: number
  /** Formats result dates. Default: a long date in `locale`. */
  formatDate?: (date: string) => string
  locale?: string
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderNewsroomLinkProps) => React.ReactNode
  className?: string
}

const DEFAULT_LABELS: Labels = {
  home: "Home",
  categories: "Sections",
  formats: "Formats",
  more: "More",
  subscribe: "Subscribe",
  toggleTheme: "Toggle theme",
  search: "Search",
  closeSearch: "Close search",
  searchPlaceholder: "Search articles...",
  searchHint: "Start typing and suggestions will appear here.",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menuTitle: "Navigation menu",
  goToSection: "Go to section",
  navigation: "Main",
  sectionEmpty: "Stories for this section are coming soon.",
  clearSearch: "Clear",
  searchLoading: "Loading...",
  searchEmptyTitle: "Nothing found",
  searchEmptyDescription:
    "No stories match \u201c{query}\u201d. Try rephrasing or searching for other keywords.",
  searchResults: "{count} results",
  subscribeTitle:
    "The week's top stories in your inbox. By subscribing you agree to receive the newsletter",
  emailLabel: "Email",
  emailPlaceholder: "Your email",
  emailRequired: "Enter your email",
  emailInvalid: "Invalid email format",
  subscribeSubmit: "Subscribe",
  subscribing: "Subscribing...",
  consentBefore: "I agree to receive",
  consentMarketing: "marketing emails",
  consentBetween: "and to the",
  consentPrivacy: "processing of personal data",
  subscribeSuccessTitle: "You're subscribed",
  subscribeSuccessDescription: "Emails will be sent to {email}",
  subscribeError: "Could not subscribe. Please try again.",
}

const DEFAULT_CATEGORIES: HeaderNewsroomCategory[] = [
  {
    slug: "news",
    name: "News",
    articles: [
      {
        slug: "central-bank-rate",
        title: "Central bank holds the key rate: what it means for business",
        date: "2026-12-18",
      },
      {
        slug: "tax-reform-2026",
        title: "Tax reform 2026: the main changes",
        date: "2026-12-11",
      },
      {
        slug: "import-substitution",
        title: "Import substitution: results of the year and forecasts",
        date: "2026-11-27",
      },
      {
        slug: "labour-market",
        title: "Labour market: talent shortage in IT and industry",
        date: "2026-11-20",
      },
    ],
  },
  {
    slug: "business",
    name: "Business",
    articles: [
      {
        slug: "scaling-startup",
        title: "How to scale a startup without losing control",
        date: "2026-12-17",
      },
      {
        slug: "family-business",
        title: "Family business: handing over to the second generation",
        date: "2026-12-03",
      },
      {
        slug: "b2b-sales",
        title: "B2B sales: the deal cycle has halved",
        date: "2026-11-25",
      },
      {
        slug: "franchise-2026",
        title: "Franchises 2026: where investors are looking",
        date: "2026-11-12",
      },
    ],
  },
  {
    slug: "opinions",
    name: "Opinions",
    articles: [
      {
        slug: "ai-replacing-managers",
        title: "AI will replace middle managers, says a CEO",
        date: "2026-12-16",
      },
      {
        slug: "remote-work-end",
        title: "Remote work is over: why companies call people back",
        date: "2026-12-01",
      },
      {
        slug: "esg-trap",
        title: "The ESG trap: the illusion of sustainability",
        date: "2026-11-18",
      },
    ],
  },
  {
    slug: "management",
    name: "Management",
    articles: [
      {
        slug: "okr-vs-kpi",
        title: "OKR vs KPI: what to pick in 2026",
        date: "2026-12-15",
      },
      {
        slug: "flat-structure",
        title: "Flat structures: myth or working model",
        date: "2026-11-29",
      },
      {
        slug: "1on1-meetings",
        title: "1:1 meetings: turning routine into a growth tool",
        date: "2026-11-10",
      },
    ],
  },
  {
    slug: "marketing",
    name: "Marketing",
    articles: [
      {
        slug: "short-video-b2b",
        title: "Short video for B2B: company case studies",
        date: "2026-12-14",
      },
      {
        slug: "performance-marketing",
        title: "Performance marketing after the ad platform shake-up",
        date: "2026-11-26",
      },
      {
        slug: "brand-platform",
        title: "Brand platform: why it matters in the AI era",
        date: "2026-11-08",
      },
    ],
  },
  {
    slug: "finance",
    name: "Finance",
    articles: [
      {
        slug: "cfo-toolkit-2026",
        title: "CFO toolkit 2026: what belongs in the stack",
        date: "2026-12-12",
      },
      {
        slug: "cash-flow-crisis",
        title: "Cash flow in a crisis: 5 survival rules",
        date: "2026-11-24",
      },
      {
        slug: "ipo-window",
        title: "IPO on the exchange: the window is open",
        date: "2026-11-06",
      },
    ],
  },
  {
    slug: "career",
    name: "Career and growth",
    articles: [
      {
        slug: "skills-2026",
        title: "Top 10 skills of 2026",
        date: "2026-12-10",
      },
      {
        slug: "career-pivot",
        title: "Changing career at 40+: real stories",
        date: "2026-11-22",
      },
      {
        slug: "soft-skills-ai",
        title: "Soft skills in the AI era: what becomes key",
        date: "2026-11-04",
      },
    ],
  },
  {
    slug: "investments",
    name: "Investments",
    articles: [
      {
        slug: "private-equity",
        title: "Private equity: who invests and where",
        date: "2026-12-09",
      },
      {
        slug: "venture-2026",
        title: "Venture market 2026: trends and segments",
        date: "2026-11-21",
      },
      {
        slug: "bonds-vs-stocks",
        title: "Bonds vs stocks: where to earn in 2026",
        date: "2026-11-02",
      },
    ],
  },
].map((category) => ({
  ...category,
  // Example links stay on the page
  href: `#${category.slug}`,
  articles: category.articles.map((article) => ({
    ...article,
    href: `#${category.slug}/${article.slug}`,
  })),
}))

const DEFAULT_FEATURED: HeaderNewsroomLink[] = [
  { label: "Special projects", href: "#special" },
  { label: "Video", href: "#video" },
]

const DEFAULT_FORMATS: HeaderNewsroomLink[] = [
  { label: "News", href: "#news" },
  { label: "Longreads", href: "#longreads" },
  { label: "Interviews", href: "#interview" },
  { label: "Video", href: "#video" },
  { label: "Special projects", href: "#special" },
]

const DEFAULT_MORE: HeaderNewsroomLink[] = [
  { label: "Useful materials", href: "#useful" },
  { label: "Tools", href: "#tools" },
  { label: "All sections", href: "#all-sections" },
]

const DEFAULT_BRAND: [string, string] = ["Ledger", "Daily"]

const DEFAULT_CONSENT_LINKS: HeaderNewsroomConsentLinks = {
  marketing: "#legal/newsletter",
  privacy: "#legal/privacy",
}

const defaultRenderLink = ({ children, ...props }: HeaderNewsroomLinkProps) => (
  <a {...props}>{children}</a>
)

/** Hover intent of the desktop panels, ms (mouse only; click always works). */
const OPEN_DELAY = 200
const CLOSE_DELAY = 150
const SEARCH_DEBOUNCE = 300
const SUCCESS_AUTOCLOSE = 2500
/** Order of the panels: switching to a later one slides in from the end. */
const PANELS = ["sections", "formats", "more"]
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/* -------------------------------------------------------------------------- */
/* Styles: sun/moon morph, panel motion, search overlay.                      */
/* -------------------------------------------------------------------------- */

const CSS = `
.hm-sm-body,.hm-sm-rays-mask,.hm-sm-cutout{transform-origin:center;transition:transform .25s ease-out!important}
.hm-sm-body{fill:currentColor;transform:rotate(-35deg)}
.hm-sm-rays{stroke:currentColor;stroke-width:2px}
.dark .hm-sm-body{transform:rotate(-35deg) scale(1.5)}
.dark .hm-sm-rays-mask{transform:scale(.5)}
.dark .hm-sm-cutout{transform:translateX(-15px)}
.hm-shelf:not([hidden])[data-motion=open]{animation:gooseui-hm-shelf-in .2s ease-out}
.hm-shelf:not([hidden])[data-motion=from-end] .hm-shelf-inner{animation:gooseui-hm-from-end .2s cubic-bezier(.22,1,.36,1)}
.hm-shelf:not([hidden])[data-motion=from-start] .hm-shelf-inner{animation:gooseui-hm-from-start .2s cubic-bezier(.22,1,.36,1)}
@keyframes gooseui-hm-shelf-in{from{opacity:0;translate:0 -.5rem}}
@keyframes gooseui-hm-from-end{from{opacity:0;translate:13rem 0}}
@keyframes gooseui-hm-from-start{from{opacity:0;translate:-13rem 0}}
dialog[data-goose-dialog].hm-search{scale:1}
dialog[data-goose-dialog].hm-search::backdrop{background:transparent}
@starting-style{dialog[data-goose-dialog].hm-search[open]{scale:1}}
dialog[data-goose-dialog].hm-search[open] .hm-search-body{animation:gooseui-hm-search-in .3s ease-out}
@keyframes gooseui-hm-search-in{from{opacity:0;translate:0 -1rem}}
@media (prefers-reduced-motion:reduce){
.hm-sm-body,.hm-sm-rays-mask,.hm-sm-cutout{transition-duration:0s!important}
.hm-shelf,.hm-shelf-inner,.hm-search-body{animation:none!important}
}
`

// Added to <head> only while the theme changes: a diagonal clip-path reveal,
// from the top left into dark and from the bottom right back into light.
const REVEAL_CSS = `
::view-transition-group(root){animation-duration:.7s;animation-timing-function:cubic-bezier(.19,1,.22,1)}
::view-transition-old(root),::view-transition-new(root){mix-blend-mode:normal}
::view-transition-new(root){animation-name:gooseui-hm-reveal-light;animation-fill-mode:both}
::view-transition-old(root),.dark::view-transition-old(root){animation:none;z-index:-1}
.dark::view-transition-new(root){animation-name:gooseui-hm-reveal-dark}
@keyframes gooseui-hm-reveal-dark{from{clip-path:polygon(50% -71%,-50% 71%,-50% 71%,50% -71%)}to{clip-path:polygon(50% -71%,-50% 71%,50% 171%,171% 50%)}}
@keyframes gooseui-hm-reveal-light{from{clip-path:polygon(171% 50%,50% 171%,50% 171%,171% 50%)}to{clip-path:polygon(171% 50%,50% 171%,-50% 71%,50% -71%)}}
`

function revealTheme(apply: () => void) {
  if (
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    apply()
    return
  }
  const style = document.createElement("style")
  style.textContent = REVEAL_CSS
  document.head.appendChild(style)
  // flushSync commits the theme class before the new snapshot is taken
  const transition = document.startViewTransition(() => flushSync(apply))
  transition.ready.catch(() => {})
  transition.finished.finally(() => style.remove()).catch(() => {})
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const categoryHref = (category: HeaderNewsroomCategory) =>
  category.href ?? `/${category.slug}`

const articleHref = (
  category: HeaderNewsroomCategory,
  article: HeaderNewsroomArticle,
) => article.href ?? `/${category.slug}/${article.slug}`

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )

const toTime = (date?: string) => {
  const time = date ? Date.parse(date) : Number.NaN
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time
}

/** Newest first; every word of the query must appear in the title or category. */
function searchLocal(
  items: HeaderNewsroomSearchResult[],
  query: string,
  limit: number,
) {
  const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const sorted = [...items].sort((a, b) => toTime(b.date) - toTime(a.date) || 0)
  const found = terms.length
    ? sorted.filter((item) => {
        const text = `${item.title} ${item.category ?? ""}`.toLocaleLowerCase()
        return terms.every((term) => text.includes(term))
      })
    : sorted
  return found.slice(0, limit)
}

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

const brandButton =
  "cursor-pointer rounded-[0.375rem] bg-[var(--header-accent)] font-bold text-[var(--header-accent-foreground)] transition-all duration-300 ease-in-out hover:brightness-90 motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 motion-reduce:transition-none"

/* -------------------------------------------------------------------------- */
/* Sun/moon icon: CSS follows the .dark class, so it never needs a mount.     */
/* -------------------------------------------------------------------------- */

function SunMoonIcon({ className }: { className?: string }) {
  const id = `hm-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        {/* Mask luminance values, not colours */}
        <mask id={`${id}-center`}>
          <rect x="0" y="0" width="32" height="32" fill="white" />
          <circle className="hm-sm-cutout" cx="40" cy="16" r="8" fill="black" />
        </mask>
        <mask id={`${id}-rays`}>
          <circle
            className="hm-sm-rays-mask"
            cx="16"
            cy="16"
            r="16"
            fill="white"
          />
        </mask>
      </defs>
      <circle
        className="hm-sm-body"
        mask={`url(#${id}-center)`}
        r="8"
        cx="16"
        cy="16"
      />
      <path
        className="hm-sm-rays"
        mask={`url(#${id}-rays)`}
        d="M6,16l-6,0 M8.929,8.929l-4.243,-4.243 M8.929,23.071l-4.243,4.243 M16,26l-0,6 M27.314,27.314l-4.243,-4.243 M32,16l-6,0 M27.314,4.686l-4.243,4.243 M16,-0l-0,6"
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* Search overlay content. Remounted on every open, so it starts clean.       */
/* -------------------------------------------------------------------------- */

interface SearchPanelProps {
  open: boolean
  labels: Labels
  items: HeaderNewsroomSearchResult[]
  onSearch?: (query: string) => Promise<HeaderNewsroomSearchResult[]>
  limit: number
  formatDate: (date: string) => string
  renderLink: (props: HeaderNewsroomLinkProps) => React.ReactNode
  onClose: () => void
}

const resultsGrid =
  "mx-auto mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:max-w-[calc(50%-0.75rem)]"

function SearchPanel({
  open,
  labels,
  items,
  onSearch,
  limit,
  formatDate,
  renderLink,
  onClose,
}: SearchPanelProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [query, setQuery] = React.useState("")
  // The latest items show at once when the list is local
  const [results, setResults] = React.useState<HeaderNewsroomSearchResult[]>(
    () => (open && !onSearch ? searchLocal(items, "", limit) : []),
  )
  const [loading, setLoading] = React.useState(() => open && !!onSearch)
  const source = React.useRef({ items, onSearch, limit })
  const request = React.useRef(0)

  React.useEffect(() => {
    source.current = { items, onSearch, limit }
  })

  React.useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50)
    return () => window.clearTimeout(timer)
  }, [open])

  // Latest items right away on open, debounced search while typing
  React.useEffect(() => {
    if (!open) return
    const q = query.trim()
    const id = ++request.current
    const timer = window.setTimeout(
      async () => {
        const { items, onSearch, limit } = source.current
        if (!onSearch) {
          setResults(searchLocal(items, q, limit))
          return
        }
        setLoading(true)
        try {
          const next = await onSearch(q)
          if (id === request.current) setResults(next)
        } catch {
          if (id === request.current) setResults([])
        } finally {
          if (id === request.current) setLoading(false)
        }
      },
      q ? SEARCH_DEBOUNCE : 0,
    )
    return () => window.clearTimeout(timer)
  }, [open, query])

  const q = query.trim()
  const status = loading
    ? labels.searchLoading
    : results.length > 0
      ? q
        ? fill(labels.searchResults, { count: results.length })
        : ""
      : q
        ? labels.searchEmptyTitle
        : ""

  const closeOnClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    // Keep the overlay when the link opens in a new tab
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
      return
    onClose()
  }

  return (
    <div className="hm-search-body min-h-full">
      <div className="sticky top-0 z-10 bg-background/70 px-4 pt-6 pb-4 backdrop-blur-[10px] sm:pt-10 md:px-8 lg:px-12">
        <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-lg bg-card px-3 py-3 shadow-sm ring-1 ring-foreground/10 focus-within:ring-2 focus-within:ring-ring sm:gap-4 sm:px-4">
          <Search
            aria-hidden="true"
            className="size-5 shrink-0 text-muted-foreground sm:size-6"
          />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={labels.searchPlaceholder}
            aria-label={labels.search}
            className="min-w-0 flex-1 bg-transparent text-[1.125rem] leading-6 tracking-[-0.01em] text-foreground outline-none placeholder:text-muted-foreground sm:text-[1.5rem] sm:leading-7 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                inputRef.current?.focus()
              }}
              className="hidden shrink-0 cursor-pointer rounded-sm text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:block"
            >
              {labels.clearSearch}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeSearch}
            className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-5 sm:size-6" />
          </button>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>

      <div className="mx-auto max-w-[90rem] px-4 pb-10 md:px-8 lg:px-12">
        {results.length > 0 ? (
          <ul className={resultsGrid}>
            {results.map((item) => (
              <li key={item.id ?? item.href}>
                {renderLink({
                  href: item.href,
                  onClick: closeOnClick,
                  className: cn(
                    "group flex cursor-pointer flex-col gap-6 rounded-lg",
                    focusRing,
                    "focus-visible:ring-offset-4",
                  ),
                  children: (
                    <>
                      <span className="relative block aspect-[312/175] overflow-hidden rounded-lg bg-muted">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.imageAlt ?? ""}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                          />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center bg-[color-mix(in_oklab,var(--header-accent)_14%,var(--muted))] transition-transform duration-300 motion-safe:group-hover:scale-105">
                            <Newspaper
                              aria-hidden="true"
                              className="size-8 text-[var(--header-accent)] opacity-70"
                            />
                          </span>
                        )}
                      </span>
                      <span className="flex flex-col gap-1">
                        {item.date && (
                          <time
                            dateTime={item.date}
                            className="text-[0.6875rem] leading-4 tracking-[-0.01em] text-muted-foreground"
                          >
                            {formatDate(item.date)}
                          </time>
                        )}
                        <span className="mt-1 text-base leading-5 tracking-[-0.01em]">
                          {item.category && (
                            <span className="text-[var(--header-accent)]">
                              #{item.category}{" "}
                            </span>
                          )}
                          <span className="font-bold text-foreground">
                            {item.title}
                          </span>
                        </span>
                      </span>
                    </>
                  ),
                })}
              </li>
            ))}
          </ul>
        ) : loading ? (
          <ul aria-hidden="true" className={resultsGrid}>
            {[0, 1, 2, 3].map((index) => (
              <li key={index} className="flex flex-col gap-6">
                <span className="block aspect-[312/175] animate-pulse rounded-lg bg-foreground/10 motion-reduce:animate-none" />
                <span className="flex flex-col gap-2">
                  <span className="block h-3 w-20 animate-pulse rounded bg-foreground/10 motion-reduce:animate-none" />
                  <span className="block h-4 w-full animate-pulse rounded bg-foreground/10 motion-reduce:animate-none" />
                  <span className="block h-4 w-3/4 animate-pulse rounded bg-foreground/10 motion-reduce:animate-none" />
                </span>
              </li>
            ))}
          </ul>
        ) : q ? (
          <div className="mt-8 flex flex-col items-center gap-2 p-6 text-center text-balance md:p-12">
            <SearchX
              aria-hidden="true"
              className="mb-2 size-7 text-muted-foreground"
            />
            <p className="text-lg font-medium text-foreground">
              {labels.searchEmptyTitle}
            </p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {fill(labels.searchEmptyDescription, { query: q })}
            </p>
          </div>
        ) : (
          <p className="mt-8 text-center text-sm text-muted-foreground">
            {labels.searchHint}
          </p>
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Subscribe form: email, consent, submitting, success and error states.      */
/* -------------------------------------------------------------------------- */

interface SubscribeFormProps {
  /** Input and button in one row from `sm` up. */
  inline?: boolean
  labels: Labels
  consentLinks: HeaderNewsroomConsentLinks
  renderLink: (props: HeaderNewsroomLinkProps) => React.ReactNode
  onSubmit?: (email: string) => Promise<void>
  /** Called a moment after a successful submit, e.g. to close the popover. */
  onSuccess?: () => void
}

function SubscribeForm({
  inline = false,
  labels,
  consentLinks,
  renderLink,
  onSubmit,
  onSuccess,
}: SubscribeFormProps) {
  const id = React.useId()
  const errorId = `${id}-error`
  const consentId = `${id}-consent`
  const [email, setEmail] = React.useState("")
  const [agreed, setAgreed] = React.useState(false)
  const [emailError, setEmailError] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState<
    "idle" | "submitting" | "success" | "error"
  >("idle")
  const [submitted, setSubmitted] = React.useState("")
  const successRef = React.useRef<HTMLDivElement>(null)
  const onSuccessRef = React.useRef(onSuccess)

  React.useEffect(() => {
    onSuccessRef.current = onSuccess
  })

  React.useEffect(() => {
    if (status !== "success") return
    // The submit button is gone: keep focus inside the popover or drawer
    successRef.current?.focus()
    const timer = window.setTimeout(
      () => onSuccessRef.current?.(),
      SUCCESS_AUTOCLOSE,
    )
    return () => window.clearTimeout(timer)
  }, [status])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!agreed || status === "submitting") return
    const value = email.trim()
    if (!value) {
      setEmailError(labels.emailRequired)
      return
    }
    if (!EMAIL_PATTERN.test(value)) {
      setEmailError(labels.emailInvalid)
      return
    }
    setStatus("submitting")
    try {
      await onSubmit?.(value)
      setSubmitted(value)
      setStatus("success")
    } catch {
      setStatus("error")
    }
  }

  if (status === "success") {
    const [before, after = ""] =
      labels.subscribeSuccessDescription.split("{email}")
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-center gap-3 py-4 text-center outline-none"
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-[var(--header-accent)]/15 text-[var(--header-accent)]">
          <Check aria-hidden="true" className="size-6" strokeWidth={3} />
        </div>
        <p className="text-base leading-5 font-bold tracking-[-0.01em] text-foreground">
          {labels.subscribeSuccessTitle}
        </p>
        <p className="text-sm leading-5 text-muted-foreground">
          {before}
          <span className="font-medium text-foreground">{submitted}</span>
          {after}
        </p>
      </div>
    )
  }

  const consentLink =
    "cursor-pointer rounded-sm underline underline-offset-2 outline-none hover:text-[var(--header-accent)] focus-visible:ring-2 focus-visible:ring-ring"

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={status === "submitting"}
      className="flex flex-col gap-4"
    >
      <div
        className={
          inline
            ? "flex flex-col gap-4 sm:flex-row sm:items-start"
            : "flex flex-col gap-4"
        }
      >
        <div className="flex w-full min-w-0 flex-1 flex-col sm:max-w-96">
          <input
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (emailError) setEmailError(null)
              if (status === "error") setStatus("idle")
            }}
            placeholder={labels.emailPlaceholder}
            aria-label={labels.emailLabel}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={errorId}
            className={cn(
              "w-full rounded-lg bg-muted px-5 py-4 text-base leading-4 tracking-[-0.01em] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
              emailError && "ring-2 ring-destructive ring-inset",
            )}
          />
          <p
            id={errorId}
            role="alert"
            className="mt-1.5 min-h-4 text-xs leading-4 tracking-[-0.01em] text-destructive"
          >
            {emailError}
          </p>
        </div>
        <button
          type="submit"
          disabled={!agreed}
          // Not disabled while sending, so focus stays on the button
          aria-disabled={status === "submitting" || undefined}
          className={cn(
            brandButton,
            focusRing,
            "w-full px-6 py-4 text-base leading-4 tracking-[-0.01em] whitespace-nowrap",
            inline && "sm:w-auto",
          )}
        >
          {status === "submitting"
            ? labels.subscribing
            : labels.subscribeSubmit}
        </button>
      </div>
      <div className="flex items-start gap-3">
        <Checkbox
          id={consentId}
          size="sm"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
          className="shrink-0 [--checkbox-checked:var(--header-accent)]"
        />
        <label
          htmlFor={consentId}
          className="cursor-pointer text-[0.6875rem] leading-[0.9375rem] tracking-[-0.01em] text-foreground"
        >
          {labels.consentBefore}{" "}
          {renderLink({
            href: consentLinks.marketing,
            className: consentLink,
            children: labels.consentMarketing,
          })}{" "}
          {labels.consentBetween}{" "}
          {renderLink({
            href: consentLinks.privacy,
            className: consentLink,
            children: labels.consentPrivacy,
          })}
        </label>
      </div>
      {status === "error" && (
        <p
          role="alert"
          className="text-xs leading-4 tracking-[-0.01em] text-destructive"
        >
          {labels.subscribeError}
        </p>
      )}
    </form>
  )
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Sticky media header: a full-width Sections panel (categories with article
 * previews), Formats and More panels that open on hover or click, a search
 * overlay, an animated sun/moon theme toggle, a subscribe popover (a bottom
 * drawer from the mobile menu) and a mobile menu sheet.
 */
export function HeaderNewsroom({
  actions,
  brand = DEFAULT_BRAND,
  logo,
  homeHref = "/",
  categories = DEFAULT_CATEGORIES,
  featuredLinks = DEFAULT_FEATURED,
  formatLinks = DEFAULT_FORMATS,
  moreLinks = DEFAULT_MORE,
  activeHref,
  labels: labelsProp,
  brandColor,
  brandForeground,
  onSubscribe,
  onSubscribeSubmit,
  consentLinks = DEFAULT_CONSENT_LINKS,
  searchItems,
  onSearch,
  searchLimit = 6,
  formatDate,
  locale = "en-US",
  renderLink = defaultRenderLink,
  className,
}: HeaderNewsroomProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp } as Labels
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const menuId = `hm-${uid}-menu`
  const searchId = `hm-${uid}-search`
  const subscribeTitleId = `hm-${uid}-subscribe`

  const [menuOpen, setMenuOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [searchSession, setSearchSession] = React.useState(0)
  const [subscribeOpen, setSubscribeOpen] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [formKey, setFormKey] = React.useState(0)
  const [navValue, setNavValue] = React.useState("")
  const [navMotion, setNavMotion] = React.useState<
    "open" | "from-start" | "from-end"
  >("open")
  const [activeCategory, setActiveCategory] = React.useState("")
  const navRef = React.useRef("")
  const navRoot = React.useRef<HTMLElement>(null)
  const navId = `hm-${uid}-nav`
  const timers = React.useRef<{
    open?: number
    close?: number
    drawer?: number
    reset?: number
  }>({})
  const { resolvedTheme, setTheme } = useTheme()

  const vars = {
    "--header-accent": brandColor ?? "var(--primary)",
    // Only a custom accent without a foreground: black or white by lightness
    "--header-accent-foreground":
      brandForeground ??
      (brandColor
        ? "oklch(from var(--header-accent) clamp(0, (0.65 - l) * 1000, 1) 0 0)"
        : "var(--primary-foreground)"),
  } as React.CSSProperties

  React.useEffect(() => {
    const pending = timers.current
    return () => {
      window.clearTimeout(pending.open)
      window.clearTimeout(pending.close)
      window.clearTimeout(pending.drawer)
      window.clearTimeout(pending.reset)
    }
  }, [])

  // The sheet is mobile only: close it when the desktop bar comes back
  React.useEffect(() => {
    const query = window.matchMedia("(min-width: 1240px)")
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])

  const changeNav = React.useCallback((next: string) => {
    const prev = navRef.current
    if (prev === next) return
    navRef.current = next
    if (next) {
      const from = PANELS.indexOf(prev)
      setNavMotion(
        from < 0
          ? "open"
          : PANELS.indexOf(next) > from
            ? "from-end"
            : "from-start",
      )
      // Each time the Sections panel opens it starts at the first category
      if (next === "sections") setActiveCategory("")
    }
    setNavValue(next)
  }, [])

  const clearHover = () => {
    window.clearTimeout(timers.current.open)
    window.clearTimeout(timers.current.close)
  }

  const hoverEnter = (value: string) => (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return
    clearHover()
    if (navRef.current) changeNav(value)
    else
      timers.current.open = window.setTimeout(
        () => changeNav(value),
        OPEN_DELAY,
      )
  }

  const hoverLeave = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return
    clearHover()
    timers.current.close = window.setTimeout(() => changeNav(""), CLOSE_DELAY)
  }

  // An open panel closes on a click outside the navigation
  React.useEffect(() => {
    if (!navValue) return
    const onDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !navRoot.current?.contains(event.target)
      )
        changeNav("")
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [navValue, changeNav])

  // ...and on a link click inside it, whatever renderLink returns
  React.useEffect(() => {
    const nav = navRoot.current
    if (!nav) return
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[href]"))
        changeNav("")
    }
    nav.addEventListener("click", onClick)
    return () => nav.removeEventListener("click", onClick)
  }, [changeNav])

  const panelLinks = (value: string) => [
    ...(document
      .getElementById(`${navId}-panel-${value}`)
      ?.querySelectorAll<HTMLElement>("a[href]") ?? []),
  ]

  // Disclosure navigation: arrows move along the bar, ArrowDown enters a
  // panel, arrows move inside it, Escape closes it and returns to its trigger
  const navKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement
    const key = event.key
    if (key === "Escape") {
      const open = navRef.current
      if (!open) return
      event.preventDefault()
      changeNav("")
      document.getElementById(`${navId}-trigger-${open}`)?.focus()
      return
    }
    const panel = target.closest<HTMLElement>("[data-hm-shelf]")
    if (panel) {
      if (key !== "ArrowDown" && key !== "ArrowUp") return
      const links = panelLinks(panel.dataset.hmShelf ?? "")
      const index = links.indexOf(target)
      if (index < 0) return
      event.preventDefault()
      const step = key === "ArrowDown" ? 1 : -1
      links[(index + step + links.length) % links.length]?.focus()
      return
    }
    // Top level: the trigger or link that is the direct child of each item
    const items = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        ":scope > ul > li > :is(a[href], button)",
      ),
    ]
    const index = items.indexOf(target)
    if (index < 0) return
    const value = target.dataset.hmPanel
    if (value && (key === "ArrowDown" || key === "ArrowUp")) {
      event.preventDefault()
      changeNav(value)
      requestAnimationFrame(() => {
        const links = panelLinks(value)
        ;(key === "ArrowUp" ? links.at(-1) : links[0])?.focus()
      })
      return
    }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return
    event.preventDefault()
    const next =
      key === "Home"
        ? items[0]
        : key === "End"
          ? items.at(-1)
          : items[
              (index + (key === "ArrowRight" ? 1 : -1) + items.length) %
                items.length
            ]
    next?.focus()
    if (navRef.current) changeNav(next?.dataset.hmPanel ?? "")
  }

  const toggleTheme = () => {
    const isDark = resolvedTheme
      ? resolvedTheme === "dark"
      : document.documentElement.classList.contains("dark")
    revealTheme(() => setTheme(isDark ? "light" : "dark"))
  }

  const openSearch = () => {
    setSearchSession((session) => session + 1)
    setSearchOpen(true)
  }

  // The form stays mounted in the popover and the drawer: reset it once closed
  const resetFormLater = (open: boolean) => {
    window.clearTimeout(timers.current.reset)
    if (!open)
      timers.current.reset = window.setTimeout(
        () => setFormKey((key) => key + 1),
        350,
      )
  }

  const changeSubscribe = (open: boolean) => {
    setSubscribeOpen(open)
    resetFormLater(open)
  }

  const changeDrawer = (open: boolean) => {
    setDrawerOpen(open)
    resetFormLater(open)
  }

  const subscribeFromMenu = () => {
    setMenuOpen(false)
    if (onSubscribe) {
      onSubscribe()
      return
    }
    // Open the drawer after the sheet has closed, not on top of it
    window.clearTimeout(timers.current.drawer)
    timers.current.drawer = window.setTimeout(() => changeDrawer(true), 250)
  }

  const localItems = React.useMemo(
    () =>
      searchItems ??
      categories.flatMap((category) =>
        (category.articles ?? []).map((article) => ({
          id: `${category.slug}/${article.slug}`,
          title: article.title,
          href: articleHref(category, article),
          category: category.name,
          date: article.date,
          image: article.image,
        })),
      ),
    [searchItems, categories],
  )

  const dateFormatter = React.useMemo(() => {
    if (formatDate) return formatDate
    const intl = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    })
    return (value: string) => {
      const date = new Date(value)
      return Number.isNaN(date.getTime()) ? value : intl.format(date)
    }
  }, [formatDate, locale])

  const current = (href: string) =>
    activeHref === href ? ("page" as const) : undefined

  const brandMark = (small?: boolean) =>
    logo ?? (
      <span
        className={cn(
          "flex min-w-0 items-center gap-2 font-black uppercase tracking-[-0.02em] whitespace-nowrap text-foreground",
          small ? "text-[1.125rem] leading-6" : "text-[1.25rem] leading-7",
        )}
      >
        <span className="truncate">{brand[0]}</span>
        <span
          aria-hidden="true"
          className={cn(
            "inline-block rounded-[2px] bg-[var(--header-accent)]",
            small ? "size-2.5" : "size-3",
          )}
        />
        <span className="truncate">{brand[1]}</span>
      </span>
    )

  const homeLink = (small?: boolean) =>
    renderLink({
      href: homeHref,
      className: cn(
        "flex min-w-0 items-center rounded-sm cursor-pointer",
        focusRing,
      ),
      children: (
        <>
          <span className="sr-only">{labels.home}</span>
          {brandMark(small)}
        </>
      ),
    })

  const barLink =
    "inline-flex h-9 w-max cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-[var(--header-accent)] motion-reduce:transition-none"

  if (actions)
    return (
      <header
        style={vars}
        className={cn(
          "sticky top-0 z-50 border-b border-foreground/10 bg-background/80 backdrop-blur-md",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8 lg:px-12 lg:py-4">
          {homeLink()}
          <nav
            aria-label={labels.navigation}
            className="hidden min-w-0 flex-1 flex-wrap justify-center gap-1 lg:flex"
          >
            {featuredLinks.map((link) => (
              <React.Fragment key={link.href + link.label}>
                {renderLink({
                  href: link.href,
                  className: barLink,
                  children: link.label,
                })}
              </React.Fragment>
            ))}
          </nav>
          {actions}
        </div>
      </header>
    )

  /* ---------------------------- Desktop panels ---------------------------- */

  const activeCat =
    categories.find((category) => category.slug === activeCategory) ??
    categories[0]
  const activeArticles = activeCat?.articles ?? []

  const panelLink =
    "block cursor-pointer rounded-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"

  const sectionsPanel = (
    <div className="grid w-full grid-cols-[280px_minmax(0,28rem)] gap-12">
      <ul className="flex flex-col">
        {categories.map((category) => {
          const isActive = category.slug === activeCat?.slug
          const href = categoryHref(category)
          return (
            <li
              key={category.slug}
              onMouseEnter={() => setActiveCategory(category.slug)}
              onFocus={() => setActiveCategory(category.slug)}
              className={cn(
                "relative",
                isActive &&
                  "after:absolute after:top-1/2 after:right-0 after:h-5 after:w-0.5 after:-translate-y-1/2 after:bg-[var(--header-accent)]",
              )}
            >
              {renderLink({
                href,
                "aria-current": current(href),
                className: cn(
                  panelLink,
                  "py-2 pr-4 text-[0.9375rem] leading-5",
                  isActive
                    ? "font-bold text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                ),
                children: category.name,
              })}
            </li>
          )
        })}
      </ul>

      <div className="flex flex-col pt-2">
        <ul className="flex flex-col gap-5">
          {activeArticles.length === 0 ? (
            <li className="text-[0.9375rem] leading-5 text-muted-foreground">
              {labels.sectionEmpty}
            </li>
          ) : (
            activeArticles.slice(0, 4).map((article) => {
              const href = articleHref(activeCat, article)
              return (
                <li key={article.slug}>
                  {renderLink({
                    href,
                    "aria-current": current(href),
                    className: cn(
                      panelLink,
                      "text-[0.9375rem] leading-5 text-foreground hover:text-[var(--header-accent)]",
                    ),
                    children: article.title,
                  })}
                </li>
              )
            })
          )}
        </ul>
        {activeCat &&
          renderLink({
            href: categoryHref(activeCat),
            className: cn(
              panelLink,
              "group/cta mt-8 inline-flex w-fit items-center gap-1 text-sm leading-5 font-medium text-[var(--header-accent)] hover:opacity-80",
            ),
            children: (
              <>
                {labels.goToSection}
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
                />
              </>
            ),
          })}
      </div>
    </div>
  )

  const linksPanel = (links: HeaderNewsroomLink[]) => (
    <ul className="flex flex-col gap-1">
      {links.map((link) => (
        <li key={`${link.href}-${link.label}`}>
          {renderLink({
            href: link.href,
            "aria-current": current(link.href),
            className: cn(
              panelLink,
              "rounded-md p-3 text-[0.9375rem] leading-5 font-bold text-foreground hover:bg-foreground/5 focus-visible:bg-foreground/5 aria-[current=page]:text-[var(--header-accent)]",
            ),
            children: link.label,
          })}
        </li>
      ))}
    </ul>
  )

  // A trigger and its full-width shelf. The item is static, so the shelf
  // hangs from the sticky header: full width, right under its border
  const panelItem = (
    value: string,
    title: string,
    content: React.ReactNode,
  ) => {
    const open = navValue === value
    return (
      <li onPointerEnter={hoverEnter(value)} onPointerLeave={hoverLeave}>
        <button
          type="button"
          id={`${navId}-trigger-${value}`}
          data-hm-panel={value}
          aria-expanded={open}
          aria-controls={`${navId}-panel-${value}`}
          onClick={() => {
            clearHover()
            changeNav(open ? "" : value)
          }}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
            open && "bg-muted",
          )}
        >
          {title}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3 transition-transform duration-300 motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        </button>
        <div
          id={`${navId}-panel-${value}`}
          data-hm-shelf={value}
          data-motion={navMotion}
          aria-labelledby={`${navId}-trigger-${value}`}
          hidden={!open}
          className="hm-shelf absolute inset-x-0 top-full z-50 overflow-hidden border-t border-foreground/10 bg-popover text-popover-foreground shadow-lg"
        >
          <div className="hm-shelf-inner mx-auto flex w-full max-w-4xl justify-start px-8 py-10 lg:px-12">
            {content}
          </div>
        </div>
      </li>
    )
  }

  const iconButton = cn(
    "flex cursor-pointer items-center justify-center rounded-full border border-foreground/15 p-2 text-foreground transition-colors duration-300 ease-in-out hover:border-[var(--header-accent)]/40 hover:text-[var(--header-accent)] motion-reduce:transition-none",
    focusRing,
  )

  const headerSubscribe = cn(
    "hidden cursor-pointer rounded-[0.375rem] bg-[var(--header-accent)] px-4 py-3 text-[0.6875rem] leading-4 font-bold tracking-[-0.01em] whitespace-nowrap text-[var(--header-accent-foreground)] transition-[filter] duration-300 hover:brightness-90 motion-reduce:transition-none md:block lg:py-4",
    focusRing,
  )

  /* ------------------------------ Mobile menu ----------------------------- */

  const mobileTitle = (title: string, first?: boolean) => (
    <p
      className={cn(
        "px-4 pb-2 text-[0.6875rem] leading-4 font-bold uppercase tracking-[0.05em] text-muted-foreground",
        first ? "pt-4" : "pt-6",
      )}
    >
      {title}
    </p>
  )

  const mobileLink = (key: string, href: string, label: string) => (
    <SheetClose key={key} asChild>
      {renderLink({
        href,
        "aria-current": current(href),
        className:
          "flex cursor-pointer items-center px-4 py-3 text-base leading-5 tracking-[-0.01em] text-foreground outline-none transition-colors hover:bg-foreground/5 hover:text-[var(--header-accent)] focus-visible:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=page]:font-medium aria-[current=page]:text-[var(--header-accent)]",
        children: label,
      })}
    </SheetClose>
  )

  const subscribeForm = (inline: boolean, onSuccess: () => void) => (
    <SubscribeForm
      key={formKey}
      inline={inline}
      labels={labels}
      consentLinks={consentLinks}
      renderLink={renderLink}
      onSubmit={onSubscribeSubmit}
      onSuccess={onSuccess}
    />
  )

  return (
    <>
      <header
        style={vars}
        className={cn(
          "sticky top-0 z-50 border-b border-foreground/10 bg-background/80 backdrop-blur-md",
          className,
        )}
      >
        <style href="gooseui-header-newsroom" precedence="default">
          {CSS}
        </style>
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8 lg:px-12 lg:py-4">
          {homeLink()}

          {/* Desktop navigation */}
          <nav
            ref={navRoot}
            aria-label={labels.navigation}
            onKeyDown={navKeyDown}
            onBlur={(event) => {
              // Focus moved to another element outside: close the panel
              const next = event.relatedTarget
              if (next instanceof Node && !event.currentTarget.contains(next))
                changeNav("")
            }}
            className="hidden flex-1 justify-center min-[1240px]:flex"
          >
            <ul className="flex items-center gap-1">
              {categories.length > 0 &&
                panelItem("sections", labels.categories, sectionsPanel)}
              {featuredLinks.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  {renderLink({
                    href: link.href,
                    "aria-current": current(link.href),
                    className: barLink,
                    children: link.label,
                  })}
                </li>
              ))}
              {formatLinks.length > 0 &&
                panelItem("formats", labels.formats, linksPanel(formatLinks))}
              {moreLinks.length > 0 &&
                panelItem("more", labels.more, linksPanel(moreLinks))}
            </ul>
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-4 md:gap-6">
            <button
              type="button"
              className={iconButton}
              aria-label={labels.toggleTheme}
              onClick={toggleTheme}
            >
              <SunMoonIcon className="size-4" />
            </button>

            <button
              type="button"
              className={iconButton}
              aria-label={labels.search}
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              aria-controls={searchId}
              onClick={openSearch}
            >
              <Search aria-hidden="true" className="size-4" />
            </button>

            {onSubscribe ? (
              <button
                type="button"
                className={headerSubscribe}
                onClick={onSubscribe}
              >
                {labels.subscribe}
              </button>
            ) : (
              <Popover open={subscribeOpen} onOpenChange={changeSubscribe}>
                <PopoverTrigger asChild>
                  <button type="button" className={headerSubscribe}>
                    {labels.subscribe}
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  sideOffset={8}
                  aria-labelledby={subscribeTitleId}
                  className="w-[22rem] flex-col gap-4 p-5 [&:popover-open]:flex"
                >
                  <p
                    id={subscribeTitleId}
                    className="max-w-80 text-base leading-5 font-bold tracking-[-0.01em] text-foreground"
                  >
                    {labels.subscribeTitle}
                  </p>
                  {subscribeForm(false, () => changeSubscribe(false))}
                </PopoverContent>
              </Popover>
            )}

            <button
              type="button"
              className={cn(
                "flex cursor-pointer rounded-sm text-foreground transition-colors duration-300 ease-in-out hover:text-[var(--header-accent)] motion-reduce:transition-none min-[1240px]:hidden",
                focusRing,
              )}
              onClick={() => setMenuOpen(true)}
              aria-label={labels.openMenu}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls={menuId}
            >
              <MenuIcon aria-hidden="true" className="size-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          id={menuId}
          side="right"
          showCloseButton={false}
          aria-describedby={undefined}
          style={vars}
          className="w-[85vw] max-w-sm gap-0 min-[1240px]:hidden"
        >
          <SheetTitle className="sr-only">{labels.menuTitle}</SheetTitle>

          <div className="flex items-center justify-between border-b border-foreground/10 px-4 py-3">
            <SheetClose asChild>{homeLink(true)}</SheetClose>
            <SheetClose asChild>
              <button
                type="button"
                className={cn(
                  "-mr-2 flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-foreground/5",
                  focusRing,
                )}
                aria-label={labels.closeMenu}
              >
                <X aria-hidden="true" className="size-6 text-foreground" />
              </button>
            </SheetClose>
          </div>

          <nav
            aria-label={labels.navigation}
            className="flex-1 overflow-y-auto py-2"
          >
            {categories.length > 0 && mobileTitle(labels.categories, true)}
            {categories.map((category) =>
              mobileLink(category.slug, categoryHref(category), category.name),
            )}
            {formatLinks.length > 0 &&
              mobileTitle(labels.formats, categories.length === 0)}
            {formatLinks.map((link) =>
              mobileLink(`f-${link.href}-${link.label}`, link.href, link.label),
            )}
            {moreLinks.length > 0 && mobileTitle(labels.more)}
            {moreLinks.map((link) =>
              mobileLink(`m-${link.href}-${link.label}`, link.href, link.label),
            )}
          </nav>

          <div className="border-t border-foreground/10 p-4">
            <button
              type="button"
              className={cn(
                brandButton,
                focusRing,
                "w-full px-4 py-4 text-xs leading-4 tracking-[-0.01em] uppercase",
              )}
              onClick={subscribeFromMenu}
            >
              {labels.subscribe}
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Subscribe drawer, opened from the mobile menu */}
      {!onSubscribe && (
        <Drawer open={drawerOpen} onOpenChange={changeDrawer}>
          <DrawerContent
            aria-describedby={undefined}
            style={vars}
            className="px-4 pb-6"
          >
            <DrawerTitle className="mt-6 mb-4 text-base leading-5 font-bold tracking-[-0.01em]">
              {labels.subscribeTitle}
            </DrawerTitle>
            {subscribeForm(true, () => changeDrawer(false))}
          </DrawerContent>
        </Drawer>
      )}

      {/* Search overlay */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent
          id={searchId}
          showCloseButton={false}
          aria-describedby={undefined}
          style={vars}
          className="hm-search inset-0 m-0 h-dvh max-h-none w-full max-w-none gap-0 overflow-y-auto overscroll-contain rounded-none border-0 bg-background/80 p-0 text-foreground shadow-none backdrop-blur-[10px] sm:max-w-none"
        >
          <DialogTitle className="sr-only">{labels.search}</DialogTitle>
          <SearchPanel
            key={searchSession}
            open={searchOpen}
            labels={labels}
            items={localItems}
            onSearch={onSearch}
            limit={searchLimit}
            formatDate={dateFormatter}
            renderLink={renderLink}
            onClose={() => setSearchOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
