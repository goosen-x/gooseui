"use client"

import { useLocale } from "next-intl"
import * as React from "react"
import { DocsLink } from "@/components/docs/docs-link"
import { pick } from "@/i18n/dict"
import { usePathname } from "@/i18n/navigation"
import { getSlugTitle } from "@/lib/config/docs-navigation"
import { localPages, pagesTitle } from "@/lib/config/local-pages"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/gooseui/ui/breadcrumb"

export function DocsHeaderNav() {
  const pathname = usePathname()
  const locale = useLocale()
  const segments = pathname.split("/").filter(Boolean)

  // Filter out locale segment (e.g., "en", "ru")
  const filteredSegments = segments.filter(
    (segment) => !["en", "ru"].includes(segment),
  )

  const trail = filteredSegments.map((segment, index) => {
    const href = "/" + filteredSegments.slice(0, index + 1).join("/")
    const isLast = index === filteredSegments.length - 1
    const example =
      filteredSegments[1] === "pages" && index === 2
        ? localPages.find((page) => page.slug === segment)
        : undefined
    // "header-floating" in the "headers" section reads as "Floating"
    const shown =
      filteredSegments[1] === "blocks" && index === 3
        ? segment.replace(`${filteredSegments[2].replace(/s$/, "")}-`, "")
        : segment
    const name =
      example?.name ??
      pick(segment === "pages" ? pagesTitle : getSlugTitle(shown), locale)

    return { href, name, isLast }
  })
  // The folder of the framework guides has no page of its own yet
  const breadcrumbs = trail.filter(({ href }) => href !== "/docs/frameworks")

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={crumb.href}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {crumb.isLast ? (
                <BreadcrumbPage>{crumb.name}</BreadcrumbPage>
              ) : (
                <DocsLink
                  href={crumb.href}
                  className="cursor-pointer transition-colors hover:text-foreground"
                >
                  {crumb.name}
                </DocsLink>
              )}
            </BreadcrumbItem>
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
