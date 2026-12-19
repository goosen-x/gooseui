"use client"

import { useLocale } from "next-intl"
import { DocsLink } from "@/components/docs/docs-link"
import { pick } from "@/i18n/dict"
import { usePathname } from "@/i18n/navigation"
import { mainNav } from "@/lib/config/navigation"
import { cn } from "@/lib/utils"

export function HeaderNav({
  className,
  pagesEnabled,
}: {
  className?: string
  pagesEnabled: boolean
}) {
  const pathname = usePathname()
  const locale = useLocale()

  return (
    <nav
      className={cn(
        "hidden lg:flex items-center space-x-6 text-sm font-medium",
        className,
      )}
    >
      {mainNav(pagesEnabled).map((item) => (
        <DocsLink
          key={item.href}
          href={item.href}
          className={cn(
            "transition-colors hover:text-foreground/80",
            (
              item.href === "/docs"
                ? pathname === item.href
                : pathname?.startsWith(item.href)
            )
              ? "text-foreground"
              : "text-foreground/60",
          )}
        >
          {pick(item.title, locale)}
        </DocsLink>
      ))}
    </nav>
  )
}
