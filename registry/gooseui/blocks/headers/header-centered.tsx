import {
  Brain,
  Briefcase,
  HeartPulse,
  Lightbulb,
  Timer,
  Users,
  Wallet,
} from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import { HeaderCenteredControls } from "@/registry/gooseui/blocks/headers/header-centered.client"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderCenteredLink {
  label: string
  href: string
  /** Shown before the label in the mobile menu. */
  icon?: React.ReactNode
}

export interface HeaderCenteredLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  "aria-current"?: "page"
}

export interface HeaderCenteredLabels {
  home: string
  navigation: string
  mobileNavigation: string
  categories: string
  openMenu: string
  menuTitle: string
}

export interface HeaderCenteredProps {
  /** Replace the example controls, including the mobile menu. */
  actions?: React.ReactNode
  homeHref?: string
  /** Two-part wordmark, the second part takes the accent color. */
  brand?: [string, string]
  /** Replaces the default logo mark. */
  logo?: React.ReactNode
  links?: HeaderCenteredLink[]
  /** href of the active link. */
  activeHref?: string
  /** Extra links listed in the mobile menu under a heading. */
  categories?: HeaderCenteredLink[]
  /** Soft accent glow under the header. */
  fade?: boolean
  /** Accent for the wordmark, the logo and the active link. Defaults to --primary. */
  accentColor?: string
  /** Color of the logo glyph on the accent. Defaults to --primary-foreground. */
  accentForeground?: string
  labels?: Partial<HeaderCenteredLabels>
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderCenteredLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderCenteredLabels = {
  home: "Home",
  navigation: "Main navigation",
  mobileNavigation: "Mobile navigation",
  categories: "Categories",
  openMenu: "Open menu",
  menuTitle: "Menu",
}

const DEFAULT_LINKS: HeaderCenteredLink[] = [
  { label: "All tests", href: "#tests" },
  { label: "Blog", href: "#blog" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
]

const DEFAULT_CATEGORIES: HeaderCenteredLink[] = [
  { label: "Personality", href: "#tests/personality", icon: <Brain /> },
  {
    label: "Emotions and stress",
    href: "#tests/emotions",
    icon: <HeartPulse />,
  },
  { label: "Relationships", href: "#tests/relationships", icon: <Users /> },
  { label: "Career and work", href: "#tests/career", icon: <Briefcase /> },
  {
    label: "Thinking and learning",
    href: "#tests/thinking",
    icon: <Lightbulb />,
  },
  { label: "Productivity", href: "#tests/productivity", icon: <Timer /> },
  { label: "Money", href: "#tests/money", icon: <Wallet /> },
]

const defaultRenderLink = ({ children, ...props }: HeaderCenteredLinkProps) => (
  <a {...props}>{children}</a>
)

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

const activeTint =
  "bg-[color-mix(in_oklab,var(--header-accent)_10%,transparent)] text-(--header-accent)"

const STYLES = `
.gooseui-header-centered-fade {
  background:
    radial-gradient(40% 100% at 15% 0%, color-mix(in oklab, var(--header-accent) 14%, transparent), transparent 70%),
    radial-gradient(35% 100% at 90% 0%, color-mix(in oklab, var(--header-accent) 7%, transparent), transparent 70%),
    linear-gradient(to bottom, color-mix(in oklab, var(--header-accent) 6%, transparent), transparent);
}
`

/** Rounded square with three bars and a dot, drawn in tokens. */
function LogoMark() {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--header-accent) text-(--header-accent-foreground) transition-transform group-hover:-rotate-6 motion-reduce:transition-none"
    >
      <svg
        viewBox="0 0 20 20"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
      >
        <path d="M4 5.5h12M4 10h7M4 14.5h10" />
        <circle
          cx="15.5"
          cy="10"
          r="1.6"
          fill="currentColor"
          stroke="none"
          opacity={0.7}
        />
      </svg>
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Minimal header: two-tone wordmark on the left, navigation in the exact
 * middle, theme toggle on the right and a soft accent glow under the bar.
 * Below 768px the links move into a sheet together with a category list.
 *
 * Server component; the theme toggle and the sheet are a small client island.
 */
export function HeaderCentered({
  actions,
  homeHref = "/",
  brand = ["Mind", "Quest"],
  logo,
  links = DEFAULT_LINKS,
  activeHref = links[0]?.href,
  categories = DEFAULT_CATEGORIES,
  fade = true,
  accentColor,
  accentForeground,
  labels: labelsProp,
  className,
  renderLink = defaultRenderLink,
}: HeaderCenteredProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const vars = {
    "--header-accent": accentColor ?? "var(--primary)",
    "--header-accent-foreground":
      accentForeground ?? "var(--primary-foreground)",
  } as React.CSSProperties

  const sheetContent = (
    <>
      <nav aria-label={labels.mobileNavigation} className="flex flex-col gap-1">
        {links.map((link) => {
          const active = link.href === activeHref
          return (
            <React.Fragment key={link.href}>
              {renderLink({
                href: link.href,
                "aria-current": active ? "page" : undefined,
                className: cn(
                  "cursor-pointer rounded-xl px-3 py-3 text-base font-semibold transition-colors",
                  focusRing,
                  active ? activeTint : "hover:bg-muted",
                ),
                children: link.label,
              })}
            </React.Fragment>
          )
        })}
      </nav>
      {categories.length > 0 && (
        <>
          <div className="my-3 h-px bg-border" />
          <p className="px-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {labels.categories}
          </p>
          <nav aria-label={labels.categories} className="flex flex-col gap-1">
            {categories.map((link) => {
              const active = link.href === activeHref
              return (
                <React.Fragment key={link.href}>
                  {renderLink({
                    href: link.href,
                    "aria-current": active ? "page" : undefined,
                    className: cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-(--header-accent)",
                      focusRing,
                      active ? activeTint : "hover:bg-muted",
                    ),
                    children: (
                      <>
                        {link.icon}
                        {link.label}
                      </>
                    ),
                  })}
                </React.Fragment>
              )
            })}
          </nav>
        </>
      )}
    </>
  )

  return (
    <header
      style={vars}
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl supports-backdrop-filter:bg-background/75",
        className,
      )}
    >
      {fade && (
        <>
          <style href="gooseui-header-centered" precedence="default">
            {STYLES}
          </style>
          <div
            aria-hidden="true"
            className="gooseui-header-centered-fade pointer-events-none absolute inset-x-0 top-full h-16"
          />
        </>
      )}
      <div
        className={cn(
          "mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6",
          actions
            ? "lg:grid lg:grid-cols-[minmax(min-content,1fr)_minmax(0,auto)_minmax(min-content,1fr)]"
            : "md:grid md:grid-cols-[1fr_auto_1fr]",
        )}
      >
        {renderLink({
          href: homeHref,
          className: cn(
            "group flex min-w-0 cursor-pointer items-center gap-2.5 justify-self-start rounded-md text-xl font-bold text-foreground",
            focusRing,
          ),
          children: (
            <>
              {logo ?? <LogoMark />}
              <span className="truncate">
                {brand[0]}
                <span className="text-(--header-accent)">{brand[1]}</span>
              </span>
              <span className="sr-only">{labels.home}</span>
            </>
          ),
        })}

        <nav
          aria-label={labels.navigation}
          className={cn(
            "hidden min-w-0 flex-wrap items-center gap-1 py-2",
            actions ? "lg:flex" : "md:flex",
          )}
        >
          {links.map((link) => {
            const active = link.href === activeHref
            return (
              <React.Fragment key={link.href}>
                {renderLink({
                  href: link.href,
                  "aria-current": active ? "page" : undefined,
                  className: cn(
                    "cursor-pointer rounded-lg [corner-shape:squircle] px-3.5 py-2 text-sm font-medium transition-colors",
                    focusRing,
                    active
                      ? activeTint
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  ),
                  children: link.label,
                })}
              </React.Fragment>
            )
          })}
        </nav>

        <div className="justify-self-end">
          {actions ?? (
            <HeaderCenteredControls
              labels={{
                openMenu: labels.openMenu,
                menuTitle: labels.menuTitle,
              }}
              sheetContent={sheetContent}
            />
          )}
        </div>
      </div>
    </header>
  )
}
