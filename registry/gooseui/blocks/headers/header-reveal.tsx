import type * as React from "react"
import { useId } from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import { HeaderRevealDismiss } from "@/registry/gooseui/blocks/headers/header-reveal.client"
import { BurgerButton } from "@/registry/gooseui/ui/burger-button"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/registry/gooseui/ui/popover"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderRevealLink {
  label: string
  href: string
}

export interface HeaderRevealLabels {
  home: string
  navigation: string
  /** Name of the navigation in the small bar */
  quickNavigation: string
  menu: string
}

export interface HeaderRevealProps {
  /** Name next to the logo. */
  brand?: string
  /** Replaces the default mark. */
  logo?: React.ReactNode
  homeHref?: string
  links?: HeaderRevealLink[]
  /** Href of the current page: that link gets `aria-current="page"`. */
  activeHref?: string
  /** `null` hides the button. */
  cta?: HeaderRevealLink | null
  /** More buttons before the call to action: a cart, a contact form, a theme switch. */
  tools?: React.ReactNode
  /** How far the page has to be scrolled before the small bar may appear. Any CSS length. */
  revealAfter?: string
  labels?: Partial<HeaderRevealLabels>
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: {
    href: string
    className?: string
    children: React.ReactNode
    "aria-current"?: "page"
  }) => React.ReactNode
}

const DEFAULT_LABELS: HeaderRevealLabels = {
  home: "Home",
  navigation: "Main",
  quickNavigation: "Quick navigation",
  menu: "Menu",
}

const DEFAULT_LINKS: HeaderRevealLink[] = [
  { label: "Program", href: "#program" },
  { label: "Teachers", href: "#teachers" },
  { label: "Reviews", href: "#reviews" },
  { label: "Prices", href: "#prices" },
]

const defaultRenderLink: NonNullable<HeaderRevealProps["renderLink"]> = ({
  children,
  ...props
}) => <a {...props}>{children}</a>

/*
 * The direction of the scroll without JavaScript.
 *
 * 1. A scroll-driven animation on the header writes the position of the page
 *    into two numbers, --hr-now and --hr-late.
 * 2. The track inherits them, but its --hr-late has a transition, so it runs
 *    behind. The sign of the difference is the direction: 1 down, -1 up, 0 rest.
 * 3. Style queries move the bar by that sign. At rest the bar has to keep its
 *    place, so the rule for 0 asks for other values and never starts to go
 *    there: its delay is infinite. The values differ from the hidden ones on
 *    purpose, otherwise "down" after a rest would continue the endless wait.
 *
 * The delay of --hr-late is longer than the movement of the bar, so the bar
 * always arrives before the direction turns back to 0.
 */
const STYLES = `
@property --hr-now{syntax:"<number>";inherits:true;initial-value:0}
@property --hr-late{syntax:"<number>";inherits:true;initial-value:0}
@property --hr-past{syntax:"<integer>";inherits:true;initial-value:0}
@property --hr-dir{syntax:"<number>";inherits:true;initial-value:0}
@keyframes gooseui-hr-scroll{from{--hr-now:0;--hr-late:0}to{--hr-now:1;--hr-late:1}}
@keyframes gooseui-hr-past{from,to{--hr-past:1}}
[data-hr-bar]{visibility:hidden}
@supports (animation-timeline:scroll()) and (scale:sign(1)){
[data-slot=header-reveal]{animation:gooseui-hr-scroll linear both,gooseui-hr-past linear forwards;animation-timeline:scroll(root),scroll(root);animation-range:normal,var(--hr-after) 100%}
[data-hr-track]{transition:--hr-late .3s linear;--hr-dir:sign(var(--hr-now) - var(--hr-late))}
[data-hr-bar]{translate:0 calc(-100% - 2rem);transition:translate .25s cubic-bezier(.2,.8,.2,1),visibility .25s}
@container style(--hr-dir:0){[data-hr-bar]{translate:0 calc(-100% - 2.01rem);visibility:collapse;transition-delay:calc(infinity * 1s)}}
@container style(--hr-dir:-1) and style(--hr-past:1){[data-hr-bar]{translate:0 0;visibility:visible}}
[data-hr-bar]:has(:focus-visible,:popover-open){translate:0 0;visibility:visible;transition-delay:0s}
@media (prefers-reduced-motion:reduce){[data-hr-bar]{transition-duration:1ms}}
}
@supports not ((animation-timeline:scroll()) and (scale:sign(1))){
[data-slot=header-reveal]{position:sticky;top:0;background:var(--background)}
}
`

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Header that leaves with the page and comes back as a small floating bar when
 * the visitor scrolls up. Close to the top the bar goes away again, because the
 * header itself is about to be there.
 *
 * Server component. The scroll is handled by CSS alone (see STYLES); a browser
 * without scroll-driven animations gets an ordinary sticky header. The menu on
 * phones is a native popover, a tiny client island closes it after a link.
 */
