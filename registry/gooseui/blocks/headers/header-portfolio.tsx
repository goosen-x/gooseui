import { Download } from "lucide-react"
import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  HeaderPortfolioLanguage,
  HeaderPortfolioSheet,
  HeaderPortfolioTheme,
} from "@/registry/gooseui/blocks/headers/header-portfolio.client"
import type { LanguageOption } from "@/registry/gooseui/ui/language-switcher"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderPortfolioLink {
  label: string
  href: string
}

export interface HeaderPortfolioLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  "aria-current"?: "page"
}

export interface HeaderPortfolioLabels {
  home: string
  navigation: string
  breadcrumb: string
  downloadCv: string
  language: string
  theme: string
  menu: string
  openMenu: string
}

export interface HeaderPortfolioProps {
  /** Replace the example controls, including the mobile menu. */
  actions?: React.ReactNode
  /** Bold wordmark next to the mark. */
  brand?: string
  /** Replaces the default round mark. */
  logo?: React.ReactNode
  links?: HeaderPortfolioLink[]
  /** Href of the current page: that link gets the underline and `aria-current`. */
  activeHref?: string
  /** Optional trail after the wordmark, e.g. Projects / Case. The last item is the current page. */
  breadcrumbs?: HeaderPortfolioLink[]
  /** File behind the "Download CV" button. */
  cvHref?: string
  /** Suggested file name for the download. */
  cvFileName?: string
  /** Languages of the select. `flag` takes an emoji or a short code. */
  languages?: LanguageOption[]
  /** Code of the current language. */
  locale?: string
  /** Called with the chosen language code. Client parents only. */
  onLocaleChange?: (code: string) => void
  /** Show the language code next to the flag. */
  showLocaleCode?: boolean
  /** Diagonal hatch strip under the header. */
  hatch?: boolean
  labels?: Partial<HeaderPortfolioLabels>
  homeHref?: string
  /** Colour of the active underline and the active mobile item. Default: `var(--primary)`. */
  accentColor?: string
  /** Text colour on the accent. Default: `var(--primary-foreground)`. */
  accentForeground?: string
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderPortfolioLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderPortfolioLabels = {
  home: "Home",
  navigation: "Main",
  breadcrumb: "Breadcrumb",
  downloadCv: "Download CV",
  language: "Language",
  theme: "Theme",
  menu: "Menu",
  openMenu: "Open menu",
}

const DEFAULT_LINKS: HeaderPortfolioLink[] = [
  { label: "Home", href: "#home" },
  { label: "Activities", href: "#activities" },
  { label: "Projects", href: "#projects" },
  { label: "Blog", href: "#blog" },
  { label: "Contact", href: "#contact" },
]

const DEFAULT_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", flag: "\u{1F1EC}\u{1F1E7}" },
  { code: "de", label: "Deutsch", flag: "\u{1F1E9}\u{1F1EA}" },
  { code: "es", label: "Espa\u00f1ol", flag: "\u{1F1EA}\u{1F1F8}" },
]

const defaultRenderLink = ({
  children,
  ...props
}: HeaderPortfolioLinkProps) => <a {...props}>{children}</a>

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

const HATCH_CSS = `
[data-slot=header-portfolio-hatch]{
  background-image:repeating-linear-gradient(-45deg,var(--border) 0 1px,transparent 1px 11px);
  -webkit-mask-image:linear-gradient(to bottom,black,transparent);
  mask-image:linear-gradient(to bottom,black,transparent);
}`

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Personal site header: a bold wordmark with an optional breadcrumb trail,
 * links with an underline under the current page, a CV download, a language
 * select and a theme toggle. Below 1280px everything moves into a sheet.
 *
 * Server component; the theme toggle, the language select and the sheet are
 * small client islands.
 */
