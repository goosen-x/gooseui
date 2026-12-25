import {
  Aperture,
  ArrowRight,
  Camera,
  ChevronDown,
  Code2,
  Languages,
  Mail,
  PenTool,
  Phone,
  Search,
  ShoppingCart,
  UserRound,
} from "lucide-react"
import type * as React from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import {
  HeaderTwoTierDropdown,
  HeaderTwoTierMenu,
  HeaderTwoTierPromo,
} from "@/registry/gooseui/blocks/headers/header-two-tier.client"
import {
  MegaMenu,
  type MegaMenuCategory,
} from "@/registry/gooseui/ui/mega-menu"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderTwoTierLink {
  label: string
  href: string
  description?: string
}

export interface HeaderTwoTierNavItem {
  label: string
  /** Plain link. Ignored when `items` is set */
  href?: string
  /** Dropdown list */
  items?: HeaderTwoTierLink[]
}

export interface HeaderTwoTierCatalogCategory {
  id: string
  label: string
  /** Link to the whole category at the end of its list */
  href?: string
  icon?: React.ReactNode
  links: HeaderTwoTierLink[]
}

export interface HeaderTwoTierPromoData {
  headline: React.ReactNode
  /** Short badge, e.g. "-15%" */
  badge?: string
  cta?: { label: string; href: string }
}

export interface HeaderTwoTierPartner {
  name: string
  caption?: string
  href?: string
  /** Replaces the default partner mark */
  logo?: React.ReactNode
}

export interface HeaderTwoTierLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  role?: string
  tabIndex?: number
  "aria-label"?: string
  "aria-current"?: "page"
}

export interface HeaderTwoTierLabels {
  home: string
  nav: string
  cart: string
  search: string
  call: string
  signIn: string
  catalog: string
  viewAll: string
  contacts: string
  openMenu: string
  closeMenu: string
  menuTitle: string
  menuDescription: string
  promoRegion: string
  promoClose: string
  days: string
  hours: string
  minutes: string
  seconds: string
}