export function HeaderReveal({
  brand = "Arkelmo",
  logo,
  homeHref = "/",
  links = DEFAULT_LINKS,
  activeHref,
  cta = { label: "Apply", href: "#apply" },
  tools,
  revealAfter = "40rem",
  labels: labelsProp,
  className,
  renderLink = defaultRenderLink,
}: HeaderRevealProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "")

  const list = (menu?: boolean) =>
    links.map((link) => (
      <li key={link.href + link.label}>
        {renderLink({
          href: link.href,
          "aria-current": link.href === activeHref ? "page" : undefined,
          className: cn(
            "cursor-pointer rounded-lg font-medium transition-colors hover:bg-accent hover:text-accent-foreground aria-[current=page]:text-primary",
            menu
              ? "block px-3 py-2.5 text-base"
              : "inline-flex min-h-9 items-center px-3 text-sm whitespace-nowrap",
            focusRing,
          ),
          children: link.label,
        })}
      </li>
    ))

  const row = (small: boolean) => {
    const menuId = `header-reveal-${small ? "bar" : "top"}-${id}`
    return (
      <>
        {renderLink({
          href: homeHref,
          className: cn(
            "flex min-w-0 cursor-pointer items-center gap-2.5 justify-self-start rounded-lg font-bold tracking-tight",
            small ? "text-base" : "text-lg",
            focusRing,
          ),
          children: (
            <>
              {logo ?? <DemoLogo className={small ? "size-6" : "size-8"} />}
              <span className="truncate">{brand}</span>
              <span className="sr-only">{labels.home}</span>
            </>
          ),
        })}
        <nav
          aria-label={small ? labels.quickNavigation : labels.navigation}
          className="hidden lg:block"
        >
          <ul className="flex items-center gap-1">{list()}</ul>
        </nav>
        <div className="flex shrink-0 items-center gap-2 justify-self-end">
          {tools}
          {cta && (
            <Button asChild size={small ? "sm" : "default"}>
              {renderLink({
                href: cta.href,
                className: "cursor-pointer",
                children: cta.label,
              })}
            </Button>
          )}
          {links.length > 0 && (
            <Popover id={menuId}>
              <PopoverAnchor asChild>
                <div className="-me-2 lg:hidden">
                  <BurgerButton
                    popoverTarget={menuId}
                    appearance="ghost"
                    size="md"
                    labels={{ menu: labels.menu }}
                  />
                </div>
              </PopoverAnchor>
              <PopoverContent
                align="end"
                sideOffset={small ? 14 : 18}
                aria-label={labels.menu}
                className="w-64 rounded-xl p-2 lg:hidden"
              >
                <nav aria-label={labels.menu}>
                  <ul className="grid gap-0.5">{list(true)}</ul>
                </nav>
                <HeaderRevealDismiss menuId={menuId} />
              </PopoverContent>
            </Popover>
          )}
        </div>
      </>
    )
  }

  return (
    <header
      data-slot="header-reveal"
      className={cn("relative z-50 w-full text-foreground", className)}
      style={{ "--hr-after": revealAfter } as React.CSSProperties}
    >
      <style href="gooseui-header-reveal" precedence="default">
        {STYLES}
      </style>
      <div className="mx-auto flex min-h-[4.75rem] max-w-6xl items-center justify-between gap-4 px-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-8">
        {row(false)}
      </div>
      <div data-hr-track="">
        <div
          data-hr-bar=""
          className="fixed inset-x-4 top-4 mx-auto flex min-h-14 max-w-3xl items-center justify-between gap-4 rounded-2xl bg-background/95 px-4 shadow-lg shadow-black/10 backdrop-blur-md dark:bg-muted/95 dark:shadow-black/40"
        >
          {row(true)}
        </div>
      </div>
    </header>
  )
}
