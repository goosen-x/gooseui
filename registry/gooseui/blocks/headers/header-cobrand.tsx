import * as React from "react"
import { cn } from "@/lib/utils"
import { HeaderCobrandMenuCloser } from "@/registry/gooseui/blocks/headers/header-cobrand.client"
import { BurgerButton } from "@/registry/gooseui/ui/burger-button"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderCobrandLink {
  label: string
  href: string
}

export interface HeaderCobrandLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  "aria-current"?: "page"
}

export interface HeaderCobrandLabels {
  home: string
  navigation: string
  menu: string
}

export interface HeaderCobrandProps {
  /** Replace the example controls, including the mobile menu. */
  actions?: React.ReactNode
  homeHref?: string
  /** Partner or institution mark, left of the divider. */
  partnerLogo?: React.ReactNode
  /** Product wordmark, right of the divider. */
  productLogo?: React.ReactNode
  /** Section links in the middle. */
  links?: HeaderCobrandLink[]
  /** href of the current page. */
  activeHref?: string
  /** Text links on the right, before the sign-in link. */
  secondaryLinks?: HeaderCobrandLink[]
  /** Sign-in link: last text link on desktop, under the button in the menu. */
  signIn?: HeaderCobrandLink | null
  /** Primary call to action. */
  cta?: HeaderCobrandLink | null
  /** Links shown only in the mobile menu, after the section links. */
  mobileLinks?: HeaderCobrandLink[]
  /** Accent for the logos, the active link and the button. Defaults to --primary. */
  accentColor?: string
  /** Text color on the button. Defaults to --primary-foreground. */
  accentForeground?: string
  labels?: Partial<HeaderCobrandLabels>
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderCobrandLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderCobrandLabels = {
  home: "Home",
  navigation: "Main navigation",
  menu: "Menu",
}

const DEFAULT_LINKS: HeaderCobrandLink[] = [
  { label: "About", href: "/about" },
  { label: "How it works", href: "/how" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
]

const DEFAULT_SECONDARY: HeaderCobrandLink[] = [
  { label: "For specialists", href: "/specialists" },
]

const DEFAULT_MOBILE_LINKS: HeaderCobrandLink[] = [
  { label: "Our therapists", href: "/therapists" },
]

const DEFAULT_SIGN_IN: HeaderCobrandLink = { label: "Sign in", href: "/login" }

const DEFAULT_CTA: HeaderCobrandLink = {
  label: "Find a therapist",
  href: "/start",
}

const defaultRenderLink = ({ children, ...props }: HeaderCobrandLinkProps) => (
  <a {...props}>{children}</a>
)

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

const ctaClass =
  "cursor-pointer rounded-xl bg-(--header-accent) font-medium text-(--header-accent-foreground) transition-colors hover:bg-[color-mix(in_oklab,var(--header-accent)_88%,var(--foreground))]"

const STYLES = `
.gooseui-header-cobrand-menu {
  position: fixed;
  inset: auto 0 auto 0;
  top: 4.0625rem;
  width: 100%;
  max-width: none;
  max-height: calc(100dvh - 4.0625rem);
  margin: 0;
  padding: 0;
  overflow-y: auto;
  opacity: 0;
  translate: 0 -0.5rem;
  transition: opacity .2s, translate .2s, display .2s allow-discrete, overlay .2s allow-discrete;
}
@supports (anchor-name: --a) {
  .gooseui-header-cobrand-menu {
    top: anchor(bottom);
    max-height: calc(100dvh - anchor(bottom));
  }
}
.gooseui-header-cobrand-menu:popover-open { opacity: 1; translate: 0 0; }
@starting-style {
  .gooseui-header-cobrand-menu:popover-open { opacity: 0; translate: 0 -0.5rem; }
}
@media (prefers-reduced-motion: reduce) {
  .gooseui-header-cobrand-menu { transition: none; }
}
`

/** Shield with a column glyph and a three-line name, drawn in the accent. */
function DefaultPartnerLogo() {
  return (
    <span className="flex items-center gap-2 text-(--header-accent)">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 28"
        className="h-7 w-6 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 3h20v11c0 6-4.5 10-10 12C6.5 24 2 20 2 14Z" />
        <path d="M7 8v4a5 5 0 0 0 10 0V8M12 7v14" />
      </svg>
      <span className="text-[9px] leading-[1.15] font-semibold tracking-wide uppercase sm:text-[10px]">
        Lakeside
        <br />
        Institute of
        <br />
        Psychology
      </span>
    </span>
  )
}

function DefaultProductLogo() {
  return (
    <span className="text-[1.4rem] leading-none font-extrabold tracking-tight text-(--header-accent) sm:text-2xl">
      calmly
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Co-branded header: a partner mark and the product wordmark split by a thin
 * divider, section links in the middle, quiet text links and an accent button
 * on the right. Below 1024px a burger opens a full-width menu under the bar
 * with every link, the button and the sign-in link.
 *
 * Server component. The menu is a native popover (Escape and an outside click
 * close it without JavaScript); a tiny island closes it after a link click.
 */
export function HeaderCobrand({
  actions,
  homeHref = "/",
  partnerLogo,
  productLogo,
  links = DEFAULT_LINKS,
  activeHref,
  secondaryLinks = DEFAULT_SECONDARY,
  signIn = DEFAULT_SIGN_IN,
  cta = DEFAULT_CTA,
  mobileLinks = DEFAULT_MOBILE_LINKS,
  accentColor,
  accentForeground,
  labels: labelsProp,
  className,
  renderLink = defaultRenderLink,
}: HeaderCobrandProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const menuId = `header-cobrand-menu-${id}`
  const anchorName = `--header-cobrand-${id}`
  const vars = {
    "--header-accent": accentColor ?? "var(--primary)",
    "--header-accent-foreground":
      accentForeground ?? "var(--primary-foreground)",
    anchorName,
  } as React.CSSProperties

  const quietLink = cn(
    "cursor-pointer rounded-sm text-muted-foreground transition-colors hover:text-(--header-accent)",
    focusRing,
  )

  const menuRow = (
    link: HeaderCobrandLink,
    active: boolean,
    extraClass?: string,
  ) => (
    <React.Fragment key={link.href + link.label}>
      {renderLink({
        href: link.href,
        "aria-current": active ? "page" : undefined,
        className: cn(
          "block cursor-pointer border-b py-3 text-[0.9375rem] transition-colors hover:text-(--header-accent)",
          focusRing,
          active ? "font-medium text-(--header-accent)" : "text-foreground",
          extraClass,
        ),
        children: link.label,
      })}
    </React.Fragment>
  )

  return (
    <header
      style={vars}
      className={cn("relative z-30 border-b bg-background", className)}
    >
      <style href="gooseui-header-cobrand" precedence="default">
        {STYLES}
      </style>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3">
        {renderLink({
          href: homeHref,
          className: cn(
            "flex min-h-10 min-w-0 cursor-pointer items-center gap-3 rounded-md",
            focusRing,
          ),
          children: (
            <>
              {partnerLogo ?? <DefaultPartnerLogo />}
              <span
                aria-hidden="true"
                className="h-8 w-px shrink-0 bg-[color-mix(in_oklab,var(--header-accent)_35%,transparent)]"
              />
              {productLogo ?? <DefaultProductLogo />}
              <span className="sr-only">{labels.home}</span>
            </>
          ),
        })}

        <nav
          aria-label={labels.navigation}
          className="hidden min-w-0 flex-wrap items-center gap-x-6 gap-y-2 text-sm lg:flex"
        >
          {links.map((link) => {
            const active = link.href === activeHref
            return (
              <React.Fragment key={link.href}>
                {renderLink({
                  href: link.href,
                  "aria-current": active ? "page" : undefined,
                  className: cn(
                    quietLink,
                    active && "font-medium text-(--header-accent)",
                  ),
                  children: link.label,
                })}
              </React.Fragment>
            )
          })}
        </nav>

        {actions ?? (
          <div className="flex items-center gap-5 text-sm">
            <div className="hidden items-center gap-5 sm:flex">
              {secondaryLinks.map((link) => (
                <React.Fragment key={link.href}>
                  {renderLink({
                    href: link.href,
                    className: quietLink,
                    children: link.label,
                  })}
                </React.Fragment>
              ))}
              {signIn &&
                renderLink({
                  href: signIn.href,
                  className: quietLink,
                  children: signIn.label,
                })}
              {cta &&
                renderLink({
                  href: cta.href,
                  className: cn(ctaClass, "px-5 py-2.5", focusRing),
                  children: cta.label,
                })}
            </div>

            <BurgerButton
              popoverTarget={menuId}
              appearance="ghost"
              labels={{ menu: labels.menu }}
              className="-mr-2 lg:hidden"
            />
          </div>
        )}
      </div>

      {!actions && (
        <>
          {" "}
          <div
            id={menuId}
            popover="auto"
            className="gooseui-header-cobrand-menu border-b bg-background text-foreground shadow-lg lg:hidden"
            style={{ positionAnchor: anchorName } as React.CSSProperties}
          >
            <div className="mx-auto max-w-6xl px-4 pb-6 sm:pb-3">
              <nav aria-label={labels.navigation} className="flex flex-col">
                {links.map((link) => menuRow(link, link.href === activeHref))}
                {mobileLinks.map((link) =>
                  menuRow(link, link.href === activeHref),
                )}
                {/* Already in the bar from 640px */}
                {secondaryLinks.map((link) =>
                  menuRow(link, link.href === activeHref, "sm:hidden"),
                )}
              </nav>
              {cta &&
                renderLink({
                  href: cta.href,
                  className: cn(
                    ctaClass,
                    "mt-4 flex h-11 w-full items-center justify-center text-[0.9375rem] sm:hidden",
                    focusRing,
                  ),
                  children: cta.label,
                })}
              {signIn &&
                renderLink({
                  href: signIn.href,
                  className: cn(
                    "mx-auto mt-3 flex w-fit cursor-pointer rounded-sm px-2 py-1.5 text-[0.9375rem] text-foreground transition-colors hover:text-(--header-accent) sm:hidden",
                    focusRing,
                  ),
                  children: signIn.label,
                })}
            </div>
          </div>
          <HeaderCobrandMenuCloser menuId={menuId} />
        </>
      )}
    </header>
  )
}
