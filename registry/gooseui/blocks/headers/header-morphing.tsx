import type * as React from "react"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import { Button } from "@/registry/gooseui/ui/button"
import {
  MorphingHeader,
  MorphingLogo,
  MorphingNav,
} from "@/registry/gooseui/ui/morphing-header"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderMorphingLink {
  label: string
  href: string
}

export interface HeaderMorphingProps {
  /** Brand name next to the logo. */
  brand?: string
  /** Custom logo (svg, img, text). By default the logo of the example company. */
  logo?: React.ReactNode
  /** @deprecated Use `logo`. Logo image URL. */
  logoSrc?: string
  links?: HeaderMorphingLink[]
  ctaLabel?: string
  ctaHref?: string | null
  /** More buttons before the call to action: a cart, a contact form, a theme switch. */
  tools?: React.ReactNode
  /** Scroll distance in px over which the header becomes compact. */
  compactThreshold?: number
  /** Scroll element to follow. By default the nearest scrolling ancestor (or the page). */
  scrollContainer?: React.RefObject<HTMLElement | null>
  /** Use "div" when the header lives inside a scroll container demo. */
  as?: "header" | "div"
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: {
    href: string
    className?: string
    children: React.ReactNode
  }) => React.ReactNode
}

const DEFAULT_LINKS: HeaderMorphingLink[] = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
]

const defaultRenderLink: NonNullable<HeaderMorphingProps["renderLink"]> = ({
  children,
  ...props
}) => <a {...props}>{children}</a>

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Sticky header that shrinks while the page scrolls: padding, logo size, nav
 * spacing and a border with shadow follow the scroll position. Scroll-driven CSS
 * animations in Chromium, a small scroll listener with transitions elsewhere.
 */
export function HeaderMorphing({
  brand = "Arkelmo",
  logo,
  logoSrc,
  links = DEFAULT_LINKS,
  ctaLabel = "Get started",
  ctaHref = "#get-started",
  tools,
  compactThreshold = 80,
  scrollContainer,
  as,
  className,
  renderLink = defaultRenderLink,
}: HeaderMorphingProps) {
  return (
    <MorphingHeader
      as={as}
      compactThreshold={compactThreshold}
      scrollContainer={scrollContainer}
      className={className}
    >
      <div className="flex items-center justify-between gap-4">
        {renderLink({
          href: "/",
          className: "flex cursor-pointer items-center gap-3",
          children: (
            <>
              {logoSrc ? (
                <MorphingLogo src={logoSrc} fullSize={48} compactSize={32} />
              ) : (
                <MorphingLogo fullSize={48} compactSize={32}>
                  {logo ?? <DemoLogo className="size-full p-[12%]" />}
                </MorphingLogo>
              )}
              <span className="font-semibold">{brand}</span>
            </>
          ),
        })}

        <div className="flex items-center gap-4">
          <MorphingNav className="hidden whitespace-nowrap sm:flex">
            {links.map((link) => (
              <span key={link.href + link.label}>
                {renderLink({
                  href: link.href,
                  className:
                    "cursor-pointer text-muted-foreground transition-colors hover:text-foreground",
                  children: link.label,
                })}
              </span>
            ))}
          </MorphingNav>
          {tools}
          {ctaHref && (
            <Button size="sm" asChild className="cursor-pointer">
              <a href={ctaHref}>{ctaLabel}</a>
            </Button>
          )}
        </div>
      </div>
    </MorphingHeader>
  )
}
