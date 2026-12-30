import type { ComponentProps, ReactElement, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/gooseui/ui/navigation-menu"

type HeaderLink = { href: string; label: string; description?: string }
export type NavigationHeaderItem = { id: string } & (
  | HeaderLink
  | { label: string; links: HeaderLink[] }
)

type LinkProps = ComponentProps<"a"> & { href: string }

export type NavigationHeaderProps = ComponentProps<"header"> & {
  brand?: string
  /** Replaces the default mark */
  logo?: ReactNode
  brandHref?: string
  navLabel?: string
  items?: NavigationHeaderItem[]
  renderLink?: (props: LinkProps) => ReactElement
}

const defaultItems: NavigationHeaderItem[] = [
  {
    id: "product",
    label: "Product",
    links: [
      { href: "/planning", label: "Planning", description: "Tasks and dates" },
      { href: "/reports", label: "Reports", description: "Weekly numbers" },
      { href: "/team", label: "Team", description: "Roles and access" },
      { href: "/pricing", label: "Pricing", description: "Plans for any size" },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    links: [
      { href: "/docs", label: "Documentation", description: "How it works" },
      { href: "/blog", label: "Blog", description: "News and stories" },
    ],
  },
  { id: "contact", href: "/contact", label: "Contact" },
]

function renderAnchor(props: LinkProps) {
  return <a {...props} />
}

export function NavigationHeader({
  brand = "Arkelmo",
  logo = <DemoLogo className="size-6" />,
  brandHref = "/",
  navLabel = "Main navigation",
  items = defaultItems,
  renderLink = renderAnchor,
  className,
  ...props
}: NavigationHeaderProps) {
  return (
    <header
      {...props}
      className={cn("border-b bg-background text-foreground", className)}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        {renderLink({
          href: brandHref,
          className:
            "flex shrink-0 cursor-pointer items-center gap-2 rounded-sm text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          children: (
            <>
              {logo}
              {brand}
            </>
          ),
        })}
        <NavigationMenu
          aria-label={navLabel}
          className="min-w-0 flex-1 basis-64"
        >
          <NavigationMenuList>
            {items.map((item) => (
              <NavigationMenuItem key={item.id} value={item.id}>
                {"links" in item ? (
                  <>
                    <NavigationMenuTrigger>{item.label}</NavigationMenuTrigger>
                    <NavigationMenuContent
                      className={cn(item.links.length > 3 && "w-[32rem]")}
                    >
                      <div
                        className={cn(
                          "grid gap-1",
                          item.links.length > 3 && "sm:grid-cols-2",
                        )}
                      >
                        {item.links.map((link) => (
                          <NavigationMenuLink key={link.href} asChild>
                            {renderLink({
                              href: link.href,
                              children: (
                                <>
                                  <span className="block font-medium">
                                    {link.label}
                                  </span>
                                  {link.description && (
                                    <span className="block text-xs text-muted-foreground">
                                      {link.description}
                                    </span>
                                  )}
                                </>
                              ),
                            })}
                          </NavigationMenuLink>
                        ))}
                      </div>
                    </NavigationMenuContent>
                  </>
                ) : (
                  <NavigationMenuLink asChild>
                    {renderLink({ href: item.href, children: item.label })}
                  </NavigationMenuLink>
                )}
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </header>
  )
}
