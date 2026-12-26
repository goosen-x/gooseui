import {
  ArrowRight,
  ChevronRight,
  Phone,
  Search,
  ShoppingCart,
  UserRound,
} from "lucide-react"
import type * as React from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import {
  HeaderFloatingMenu,
  HeaderFloatingNav,
  HeaderFloatingRoot,
} from "@/registry/gooseui/blocks/headers/header-floating.client"
import { Input } from "@/registry/gooseui/ui/input"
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
  title?: string
  "aria-current"?: "page"
  /** Lets the desktop menu include the link in arrow-key navigation. */
  "data-slot"?: string
}

export interface HeaderFloatingLabels {
  home: string
  navigation: string
  services: string
  cart: string
  search: string
  cta: string
  openMenu: string
  closeMenu: string
}

export interface HeaderFloatingProps {
  /** Wordmark next to the logo. */
  brand?: string
  /** Replaces the default mark. */
  logo?: React.ReactNode
  /** Items of the dropdown panel. An empty array hides the dropdown. */
  services?: HeaderFloatingService[]
  /** Plain links after the dropdown. */
  links?: HeaderFloatingLink[]
  /** Href of the current page: that link gets `aria-current="page"`. */
  activeHref?: string
  labels?: Partial<HeaderFloatingLabels>
  homeHref?: string
  /** A formatted number with a tel: link. */
  phone?: HeaderFloatingLink | null
  signIn?: HeaderFloatingLink | null
  cartHref?: string | null
  /** GET endpoint accepting a q parameter. */
  searchAction?: string | null
  /** Pass null to omit the action. */
  ctaHref?: string | null
  /** Accent of the call-to-action pill and of hover tints. Default: `var(--primary)`. */
  accentColor?: string
  /** Text colour on the accent. Default: `var(--primary-foreground)`. */
  accentForeground?: string
  /** Two capsules, the logo with links and the buttons, instead of one. */
  split?: boolean
  /** Take no room, so that the first section starts under the capsule. */
  overlay?: boolean
  /** More buttons before the call to action: a cart, a contact form, a theme switch. */
  tools?: React.ReactNode
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderFloatingLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderFloatingLabels = {
  home: "Home",
  navigation: "Main",
  services: "Services",
  cart: "Cart",
  search: "Search",
  cta: "Start a project",
  openMenu: "Open menu",
  closeMenu: "Close menu",
}

const DEFAULT_SERVICES: HeaderFloatingService[] = [
  {
    title: "Brand identity",
    href: "#identity",
    description: "Name, logo and rules that hold them together",
  },
  {
    title: "Interfaces",
    href: "#interfaces",
    description: "Screens for the web and phones, tested with real people",
  },
  {
    title: "Care",
    href: "#care",
    description: "Updates and small fixes every month after launch",
  },
]

const DEFAULT_LINKS: HeaderFloatingLink[] = [
  { label: "Work", href: "#work" },
  { label: "Team", href: "#team" },
  { label: "Prices", href: "#prices" },
  { label: "Journal", href: "#journal" },
]

const defaultRenderLink = ({ children, ...props }: HeaderFloatingLinkProps) => (
  <a {...props}>{children}</a>
)

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

// Hover and active tints are mixed from the accent.
const tint =
  "hover:bg-(--header-accent-tint) focus-visible:bg-(--header-accent-tint)"

// No border: the shadow alone lifts the capsule off the page.
const capsule =
  "pointer-events-auto flex min-h-14 items-center rounded-full bg-background/80 px-2 text-foreground shadow-lg shadow-black/10 backdrop-blur-md group-data-compact/floating:min-h-12 motion-safe:transition-[min-height] motion-safe:duration-200 dark:bg-muted/80 dark:shadow-black/40"

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Floating capsule header: a rounded, translucent bar that hangs over the page
 * and stays in view, with a services dropdown, plain links and a
 * call-to-action pill. `split` breaks it into two capsules with the page
 * showing between them.
 *
 * Server component. The dropdown is the NavigationMenu (keyboard, Escape and
 * outside clicks built in) and the mobile panel drops out of the capsule; both
 * live in a small client island and get their links as server-rendered
 * children.
 * The header is sticky. With `overlay` it takes no room, so a photo or a colour
 * of the first section reaches the top edge of the page.
 */
export function HeaderFloating({
  brand = "Arkelmo",
  logo,
  services = DEFAULT_SERVICES,
  links = DEFAULT_LINKS,
  activeHref,
  labels: labelsProp,
  homeHref = "/",
  phone,
  signIn,
  cartHref,
  searchAction,
  ctaHref = "#start",
  accentColor,
  accentForeground,
  split = false,
  overlay = false,
  tools,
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

  const mark = logo ?? <DemoLogo className="ms-1.5 size-7" />

  const expandedActions = phone || signIn || searchAction || cartHref
  const compactSignIn = Boolean(cartHref || (phone && searchAction && ctaHref))
  const home = renderLink({
    href: homeHref,
    className: cn(
      "flex min-w-0 cursor-pointer items-center gap-2.5 rounded-full",
      expandedActions && "lg:min-w-32 lg:max-w-56",
      focusRing,
    ),
    children: (
      <>
        <span className="sr-only">{labels.home}</span>
        {mark}
        <span
          aria-hidden="true"
          className="truncate text-lg font-bold tracking-[-0.015em]"
        >
          {brand}
        </span>
      </>
    ),
  })

  const cta = (wide?: boolean) =>
    ctaHref &&
    renderLink({
      href: ctaHref,
      className: cn(
        "group/cta inline-flex max-w-full h-11 shrink-0 cursor-pointer items-center justify-between gap-3 rounded-full bg-(--header-accent) py-1.5 pr-1.5 pl-5 text-sm font-semibold text-(--header-accent-foreground) transition-[filter] hover:brightness-95",
        focusRing,
        wide && "w-full",
      ),
      children: (
        <>
          <span className="truncate">{labels.cta}</span>
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
          >
            <ArrowRight className="size-4" />
          </span>
        </>
      ),
    })

  const actions = (mobile: boolean) => (
    <>
      {searchAction && (
        <form
          role="search"
          action={searchAction}
          className={cn("relative", mobile ? "w-full" : "w-28 xl:w-36")}
        >
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            name="q"
            aria-label={labels.search}
            placeholder={labels.search}
            className={cn("rounded-full ps-9", mobile ? "h-11" : "text-sm")}
          />
        </form>
      )}
      {signIn &&
        renderLink({
          href: signIn.href,
          title: !mobile && compactSignIn ? signIn.label : undefined,
          className: cn(
            "flex min-h-11 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-medium wrap-anywhere",
            !mobile && (compactSignIn ? "size-11" : "max-w-28"),
            tint,
            focusRing,
          ),
          children:
            !mobile && compactSignIn ? (
              <>
                <UserRound aria-hidden="true" className="size-5 shrink-0" />
                <span className="sr-only">{signIn.label}</span>
              </>
            ) : (
              signIn.label
            ),
        })}
      {phone && (
        <a
          href={phone.href}
          className={cn(
            "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-sm font-medium tabular-nums wrap-anywhere",
            !mobile && "max-w-52",
            tint,
            focusRing,
          )}
        >
          <Phone aria-hidden="true" className="size-4 shrink-0" />
          <span dir="ltr">{phone.label}</span>
        </a>
      )}
    </>
  )

  const desktopNav = (
    <HeaderFloatingNav
      aria-label={labels.navigation}
      className="min-w-0 max-lg:hidden"
    >
      <NavigationMenuList className="justify-center gap-0.5">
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
                  "inline-flex min-h-9 max-w-40 cursor-pointer items-center rounded-full px-3 text-sm font-medium wrap-anywhere transition-colors motion-reduce:transition-none",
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
    "flex w-full cursor-pointer items-center justify-between wrap-anywhere rounded-xl px-3 py-3 text-base font-medium",
    tint,
    focusRing,
  )

  const mobilePanel = (
    <>
      {expandedActions && (
        <div className="mb-2 grid min-w-0 gap-2 border-b pb-2">
          {actions(true)}
        </div>
      )}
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
      {ctaHref && <div className="mt-4">{cta(true)}</div>}
    </>
  )

  const buttons = (
    <div
      className={cn(
        "flex min-w-0 items-center justify-self-end",
        (expandedActions || tools || split) && "shrink-0",
      )}
    >
      <div className="hidden min-w-0 items-center gap-1 lg:flex">
        {actions(false)}
      </div>
      {tools && <div className="flex shrink-0 items-center gap-1">{tools}</div>}
      {ctaHref && (
        <div
          className={cn(
            "hidden min-w-0 lg:block",
            tools && "ms-1",
            expandedActions && "max-w-52",
          )}
        >
          {cta()}
        </div>
      )}
      {cartHref &&
        renderLink({
          href: cartHref,
          title: labels.cart,
          className: cn(
            "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full",
            tint,
            focusRing,
          ),
          children: (
            <>
              <ShoppingCart className="size-5" aria-hidden="true" />
              <span className="sr-only">{labels.cart}</span>
            </>
          ),
        })}
      <HeaderFloatingMenu
        labels={{ open: labels.openMenu, close: labels.closeMenu }}
        // The panel hangs from its capsule, and the right one is narrow
        panelClassName={
          split ? "start-auto end-0 w-[calc(100vw-2rem)]" : undefined
        }
      >
        {mobilePanel}
      </HeaderFloatingMenu>
    </div>
  )

  return (
    <HeaderFloatingRoot
      data-slot="header-floating"
      className={cn(
        "group/floating pointer-events-none sticky top-0 z-50 w-full",
        overlay && "h-0",
        className,
      )}
      style={style}
    >
      <div className="px-4 pt-4 pb-3 group-data-compact/floating:pt-2 motion-safe:transition-[padding] motion-safe:duration-200 lg:px-8">
        {split ? (
          <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-3">
            <div className={cn(capsule, "relative min-w-0 gap-6 pe-4 lg:pe-2")}>
              {home}
              {desktopNav}
            </div>
            <div className={cn(capsule, "relative shrink-0")}>{buttons}</div>
          </div>
        ) : (
          <div
            className={cn(
              capsule,
              "relative mx-auto max-w-[90rem] justify-between gap-4",
              !expandedActions && "lg:grid lg:grid-cols-[1fr_auto_1fr]",
            )}
          >
            {home}
            {desktopNav}
            {buttons}
          </div>
        )}
      </div>
    </HeaderFloatingRoot>
  )
}
