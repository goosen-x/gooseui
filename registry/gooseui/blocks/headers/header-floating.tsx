import { ArrowRight, ChevronRight } from "lucide-react"
import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  HeaderFloatingMenu,
  HeaderFloatingNav,
} from "@/registry/gooseui/blocks/headers/header-floating.client"
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/gooseui/ui/navigation-menu"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderFloatingLink {
  label: string
  href: string
}

export interface HeaderFloatingService {
  title: string
  href: string
  /** One or two short lines under the title. */
  description?: string
}

export interface HeaderFloatingLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  "aria-current"?: "page"
  /** Lets the desktop menu include the link in arrow-key navigation. */
  "data-slot"?: string
}

export interface HeaderFloatingLabels {
  home: string
  navigation: string
  services: string
  cta: string
  openMenu: string
  closeMenu: string
}

export interface HeaderFloatingProps {
  /** Wordmark next to the logo. */
  brand?: string
  /** Replaces the default round mark. */
  logo?: React.ReactNode
  /** Items of the dropdown panel. An empty array hides the dropdown. */
  services?: HeaderFloatingService[]
  /** Plain links after the dropdown. */
  links?: HeaderFloatingLink[]
  /** Href of the current page: that link gets `aria-current="page"`. */
  activeHref?: string
  labels?: Partial<HeaderFloatingLabels>
  homeHref?: string
  ctaHref?: string
  /** Accent of the call-to-action pill and of hover tints. Default: `var(--primary)`. */
  accentColor?: string
  /** Text colour on the accent. Default: `var(--primary-foreground)`. */
  accentForeground?: string
  /** Put the capsule on a contrasting band with a rounded page edge under it. */
  band?: boolean
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderFloatingLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderFloatingLabels = {
  home: "Home",
  navigation: "Main",
  services: "Services",
  cta: "Fill in the brief",
  openMenu: "Open menu",
  closeMenu: "Close menu",
}

const DEFAULT_SERVICES: HeaderFloatingService[] = [
  {
    title: "Web development",
    href: "#development",
    description: "Sites of any scale, from landing pages to company portals",
  },
  {
    title: "Product design",
    href: "#design",
    description: "Research, prototypes and interfaces that are easy to build",
  },
  {
    title: "Why us",
    href: "#why-us",
    description: "Clear timelines, clean code and support after launch",
  },
]

const DEFAULT_LINKS: HeaderFloatingLink[] = [
  { label: "About", href: "#about" },
  { label: "Products", href: "#products" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
]

const defaultRenderLink = ({ children, ...props }: HeaderFloatingLinkProps) => (
  <a {...props}>{children}</a>
)

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

// Hover and active tints are mixed from the accent, as on the source site.
const tint =
  "hover:bg-(--header-accent-tint) focus-visible:bg-(--header-accent-tint)"

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Floating capsule header: a rounded, translucent bar inset from the page
 * edges, with a services dropdown, plain links and a call-to-action pill.
 *
 * Server component. The dropdown is the NavigationMenu (keyboard, Escape and
 * outside clicks built in) and the mobile panel drops out of the capsule; both
 * live in a small client island and get their links as server-rendered
 * children.
 * The header is sticky; pass `band={false}` for a transparent strip so the
 * capsule floats over the content.
 */
export function HeaderFloating({
  brand = "Halfmoon",
  logo,
  services = DEFAULT_SERVICES,
  links = DEFAULT_LINKS,
  activeHref,
  labels: labelsProp,
  homeHref = "/",
  ctaHref = "#brief",
  accentColor,
  accentForeground,
  band = true,
  className,
  renderLink = defaultRenderLink,
}: HeaderFloatingProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }

  const style = {
    "--header-accent": accentColor ?? "var(--primary)",
    "--header-accent-foreground":
      accentForeground ?? "var(--primary-foreground)",
    "--header-accent-tint":
      "color-mix(in oklab, var(--header-accent) 24%, transparent)",
  } as React.CSSProperties

  const mark = logo ?? (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border bg-background shadow-xs">
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          d="M12 3.75a8.25 8.25 0 0 0 0 16.5Z"
          fill="var(--header-accent)"
        />
        <circle
          cx="12"
          cy="12"
          r="8.25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </span>
  )

  const home = renderLink({
    href: homeHref,
    className: cn(
      "flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full",
      focusRing,
    ),
    children: (
      <>
        <span className="sr-only">{labels.home}</span>
        {mark}
        <span
          aria-hidden="true"
          className="whitespace-nowrap text-lg font-bold tracking-[-0.015em]"
        >
          {brand}
        </span>
      </>
    ),
  })

  const cta = (wide?: boolean) =>
    renderLink({
      href: ctaHref,
      className: cn(
        "group/cta inline-flex h-11 shrink-0 cursor-pointer items-center justify-between gap-3 rounded-full bg-(--header-accent) py-1.5 pr-1.5 pl-5 text-sm font-semibold text-(--header-accent-foreground) transition-[filter] hover:brightness-95",
        focusRing,
        wide && "w-full",
      ),
      children: (
        <>
          <span className="whitespace-nowrap">{labels.cta}</span>
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
          >
            <ArrowRight className="size-4" />
          </span>
        </>
      ),
    })

  const desktopNav = (
    <HeaderFloatingNav aria-label={labels.navigation} className="max-lg:hidden">
      <NavigationMenuList className="flex-nowrap gap-0.5">
        {services.length > 0 && (
          <NavigationMenuItem value="services">
            <NavigationMenuTrigger
              className={cn(
                "rounded-full px-3 hover:bg-(--header-accent-tint) aria-expanded:bg-(--header-accent-tint)",
                focusRing,
              )}
            >
              {labels.services}
            </NavigationMenuTrigger>
            <NavigationMenuContent className="mt-4 w-[25rem] rounded-2xl p-2 shadow-xl">
              <ul className="space-y-1">
                {services.map((item) => (
                  <li key={item.href + item.title}>
                    {renderLink({
                      href: item.href,
                      className: cn(
                        "group/item block cursor-pointer rounded-xl p-3 transition-colors motion-reduce:transition-none",
                        tint,
                        focusRing,
                      ),
                      children: (
                        <span className="block space-y-1.5 transition-transform duration-300 group-hover/item:translate-x-1 motion-reduce:transition-none">
                          <span className="block text-sm leading-none font-medium">
                            {item.title}
                          </span>
                          {item.description && (
                            <span className="line-clamp-2 block text-sm leading-snug text-muted-foreground">
                              {item.description}
                            </span>
                          )}
                        </span>
                      ),
                    })}
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        )}
        {links.map((link) => {
          const active = link.href === activeHref
          return (
            <li key={link.href + link.label}>
              {renderLink({
                href: link.href,
                "aria-current": active ? "page" : undefined,
                "data-slot": "navigation-menu-link",
                className: cn(
                  "inline-flex h-9 cursor-pointer items-center rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors motion-reduce:transition-none",
                  tint,
                  focusRing,
                  active && "bg-(--header-accent-tint)",
                ),
                children: link.label,
              })}
            </li>
          )
        })}
      </NavigationMenuList>
    </HeaderFloatingNav>
  )

  const mobileItem = cn(
    "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-3 text-base font-medium",
    tint,
    focusRing,
  )

  const mobilePanel = (
    <>
      <nav aria-label={labels.navigation} className="flex flex-col divide-y">
        {services.length > 0 && (
          <details className="group/services pb-2">
            <summary
              className={cn(
                mobileItem,
                "list-none [&::-webkit-details-marker]:hidden",
              )}
            >
              {labels.services}
              <ChevronRight
                aria-hidden="true"
                className="size-4 text-muted-foreground transition-transform duration-200 group-open/services:rotate-90 motion-reduce:transition-none"
              />
            </summary>
            <ul className="mt-2 space-y-1 rounded-xl bg-muted/60 p-2">
              {services.map((item) => (
                <li key={item.href + item.title}>
                  {renderLink({
                    href: item.href,
                    className: cn(
                      "block cursor-pointer rounded-lg p-2.5",
                      tint,
                      focusRing,
                    ),
                    children: (
                      <>
                        <span className="block font-medium">{item.title}</span>
                        {item.description && (
                          <span className="mt-1 block text-sm text-muted-foreground">
                            {item.description}
                          </span>
                        )}
                      </>
                    ),
                  })}
                </li>
              ))}
            </ul>
          </details>
        )}
        {links.map((link) => {
          const active = link.href === activeHref
          return (
            <div key={link.href + link.label} className="py-1.5">
              {renderLink({
                href: link.href,
                "aria-current": active ? "page" : undefined,
                className: cn(
                  mobileItem,
                  active && "bg-(--header-accent-tint)",
                ),
                children: link.label,
              })}
            </div>
          )
        })}
      </nav>
      <div className="mt-4">{cta(true)}</div>
    </>
  )

  return (
    <header
      data-slot="header-floating"
      className={cn(
        "sticky top-0 z-50 w-full",
        band ? "bg-foreground pt-2.5 dark:bg-muted" : "pointer-events-none",
        className,
      )}
      style={style}
    >
      <div
        className={cn(
          "px-4 pt-4 pb-3 lg:px-8 lg:pt-5",
          band &&
            "rounded-t-[1.75rem] bg-linear-to-b from-muted to-background dark:from-background",
        )}
      >
        <div className="pointer-events-auto relative mx-auto flex h-14 max-w-[90rem] items-center justify-between gap-4 rounded-full border bg-background/70 px-2 text-foreground shadow-sm backdrop-blur-md lg:grid lg:grid-cols-[1fr_auto_1fr]">
          {home}
          {desktopNav}
          <div className="flex items-center gap-2 justify-self-end">
            <span className="max-lg:hidden">{cta()}</span>
            <HeaderFloatingMenu
              labels={{ open: labels.openMenu, close: labels.closeMenu }}
            >
              {mobilePanel}
            </HeaderFloatingMenu>
          </div>
        </div>
      </div>
    </header>
  )
}
