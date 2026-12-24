import { Phone, Search, ShoppingCart, UserRound } from "lucide-react"
import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  HeaderShopMenu,
  HeaderShopServices,
} from "@/registry/gooseui/blocks/headers/header-shop.client"
import { Input } from "@/registry/gooseui/ui/input"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderShopLink {
  label: string
  href: string
}

export interface HeaderShopLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  role?: "menuitem"
  tabIndex?: number
  "aria-label"?: string
  "aria-current"?: "page"
}

export interface HeaderShopLabels {
  home: string
  nav: string
  openMenu: string
  closeMenu: string
  menuTitle: string
  menuDescription: string
  search: string
  cart: string
}

export interface HeaderShopProps {
  /** Brand in the logo and in the top row of the mobile menu */
  brand?: string
  /** Small line under the brand in the default logo */
  tagline?: string
  /** Replaces the default logo */
  logo?: React.ReactNode
  homeHref?: string
  links?: HeaderShopLink[]
  /** href of the current page, gets `aria-current="page"` */
  activeHref?: string
  /** Phone in the bar (from 640px) and at the bottom of the mobile menu. `null` hides it */
  phone?: { label: string; href: string } | null
  signIn?: HeaderShopLink | null
  cta?: HeaderShopLink | null
  searchAction?: string | null
  services?: { label: string; links: HeaderShopLink[] } | null
  /** Pass null to hide the cart and its badge. */
  cartHref?: string | null
  /** Number of cart positions. 0 hides the badge */
  cartCount?: number
  labels?: Partial<HeaderShopLabels>
  /** Link hover, the active link, the cart badge and the phone bar. Defaults to --primary */
  accentColor?: string
  /** Text on the accent. Defaults to --primary-foreground */
  accentForeground?: string
  className?: string
  /** Render links with your router's link component */
  renderLink?: (props: HeaderShopLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderShopLabels = {
  home: "Home page",
  nav: "Main",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menuTitle: "Menu",
  menuDescription: "Site sections",
  search: "Search",
  cart: "Cart",
}

const DEFAULT_LINKS: HeaderShopLink[] = [
  { label: "Home", href: "/" },
  { label: "Catalog", href: "#catalog" },
  { label: "Delivery", href: "#delivery" },
  { label: "Calculator", href: "#calculator" },
  { label: "Blog", href: "#blog" },
  { label: "Contacts", href: "#contacts" },
]

const defaultRenderLink = ({ children, ...props }: HeaderShopLinkProps) => (
  <a {...props}>{children}</a>
)

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/** Slanted outlined wordmark, drawn with tokens and the accent */
function ShopLogo({ brand, tagline }: { brand: string; tagline?: string }) {
  return (
    <span className="inline-flex max-w-full h-10 -skew-x-12 flex-col items-center justify-center rounded-[0.625rem] border-2 border-foreground px-3.5 leading-none">
      <span className="max-w-full truncate text-[1.25rem] font-black tracking-[0.01em] text-[var(--header-accent)] uppercase">
        {brand}
      </span>
      {tagline && (
        <span className="mt-0.5 max-w-full truncate text-[0.5625rem] font-semibold tracking-[0.02em] text-foreground">
          {tagline}
        </span>
      )}
    </span>
  )
}

/**
 * Store header: slanted wordmark, uppercase letter-spaced navigation, a phone
 * link and a cart with a position count. The bar sits in a container framed by
 * thin guide lines: horizontal ones run across the whole screen, vertical ones
 * mark the content edges.
 *
 * Server component. Only the mobile menu (burger + left sheet) is a client
 * island; its links are rendered here, so `renderLink` works everywhere.
 */
export function HeaderShop({
  brand = "Metalyard",
  tagline = "Reliable supplier",
  logo,
  homeHref = "/",
  links = DEFAULT_LINKS,
  activeHref = "/",
  phone = { label: "+1 (555) 014-2729", href: "tel:+15550142729" },
  signIn,
  cta,
  searchAction,
  services,
  cartHref = "#cart",
  cartCount = 3,
  labels: labelsProp,
  accentColor,
  accentForeground,
  className,
  renderLink = defaultRenderLink,
}: HeaderShopProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }

  const style = {
    "--header-accent": accentColor ?? "var(--primary)",
    "--header-accent-foreground":
      accentForeground ?? "var(--primary-foreground)",
  } as React.CSSProperties

  const current = (href: string) =>
    href === activeHref ? ("page" as const) : undefined

  const search = (mobile: boolean) =>
    searchAction && (
      <form
        role="search"
        action={searchAction}
        className={cn(
          "relative",
          mobile ? "mx-5 my-4" : "hidden w-28 lg:block xl:w-36",
        )}
      >
        <Search
          className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          type="search"
          name="q"
          aria-label={labels.search}
          placeholder={labels.search}
          className="ps-9"
        />
      </form>
    )
  const action = (mobile: boolean) =>
    cta &&
    renderLink({
      href: cta.href,
      className: cn(
        "cursor-pointer rounded-md bg-[var(--header-accent)] px-4 py-2 text-center text-sm font-semibold text-[var(--header-accent-foreground)] wrap-anywhere hover:brightness-95",
        mobile ? "mx-5 my-3 block" : "hidden max-w-48 lg:block",
        focusRing,
      ),
      children: cta.label,
    })
  const serviceLinks = (mobile: boolean) =>
    services?.links.map((item) => (
      <span key={item.href + item.label} className="contents">
        {renderLink({
          href: item.href,
          ...(mobile ? {} : { role: "menuitem" as const, tabIndex: -1 }),
          className: cn(
            "block cursor-pointer rounded-md px-3 py-2 text-sm hover:bg-accent focus:bg-accent wrap-anywhere",
            focusRing,
          ),
          children: item.label,
        })}
      </span>
    ))

  return (
    <header
      style={style}
      className={cn(
        "sticky top-0 z-40 w-full bg-background pt-2 text-foreground",
        className,
      )}
    >
      {/* Full-width guide lines above and below the bar */}
      <div className="border-y border-border px-2">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 border-x border-border px-4 py-4 sm:gap-6 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <HeaderShopMenu
              labels={{
                open: labels.openMenu,
                close: labels.closeMenu,
                title: labels.menuTitle,
                description: labels.menuDescription,
              }}
              brand={brand}
              footer={
                phone && (
                  <a
                    href={phone.href}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 border-t-2 border-foreground bg-[var(--header-accent)] px-6 py-5 text-[var(--header-accent-foreground)] transition-[filter] hover:brightness-110",
                      focusRing,
                    )}
                  >
                    <Phone
                      aria-hidden="true"
                      className="size-5"
                      strokeWidth={2.5}
                    />
                    <span className="text-[0.9375rem] font-bold tracking-[0.02em]">
                      {phone.label}
                    </span>
                  </a>
                )
              }
            >
              {search(true)}
              {action(true)}
              <nav aria-label={labels.nav} className="flex flex-col">
                {services && (
                  <details className="border-b px-6 py-4">
                    <summary
                      className={cn(
                        "cursor-pointer text-sm font-bold uppercase tracking-wider",
                        focusRing,
                      )}
                    >
                      {services.label}
                    </summary>
                    <div className="pt-2">{serviceLinks(true)}</div>
                  </details>
                )}
                {links.map((link) => (
                  <span key={link.href + link.label} className="contents">
                    {renderLink({
                      href: link.href,
                      "aria-current": current(link.href),
                      className: cn(
                        "cursor-pointer wrap-anywhere border-b border-border px-6 py-5 text-[0.8125rem] font-bold tracking-[0.15em] text-foreground uppercase transition-colors hover:bg-[var(--header-accent)] hover:text-[var(--header-accent-foreground)] aria-[current=page]:text-[var(--header-accent)] aria-[current=page]:hover:text-[var(--header-accent-foreground)] motion-reduce:transition-none",
                        focusRing,
                        "focus-visible:ring-inset",
                      ),
                      children: link.label,
                    })}
                  </span>
                ))}
              </nav>
            </HeaderShopMenu>