export interface HeaderTwoTierProps {
  /** Name next to the mark, up to two lines */
  brand?: string
  /** Replaces the default mark */
  logo?: React.ReactNode
  homeHref?: string
  /** Second logo next to yours (from 1280px). None by default */
  partner?: HeaderTwoTierPartner | null
  /** Search form action and field name */
  searchAction?: string | null
  searchName?: string
  /** Email link (from 1280px and in the mobile menu). `null` hides it */
  email?: string | null
  callHref?: string | null
  signInHref?: string | null
  cta?: HeaderTwoTierLink | null
  cartHref?: string | null
  /** Categories of the course catalog panel */
  catalog?: HeaderTwoTierCatalogCategory[]
  nav?: HeaderTwoTierNavItem[]
  /** href of the current page, gets `aria-current="page"` */
  activeHref?: string
  /** Promo bar above the header. `null` hides it */
  promo?: HeaderTwoTierPromoData | null
  /** End of the promo. Omitted: a demo deadline two days after the page loads */
  promoEndsAt?: Date | string | number
  /** Remember a closed promo bar in localStorage under this key */
  promoStorageKey?: string
  labels?: Partial<HeaderTwoTierLabels>
  /** Promo bar, logo mark, "Call us" and accents. Defaults to --primary */
  accentColor?: string
  /** Text on the accent. Defaults to --primary-foreground */
  accentForeground?: string
  className?: string
  /** Render links with your router's link component */
  renderLink?: (props: HeaderTwoTierLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderTwoTierLabels = {
  home: "Home page",
  nav: "Main",
  cart: "Cart",
  search: "Search",
  call: "Call us",
  signIn: "Sign in",
  catalog: "Course catalog",
  viewAll: "All courses",
  contacts: "Contacts",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menuTitle: "Menu",
  menuDescription: "Search, course catalog and site sections",
  promoRegion: "Announcement",
  promoClose: "Close announcement",
  days: "days",
  hours: "hours",
  minutes: "min",
  seconds: "sec",
}

const DEFAULT_CATALOG: HeaderTwoTierCatalogCategory[] = [
  {
    id: "design",
    label: "Design",
    href: "#design",
    icon: <PenTool />,
    links: [
      {
        label: "Interface design",
        href: "#interface-design",
        description: "From a sketch to a working prototype",
      },
      {
        label: "Typography",
        href: "#typography",
        description: "Text that is easy to read",
      },
      {
        label: "Illustration",
        href: "#illustration",
        description: "Shape, light and color",
      },
      {
        label: "Motion",
        href: "#motion",
        description: "Movement that explains",
      },
    ],
  },
  {
    id: "code",
    label: "Programming",
    href: "#programming",
    icon: <Code2 />,
    links: [
      { label: "First steps in code", href: "#first-steps" },
      { label: "Web pages", href: "#web-pages" },
      { label: "Mobile apps", href: "#mobile-apps" },
      { label: "Databases", href: "#databases" },
    ],
  },
  {
    id: "languages",
    label: "Languages",
    href: "#languages",
    icon: <Languages />,
    links: [
      { label: "English", href: "#english" },
      { label: "Spanish", href: "#spanish" },
      { label: "Japanese", href: "#japanese" },
      { label: "Speaking club", href: "#speaking-club" },
    ],
  },
  {
    id: "photo",
    label: "Photography",
    href: "#photo",
    icon: <Camera />,
    links: [
      { label: "Studio light", href: "#studio-light" },
      { label: "Street photography", href: "#street" },
      { label: "Video editing", href: "#editing" },
    ],
  },
]

const DEFAULT_NAV: HeaderTwoTierNavItem[] = [
  { label: "Timetable", href: "#timetable" },
  {
    label: "Teachers",
    items: [
      { label: "Meet the team", href: "#team" },
      { label: "Student work", href: "#student-work" },
      { label: "Teach with us", href: "#teach" },
    ],
  },
  {
    label: "Prices",
    items: [
      { label: "One course", href: "#one-course" },
      { label: "Yearly pass", href: "#yearly-pass" },
      { label: "Gift cards", href: "#gift-cards" },
    ],
  },
  { label: "Help", href: "#help" },
]

const DEFAULT_PROMO: HeaderTwoTierPromoData = {
  headline: "Open day: try a lesson and meet the teachers",
  badge: "Free",
  cta: { label: "Save a seat", href: "#open-day" },
}

const defaultRenderLink = ({ children, ...props }: HeaderTwoTierLinkProps) => (
  <a {...props}>{children}</a>
)

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

const accentButton =
  "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--header-accent)] px-4 text-sm font-medium whitespace-nowrap text-[var(--header-accent-foreground)] transition-[filter] hover:brightness-110 motion-reduce:transition-none"

const searchInput =
  "h-11 w-full rounded-lg border border-input bg-background pr-4 pl-11 text-sm text-foreground shadow-xs transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"

/* -------------------------------------------------------------------------- */
/* Small drawings                                                             */
/* -------------------------------------------------------------------------- */

/** Three lines of different length, the catalog icon */
function CatalogIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      className="size-6 shrink-0"
      style={{ stroke: "var(--header-accent)" }}
    >
      <path d="M3.5 6h17M3.5 12h11M3.5 18h14" />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Two-row header with a catalog: a promo bar with a countdown, a top
 * row with the logo, a partner mark, search and contacts, and a second row
 * with a wide course catalog panel and dropdown navigation. Below 1024px it
 * collapses into the logo, an accent "Sign in" and a burger that opens a sheet
 * with search, the catalog and accordion navigation.
 *
 * Server component. Client islands: the promo countdown, the nav dropdowns
 * (GooseUI DropdownMenu) and the mobile sheet. The catalog is GooseUI MegaMenu
 * (`<details>`, opens on hover and click). All links are rendered here, so
 * `renderLink` works everywhere.
 */
export function HeaderTwoTier({
  brand = "Arkelmo",
  logo,
  homeHref = "/",
  partner = null,
  searchAction = "#search",
  searchName = "q",
  email = "hello@arkelmo.example",
  callHref = "tel:+12025550147",
  signInHref = "#sign-in",
  cta,
  cartHref,
  catalog = DEFAULT_CATALOG,
  nav = DEFAULT_NAV,
  activeHref,
  promo = DEFAULT_PROMO,
  promoEndsAt,
  promoStorageKey,
  labels: labelsProp,
  accentColor,
  accentForeground,
  className,
  renderLink = defaultRenderLink,
}: HeaderTwoTierProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }

  const style = {
    "--header-accent": accentColor ?? "var(--primary)",
    "--header-accent-foreground":
      accentForeground ?? "var(--primary-foreground)",
  } as React.CSSProperties

  const current = (href?: string) =>
    href !== undefined && href === activeHref ? ("page" as const) : undefined

  const endsAt =
    promoEndsAt === undefined ? undefined : new Date(promoEndsAt).getTime()

  const homeLink = (compact?: boolean) =>
    renderLink({
      href: homeHref,
      "aria-label": `${brand}, ${labels.home}`,
      className: cn("flex min-w-0 cursor-pointer rounded-sm", focusRing),
      children: (
        <span className="flex min-w-0 items-center gap-2.5">
          {logo ?? (
            <DemoLogo className={compact ? "size-8" : "size-8 lg:size-9"} />
          )}
          <span className="line-clamp-2 text-lg leading-tight font-semibold tracking-tight text-foreground lg:text-xl lg:leading-tight">
            {brand}
          </span>
        </span>
      ),
    })

  const partnerMark = partner && (
    <span className="flex items-center gap-1.5 text-foreground">
      {partner.logo ?? (
        <Aperture aria-hidden="true" className="size-7" strokeWidth={1.6} />
      )}
      <span className="flex flex-col">
        <span className="text-sm leading-none font-bold tracking-wide">
          {partner.name}
        </span>
        {partner.caption && (
          <span className="mt-0.5 max-w-[6.5rem] text-[0.5rem] leading-[1.15] tracking-wide text-muted-foreground uppercase">
            {partner.caption}
          </span>
        )}
      </span>
    </span>
  )

  const searchForm = (className?: string) =>
    searchAction && (
      <form
        role="search"
        action={searchAction}
        className={cn("relative", className)}
      >
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[var(--header-accent)]"
        />
        <input
          type="search"
          name={searchName}
          placeholder={labels.search}
          aria-label={labels.search}
          autoComplete="off"
          className={searchInput}
        />
      </form>
    )

  const megaCategories: MegaMenuCategory[] = catalog.map((category) => ({
    id: category.id,
    label: category.label,
    icon: category.icon,
    links: category.links,
    footer:
      category.href &&
      renderLink({
        href: category.href,
        className: cn(
          "inline-flex cursor-pointer items-center gap-1 rounded-sm text-sm font-medium text-foreground transition-colors hover:text-[var(--header-accent)]",
          focusRing,
        ),
        children: (
          <>
            {labels.viewAll}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </>
        ),
      }),
  }))

  /* ------------------------------ Mobile sheet ----------------------------- */

  const sheetRow =
    "flex w-full wrap-anywhere cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[0.9375rem] text-foreground transition-colors hover:bg-accent"
  const sheetSummary = cn(
    sheetRow,
    "list-none [&::-webkit-details-marker]:hidden",
    focusRing,
  )
  const sheetSubLink = cn(
    "block cursor-pointer rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground",
    focusRing,
  )
  const chevron = (
    <ChevronDown
      aria-hidden="true"
      className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 group-open:text-[var(--header-accent)] motion-reduce:transition-none"
    />
  )

  const actionLink = (mobile: boolean) =>
    cta &&
    renderLink({
      href: cta.href,
      className: cn(
        accentButton,
        "h-auto min-h-10 whitespace-normal wrap-anywhere text-center py-1",
        mobile ? "w-full" : "hidden max-w-52 lg:inline-flex",
        focusRing,
      ),
      children: cta.label,
    })

  const sheetBody = (
    <div className="flex flex-col gap-5 p-4">
      {searchForm()}
      {actionLink(true)}

      {catalog.length > 0 && (
        <section aria-label={labels.catalog} className="flex flex-col">
          <p className="flex items-center gap-2 px-3 pb-1 text-sm font-semibold text-foreground">
            <CatalogIcon />
            {labels.catalog}
          </p>
          <ul>
            {catalog.map((category) => (
              <li key={category.id}>
                <details name="header-two-tier-catalog" className="group">
                  <summary className={sheetSummary}>
                    {category.icon && (
                      <span
                        aria-hidden="true"
                        className="text-muted-foreground [&_svg]:size-4"
                      >
                        {category.icon}
                      </span>
                    )}
                    {category.label}
                    {chevron}
                  </summary>
                  <ul className="pb-2 pl-7">
                    {category.links.map((link) => (
                      <li key={link.href + link.label}>
                        {renderLink({
                          href: link.href,
                          "aria-current": current(link.href),
                          className: sheetSubLink,
                          children: link.label,
                        })}
                      </li>
                    ))}
                    {category.href && (
                      <li>
                        {renderLink({
                          href: category.href,
                          className: cn(
                            sheetSubLink,
                            "inline-flex items-center gap-1 font-medium text-foreground",
                          ),
                          children: (
                            <>
                              {labels.viewAll}
                              <ArrowRight
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            </>
                          ),
                        })}
                      </li>
                    )}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label={labels.nav} className="flex flex-col border-t pt-3">
        {nav.map((item) =>
          item.items?.length ? (
            <details
              key={item.label}
              name="header-two-tier-nav"
              className="group"
            >
              <summary className={sheetSummary}>
                {item.label}
                {chevron}
              </summary>
              <ul className="pb-2 pl-3">
                {item.items.map((link) => (
                  <li key={link.href + link.label}>
                    {renderLink({
                      href: link.href,
                      "aria-current": current(link.href),
                      className: sheetSubLink,
                      children: link.label,
                    })}
                  </li>
                ))}
              </ul>
            </details>
          ) : (
            <span key={item.label} className="contents">
              {renderLink({
                href: item.href ?? "#",
                "aria-current": current(item.href),
                className: cn(
                  sheetRow,
                  "aria-[current=page]:font-semibold",
                  focusRing,
                ),
                children: item.label,
              })}
            </span>
          ),
        )}
      </nav>

      {(email || callHref) && (
        <section
          aria-label={labels.contacts}
          className="flex flex-col gap-3 border-t pt-4"
        >
          {email && (
            <a
              href={`mailto:${email}`}
              className={cn(
                "inline-flex min-w-0 cursor-pointer items-center gap-2 rounded-sm px-3 text-sm text-muted-foreground transition-colors hover:text-foreground",
                focusRing,
              )}
            >
              <Mail aria-hidden="true" className="size-4" />
              {email}
            </a>
          )}
          {callHref && (
            <a
              href={callHref}
              className={cn(accentButton, "w-full", focusRing)}
            >
              <Phone aria-hidden="true" className="size-4" />
              {labels.call}
            </a>
          )}
        </section>
      )}
    </div>
  )

  /* -------------------------------- Render -------------------------------- */

  return (
    <header
      style={style}
      className={cn(
        "relative z-40 w-full bg-background text-foreground",
        className,
      )}
    >
      {promo && (
        <HeaderTwoTierPromo
          endsAt={endsAt}
          storageKey={promoStorageKey}
          labels={{
            region: labels.promoRegion,
            close: labels.promoClose,
            days: labels.days,
            hours: labels.hours,
            minutes: labels.minutes,
            seconds: labels.seconds,
          }}
          headline={promo.headline}
          badge={
            promo.badge && (
              <span className="inline-flex h-10 items-center rounded-full bg-[var(--header-accent-foreground)] px-4 text-xl font-semibold text-[var(--header-accent)]">
                {promo.badge}
              </span>
            )
          }
          cta={
            promo.cta &&
            renderLink({
              href: promo.cta.href,
              className: cn(
                "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg bg-background px-3 text-xs font-medium whitespace-nowrap text-foreground transition-colors hover:bg-background/90 sm:h-10 sm:px-5 sm:text-sm lg:h-11 lg:rounded-xl lg:px-6",
                focusRing,
              ),
              children: promo.cta.label,
            })
          }
        />
      )}

      <div className="mx-auto max-w-[90rem] px-4 lg:px-8">
        {/* Row 1: logo, partner, search, contacts */}
        <div className="flex min-h-[4.5rem] items-center gap-3 py-3 lg:gap-8 lg:py-6">
          <div className="flex min-w-0 items-center gap-8">
            {homeLink()}
            {partnerMark && (
              <span className="hidden xl:block">
                {partner?.href
                  ? renderLink({
                      href: partner.href,
                      "aria-label": partner.name,
                      className: cn(
                        "block cursor-pointer rounded-sm",
                        focusRing,
                      ),
                      children: partnerMark,
                    })
                  : partnerMark}
              </span>
            )}
          </div>

          {searchForm("mx-auto hidden max-w-[27rem] flex-1 lg:block")}

          <div
            className={cn(
              "ml-auto flex shrink-0 items-center gap-2 lg:gap-6",
              searchAction && "lg:ml-0",
            )}
          >
            {email && (
              <a
                href={`mailto:${email}`}
                className={cn(
                  "hidden cursor-pointer rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground xl:inline",
                  focusRing,
                )}
              >
                {email}
              </a>
            )}
            {callHref && (
              <a
                href={callHref}
                className={cn(
                  accentButton,
                  "hidden h-9 rounded-lg lg:inline-flex",
                  focusRing,
                )}
              >
                {labels.call}
              </a>
            )}
            {actionLink(false)}
            {cartHref &&
              renderLink({
                href: cartHref,
                "aria-label": labels.cart,
                className: cn(
                  "inline-flex size-10 cursor-pointer items-center justify-center rounded-lg hover:bg-accent",
                  focusRing,
                ),
                children: (
                  <ShoppingCart aria-hidden="true" className="size-5" />
                ),
              })}
            {signInHref &&
              renderLink({
                href: signInHref,
                className: cn(
                  accentButton,
                  "h-auto min-h-10 py-1 lg:min-h-9 lg:rounded-lg lg:border lg:border-border lg:bg-background lg:text-foreground lg:shadow-xs lg:hover:bg-accent lg:hover:brightness-100 lg:dark:bg-input/30",
                  cartHref && "max-lg:size-10 max-lg:px-0",
                  focusRing,
                ),
                children: (
                  <>
                    {cartHref && (
                      <UserRound
                        aria-hidden="true"
                        className="size-5 lg:hidden"
                      />
                    )}
                    <span
                      className={cn(
                        cartHref && "max-lg:sr-only",
                        "max-w-[30vw] wrap-anywhere whitespace-normal text-center leading-tight lg:max-w-[14rem]",
                      )}
                    >
                      {labels.signIn}
                    </span>
                  </>
                ),
              })}
            <HeaderTwoTierMenu
              labels={{
                open: labels.openMenu,
                close: labels.closeMenu,
                title: labels.menuTitle,
                description: labels.menuDescription,
              }}
              top={homeLink(true)}
            >
              {sheetBody}
            </HeaderTwoTierMenu>
          </div>
        </div>

        {/* Row 2: catalog and navigation. The catalog panel spans the row */}
        <div className="relative hidden min-h-14 grid-cols-[1fr_auto_1fr] items-center lg:grid">
          {catalog.length > 0 ? (
            <MegaMenu
              categories={megaCategories}
              layout="columns"
              trigger={
                <>
                  <CatalogIcon />
                  {labels.catalog}
                </>
              }
              className="static justify-self-start [&_.gm-chev-main]:hidden [&>details>summary]:-ml-3 [&>details>summary]:h-10 [&>details>summary]:gap-2.5 [&>details>summary]:rounded-lg [&>details>summary]:font-normal"
              panelClassName="lg:absolute! lg:top-full! lg:right-0! lg:left-0! lg:pt-1! lg:[&>.gm-cols]:w-full! lg:[&>.gm-cols]:rounded-2xl lg:[&_.gm-sub>ul]:max-w-3xl"
              renderLink={(_link, props) =>
                renderLink({
                  href: props.href,
                  "aria-current": current(props.href),
                  className: cn(props.className, "lg:py-2.5"),
                  children: props.children,
                })
              }
            />
          ) : (
            <span />
          )}

          <nav
            aria-label={labels.nav}
            className="flex flex-wrap items-center justify-center gap-1"
          >
            {nav.map((item) =>
              item.items?.length ? (
                <HeaderTwoTierDropdown
                  key={item.label}
                  label={item.label}
                  active={item.items.some((link) => link.href === activeHref)}
                >
                  {item.items.map((link) => (
                    <span key={link.href + link.label} className="contents">
                      {renderLink({
                        href: link.href,
                        role: "menuitem",
                        tabIndex: -1,
                        "aria-current": current(link.href),
                        className:
                          "block cursor-pointer rounded-lg px-3 py-2 text-sm whitespace-nowrap text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus:bg-accent focus:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground",
                        children: link.label,
                      })}
                    </span>
                  ))}
                </HeaderTwoTierDropdown>
              ) : (
                <span key={item.label} className="contents">
                  {renderLink({
                    href: item.href ?? "#",
                    "aria-current": current(item.href),
                    className: cn(
                      "inline-flex min-h-10 max-w-48 wrap-anywhere cursor-pointer items-center rounded-lg px-3 text-sm text-foreground transition-colors hover:bg-accent aria-[current=page]:font-semibold",
                      focusRing,
                    ),
                    children: item.label,
                  })}
                </span>
              ),
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