export function HeaderPortfolio({
  actions,
  brand = "brightfold",
  logo,
  links = DEFAULT_LINKS,
  activeHref = "#home",
  breadcrumbs = [],
  cvHref = "/cv.pdf",
  cvFileName,
  languages = DEFAULT_LANGUAGES,
  locale = "en",
  onLocaleChange,
  showLocaleCode = false,
  hatch = true,
  labels: labelsProp,
  homeHref = "/",
  accentColor,
  accentForeground,
  className,
  renderLink = defaultRenderLink,
}: HeaderPortfolioProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }

  const style = {
    "--header-accent": accentColor ?? "var(--primary)",
    "--header-accent-foreground":
      accentForeground ?? "var(--primary-foreground)",
    "--header-accent-tint":
      "color-mix(in oklab, var(--header-accent) 16%, transparent)",
  } as React.CSSProperties

  const mark = logo ?? (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-full border bg-background text-xl font-black text-(--header-accent) shadow-xs"
    >
      {brand.charAt(0).toUpperCase()}
    </span>
  )

  const cv = (wide?: boolean) => (
    <a
      href={cvHref}
      download={cvFileName ?? true}
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border bg-background px-4 text-xs font-medium tracking-wide whitespace-nowrap text-foreground uppercase shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground",
        focusRing,
        wide && "h-10 w-full text-sm",
      )}
    >
      <Download aria-hidden="true" className="size-3.5" />
      {labels.downloadCv}
    </a>
  )

  const language = (className?: string) => (
    <HeaderPortfolioLanguage
      languages={languages}
      locale={locale}
      onLocaleChange={onLocaleChange}
      label={labels.language}
      showCode={showLocaleCode}
      className={className}
    />
  )

  return (
    <header
      data-slot="header-portfolio"
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-background/80 text-foreground backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className,
      )}
      style={style}
    >
      {hatch && (
        <>
          <style href="gooseui-header-portfolio" precedence="default">
            {HATCH_CSS}
          </style>
          <span
            aria-hidden="true"
            data-slot="header-portfolio-hatch"
            className="pointer-events-none absolute inset-x-0 top-full h-10"
          />
        </>
      )}
      <div className="flex min-h-16 items-center justify-between gap-4 px-5">
        <div className="flex min-w-0 items-center">
          {renderLink({
            href: homeHref,
            className: cn(
              "flex min-w-0 cursor-pointer items-center gap-2 rounded-full text-2xl font-bold tracking-tight transition-colors hover:text-foreground/80",
              focusRing,
            ),
            children: (
              <>
                <span className="sr-only">{labels.home}</span>
                {mark}
                <span className="truncate">{brand}</span>
              </>
            ),
          })}
          {breadcrumbs.length > 0 && (
            <nav
              aria-label={labels.breadcrumb}
              className="ml-2 hidden min-w-0 items-center overflow-hidden sm:flex"
            >
              <ol className="flex min-w-0 items-center">
                {breadcrumbs.map((crumb, index) => {
                  const last = index === breadcrumbs.length - 1
                  return (
                    <li
                      key={crumb.href + crumb.label}
                      className={cn(
                        "flex min-w-0 items-center",
                        last && breadcrumbs.length > 1 && "hidden xl:flex",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="mx-2 text-muted-foreground"
                      >
                        /
                      </span>
                      {last ? (
                        <span
                          aria-current="page"
                          className="truncate text-lg font-medium whitespace-nowrap text-(--header-accent)"
                        >
                          {crumb.label}
                        </span>
                      ) : (
                        renderLink({
                          href: crumb.href,
                          className: cn(
                            "cursor-pointer rounded-sm text-lg font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground",
                            focusRing,
                          ),
                          children: crumb.label,
                        })
                      )}
                    </li>
                  )
                })}
              </ol>
            </nav>
          )}
        </div>

        {/* Desktop: links and controls */}
        <div
          className={cn(
            "hidden items-center gap-6",
            actions ? "min-w-0 lg:flex" : "shrink-0 xl:flex",
          )}
        >
          <nav aria-label={labels.navigation}>
            <ul className="flex flex-wrap items-center gap-x-8 gap-y-2 py-2">
              {links.map((link) => {
                const active = link.href === activeHref
                return (
                  <li key={link.href + link.label}>
                    {renderLink({
                      href: link.href,
                      "aria-current": active ? "page" : undefined,
                      className: cn(
                        "relative block cursor-pointer rounded-sm py-1 font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-(--header-accent) after:transition-transform after:duration-300 motion-reduce:after:transition-none",
                        active
                          ? "text-foreground after:scale-x-100"
                          : "text-muted-foreground after:scale-x-0 hover:text-foreground",
                        focusRing,
                      ),
                      children: link.label,
                    })}
                  </li>
                )
              })}
            </ul>
          </nav>
          {!actions && (
            <div className="flex items-center gap-2">
              {cv()}
              {language()}
              <HeaderPortfolioTheme />
            </div>
          )}
        </div>

        {/* Mobile: burger and sheet */}
        {actions ?? (
          <div className="flex shrink-0 items-center xl:hidden">
            <HeaderPortfolioSheet
              labels={{ open: labels.openMenu, title: labels.menu }}
            >
              <div className="flex min-h-[calc(100dvh-4.5rem)] flex-col">
                <nav aria-label={labels.navigation} className="flex-1 px-4">
                  <ul className="space-y-1">
                    {links.map((link) => {
                      const active = link.href === activeHref
                      return (
                        <li key={link.href + link.label}>
                          {renderLink({
                            href: link.href,
                            "aria-current": active ? "page" : undefined,
                            className: cn(
                              "block cursor-pointer rounded-lg px-4 py-2.5 font-medium transition-colors",
                              active
                                ? "bg-(--header-accent) text-(--header-accent-foreground)"
                                : "text-muted-foreground hover:bg-(--header-accent-tint) hover:text-foreground",
                              focusRing,
                            ),
                            children: link.label,
                          })}
                        </li>
                      )
                    })}
                  </ul>
                </nav>
                <div className="mt-6 space-y-3 border-t p-4">
                  {cv(true)}
                  <div className="flex items-center justify-between px-1">
                    <span className="text-sm font-medium text-muted-foreground">
                      {labels.theme}
                    </span>
                    <HeaderPortfolioTheme />
                  </div>
                  <div className="flex items-center justify-between px-1">
                    <span className="text-sm font-medium text-muted-foreground">
                      {labels.language}
                    </span>
                    {language()}
                  </div>
                </div>
              </div>
            </HeaderPortfolioSheet>
          </div>
        )}
      </div>
    </header>
  )
}
