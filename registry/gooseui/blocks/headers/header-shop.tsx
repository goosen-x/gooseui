import { Phone, ShoppingCart } from "lucide-react"
import type * as React from "react"
import { cn } from "@/lib/utils"
import { HeaderShopMenu } from "@/registry/gooseui/blocks/headers/header-shop.client"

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
  cartHref?: string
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
    <span className="inline-flex h-10 -skew-x-12 flex-col items-center justify-center rounded-[0.625rem] border-2 border-foreground px-3.5 leading-none">
      <span className="text-[1.25rem] font-black tracking-[0.01em] text-[var(--header-accent)] uppercase">
        {brand}
      </span>
      {tagline && (
        <span className="mt-0.5 text-[0.5625rem] font-semibold tracking-[0.02em] whitespace-nowrap text-foreground">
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
              <nav aria-label={labels.nav} className="flex flex-col">
                {links.map((link) => (
                  <span key={link.href + link.label} className="contents">
                    {renderLink({
                      href: link.href,
                      "aria-current": current(link.href),
                      className: cn(
                        "cursor-pointer border-b border-border px-6 py-5 text-[0.8125rem] font-bold tracking-[0.15em] text-foreground uppercase transition-colors hover:bg-[var(--header-accent)] hover:text-[var(--header-accent-foreground)] aria-[current=page]:text-[var(--header-accent)] aria-[current=page]:hover:text-[var(--header-accent-foreground)] motion-reduce:transition-none",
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
            className="hidden items-center gap-7 lg:flex"
          >
            {links.map((link) => (
              <span key={link.href + link.label} className="contents">
                {renderLink({
                  href: link.href,
                  "aria-current": current(link.href),
                  className: cn(
                    "cursor-pointer rounded-sm text-[0.6875rem] font-bold tracking-[0.15em] whitespace-nowrap text-foreground uppercase transition-colors hover:text-[var(--header-accent)] aria-[current=page]:text-[var(--header-accent)] motion-reduce:transition-none",
                    focusRing,
                  ),
                  children: link.label,
                })}
              </span>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-4">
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
            {renderLink({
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
