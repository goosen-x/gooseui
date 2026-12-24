import type { HeaderState } from "@/lib/blocks/compatibility"
import { headerProps } from "@/lib/blocks/header-props"
import { HeaderAnnouncement } from "@/registry/gooseui/blocks/headers/header-announcement"
import { HeaderCentered } from "@/registry/gooseui/blocks/headers/header-centered"
import { HeaderCobrand } from "@/registry/gooseui/blocks/headers/header-cobrand"
import { HeaderDocs } from "@/registry/gooseui/blocks/headers/header-docs"
import { HeaderFloating } from "@/registry/gooseui/blocks/headers/header-floating"
import { HeaderGame } from "@/registry/gooseui/blocks/headers/header-game"
import { HeaderNewsroom } from "@/registry/gooseui/blocks/headers/header-newsroom"
import { HeaderPortfolio } from "@/registry/gooseui/blocks/headers/header-portfolio"
import { HeaderShop } from "@/registry/gooseui/blocks/headers/header-shop"
import { HeaderTwoTier } from "@/registry/gooseui/blocks/headers/header-two-tier"
import { ClassicHeader } from "./classic-header"
import { HeaderActions } from "./header-actions"

export function HeaderRenderer({
  variant,
  content,
  locale,
  homeHref,
  overlay = false,
}: Pick<HeaderState, "variant" | "content"> & {
  locale: "ru" | "en"
  homeHref?: string
  /** Lets a floating header lie on top of the picture below it */
  overlay?: boolean
}) {
  const block = headerProps(variant, content, locale)
  const image = content.brand.logo
  const logo = image && (
    <img
      src={image.src}
      alt={image.alt}
      className="max-h-10 max-w-24 object-contain"
    />
  )
  switch (block.id) {
    case "header-14":
      return (
        <HeaderFloating
          {...block.props}
          band={!overlay}
          homeHref={homeHref ?? block.props.homeHref}
          logo={logo}
        />
      )
    case "header-19":
      return (
        <HeaderShop
          {...block.props}
          homeHref={homeHref ?? block.props.homeHref}
          logo={logo}
        />
      )
    case "header-20":
      return (
        <HeaderTwoTier
          {...block.props}
          homeHref={homeHref ?? block.props.homeHref}
          logo={logo}
        />
      )
  }
  const { brand, labels, links } = block.props
  const actions = <HeaderActions {...block.props} />
  const base = {
    homeHref: homeHref ?? block.props.homeHref,
    labels: { ...labels, navigation: labels.nav },
    actions,
    logo,
    links,
    brand,
  }
  const [first, ...rest] = brand.split(" ")
  const pair: [string, string] = [first, rest.join(" ")]
  switch (block.id) {
    case "header-01":
    case "header-02":
    case "header-03":
    case "header-04":
    case "header-05":
    case "header-11":
      return (
        <ClassicHeader
          id={block.id}
          logo={logo}
          options={{ ...block.props, homeHref: base.homeHref }}
        />
      )
    case "header-12":
      return <HeaderAnnouncement {...base} announcement={null} />
    case "header-13":
      return <HeaderDocs {...base} github={null} />
    case "header-15":
      return <HeaderPortfolio {...base} />
    case "header-16":
      return (
        <HeaderCentered
          {...base}
          brand={[first, rest.length ? " " + pair[1] : ""]}
        />
      )
    case "header-18":
      return (
        <HeaderGame
          {...base}
          back={null}
          actions={
            <>
              <nav
                aria-label={labels.nav}
                className="hidden min-w-0 flex-wrap gap-3 text-sm font-bold lg:flex"
              >
                {links.map((item, i) => (
                  <a
                    key={i + item.href}
                    href={item.href}
                    className="max-w-40 cursor-pointer rounded-full border-2 border-b-4 px-3 py-1.5 wrap-anywhere hover:bg-muted"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              {actions}
            </>
          }
        />
      )
    case "header-21":
      return <HeaderNewsroom {...base} brand={pair} featuredLinks={links} />
    case "header-22":
      return (
        <HeaderCobrand
          {...base}
          partnerLogo={
            logo ?? (
              <span aria-hidden className="text-xl font-black text-primary">
                {first[0]}
              </span>
            )
          }
          productLogo={
            <span className="truncate text-lg font-bold">{brand}</span>
          }
        />
      )
  }
}
