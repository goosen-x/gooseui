import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { MegaMenu } from "@/registry/gooseui/ui/mega-menu"
import {
  MorphingHeader,
  MorphingLogo,
  MorphingNav,
} from "@/registry/gooseui/ui/morphing-header"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/gooseui/ui/navigation-menu"
import { HeaderActions, type SharedProps } from "./header-actions"

type ClassicId =
  | "header-01"
  | "header-02"
  | "header-03"
  | "header-04"
  | "header-05"
  | "header-11"

// Local compositions for the six older previews. Their installable examples
// keep their original navigation, actions and public APIs.
export function ClassicHeader({
  id,
  logo,
  options,
}: {
  id: ClassicId
  logo?: ReactNode
  options: SharedProps
}) {
  const { brand, homeHref, links, services, labels } = options
  const actions = (
    <HeaderActions
      {...options}
      servicesInNav={id === "header-04" || id === "header-05"}
    />
  )
  const textLinks = links.map(({ href, label }, i) => (
    <a
      key={i + href}
      className="max-w-40 cursor-pointer rounded-sm text-muted-foreground wrap-anywhere hover:text-foreground"
      href={href}
    >
      {label}
    </a>
  ))
  const initial = Array.from(brand.trim())[0]
  if (id === "header-11")
    return (
      <MorphingHeader>
        <div className="flex items-center justify-between gap-4">
          <a
            href={homeHref}
            className="flex min-w-0 cursor-pointer items-center gap-3 rounded-sm"
          >
            <MorphingLogo
              className={cn(
                "shrink-0",
                !logo && "rounded-lg bg-primary text-primary-foreground",
              )}
            >
              {logo ?? initial}
            </MorphingLogo>
            <span className="truncate font-semibold">{brand}</span>
          </a>
          <MorphingNav className="hidden min-w-0 flex-wrap lg:flex">
            {textLinks}
          </MorphingNav>
          {actions}
        </div>
      </MorphingHeader>
    )
  const simple = id === "header-01"
  const navigation = id === "header-04"
  const mega = id === "header-05"
  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 text-foreground backdrop-blur">
      <div
        className={cn(
          "mx-auto flex items-center gap-4 px-4 py-2 sm:gap-6",
          navigation || mega ? "max-w-6xl" : "max-w-screen-2xl lg:px-8",
          simple || mega ? "min-h-14" : "min-h-16",
        )}
      >
        <a
          className="flex min-w-0 cursor-pointer items-center gap-2 rounded-sm"
          href={homeHref}
        >
          {logo ??
            (!navigation && (
              <span
                aria-hidden
                className={cn(
                  "flex shrink-0 items-center justify-center bg-primary font-bold text-primary-foreground",
                  simple || mega
                    ? "size-6 rounded-md text-sm"
                    : "size-8 rounded-lg",
                  id === "header-03" && "rounded-full",
                )}
              >
                {initial}
              </span>
            ))}
          <span
            className={cn(
              "truncate font-bold",
              navigation ? "text-sm" : !simple && !mega && "text-xl",
            )}
          >
            {brand}
          </span>
        </a>
        {navigation ? (
          <NavigationMenu
            className="hidden min-w-0 lg:flex"
            aria-label={labels.nav}
          >
            <NavigationMenuList className="flex-wrap">
              {services && (
                <NavigationMenuItem value="services">
                  <NavigationMenuTrigger>
                    {services.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    {services.links.map((item, i) => (
                      <NavigationMenuLink key={i + item.href} href={item.href}>
                        {item.label}
                      </NavigationMenuLink>
                    ))}
                  </NavigationMenuContent>
                </NavigationMenuItem>
              )}
              {links.map((item, i) => (
                <NavigationMenuItem key={i + item.href} value={"link-" + i}>
                  <NavigationMenuLink href={item.href}>
                    {item.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        ) : (
          <nav
            aria-label={labels.nav}
            className={cn(
              "hidden min-w-0 flex-wrap items-center gap-y-2 text-sm font-medium lg:flex",
              simple
                ? "gap-x-6"
                : mega
                  ? "gap-x-4"
                  : "flex-1 justify-center gap-x-8",
            )}
          >
            {mega && services && (
              <MegaMenu
                categories={[
                  {
                    id: "services",
                    label: services.label,
                    links: services.links,
                  },
                ]}
                labels={{ trigger: services.label }}
                className="static"
                panelClassName="md:absolute! md:top-full! md:inset-x-0! md:flex md:justify-center md:px-4 md:pointer-events-none [&>*]:pointer-events-auto md:[&>.gm-cols]:w-full! md:[&>.gm-cols]:max-w-5xl"
              />
            )}
            {textLinks}
          </nav>
        )}
        {actions}
      </div>
    </header>
  )
}