            {renderLink({
              href: homeHref,
              "aria-label": `${brand}, ${labels.home}`,
              className: cn(
                "flex min-w-0 cursor-pointer items-center rounded-md px-1 text-foreground",
                focusRing,
              ),
              children: logo ?? <ShopLogo brand={brand} tagline={tagline} />,
            })}
          </div>

          <nav
            aria-label={labels.nav}
            className="hidden min-w-0 flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:flex xl:gap-x-7"
          >
            {services && (
              <HeaderShopServices label={services.label}>
                {serviceLinks(false)}
              </HeaderShopServices>
            )}
            {links.map((link) => (
              <span key={link.href + link.label} className="contents">
                {renderLink({
                  href: link.href,
                  "aria-current": current(link.href),
                  className: cn(
                    "max-w-40 wrap-anywhere cursor-pointer rounded-sm text-[0.6875rem] font-bold tracking-[0.15em] text-foreground uppercase transition-colors hover:text-[var(--header-accent)] aria-[current=page]:text-[var(--header-accent)] motion-reduce:transition-none",
                    focusRing,
                  ),
                  children: link.label,
                })}
              </span>
            ))}
          </nav>

          <div
            className={cn(
              "flex shrink-0 items-center",
              signIn ? "gap-1 sm:gap-2" : "gap-4",
            )}
          >
            {search(false)}
            {phone && (
              <a
                href={phone.href}
                className={cn(
                  "hidden cursor-pointer rounded-sm text-[0.8125rem] font-semibold whitespace-nowrap text-foreground transition-colors hover:text-[var(--header-accent)] sm:block",
                  focusRing,
                )}
              >
                {phone.label}
              </a>
            )}
            {action(false)}
            {signIn &&
              renderLink({
                href: signIn.href,
                "aria-label": signIn.label,
                className: cn(
                  "inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground",
                  focusRing,
                ),
                children: <UserRound aria-hidden="true" className="size-5" />,
              })}
            {cartHref &&
              renderLink({
                href: cartHref,
                "aria-label":
                  cartCount > 0 ? `${labels.cart}: ${cartCount}` : labels.cart,
                className: cn(
                  "relative inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground",
                  focusRing,
                ),
                children: (
                  <>
                    <ShoppingCart aria-hidden="true" className="size-5" />
                    {cartCount > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 right-0 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--header-accent)] px-1 text-[0.625rem] leading-none font-semibold tabular-nums text-[var(--header-accent-foreground)]"
                      >
                        {cartCount > 99 ? "99+" : cartCount}
                      </span>
                    )}
                  </>
                ),
              })}
          </div>
        </div>
      </div>
    </header>
  )
}
