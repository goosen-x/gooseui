"use client"

import { ChevronRight } from "lucide-react"
import { useLocale } from "next-intl"
import type * as React from "react"
import { DocsLink } from "@/components/docs/docs-link"
import { ReviewStatusDot } from "@/components/docs/review-status-dot"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import type { Dict } from "@/i18n/dict"
import { pick } from "@/i18n/dict"
import { usePathname } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { BLOCK_CATEGORIES } from "@/lib/config/blocks-categories"
import {
  docsNavigation,
  filterDraftItems,
  groupNavItems,
  type NavItem,
  navTitle,
} from "@/lib/config/docs-navigation"
import { localPages, pagesTitle } from "@/lib/config/local-pages"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/gooseui/ui/collapsible"

const isDev = process.env.NODE_ENV === "development"

type ViewMode = "components" | "blocks" | "pages"

const en = {
  components: "Components",
  blocks: "Blocks",
  allBlocks: "All Blocks",
  allPages: "All pages",
  categories: "Categories",
  draft: "Draft",
  isNew: "New",
  soon: "Soon",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    components: "Компоненты",
    blocks: "Блоки",
    allBlocks: "Все блоки",
    allPages: "Все страницы",
    categories: "Категории",
    draft: "Черновик",
    isNew: "Новое",
    soon: "Скоро",
  },
}

export function DocsSidebar({
  pagesEnabled,
  blockCounts,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  pagesEnabled: boolean
  /** Blocks per category, counted on the server: the list of blocks is large */
  blockCounts: Record<string, number>
}) {
  const pathname = usePathname()
  const locale = useLocale() as Locale
  const t = content[locale]

  // Determine active view based on current path
  const isBlocksPath = pathname.startsWith("/docs/blocks")
  const activeView: ViewMode =
    pagesEnabled && pathname.startsWith("/docs/pages")
      ? "pages"
      : isBlocksPath
        ? "blocks"
        : "components"
  const views: ViewMode[] = ["components", "blocks"]
  if (pagesEnabled) views.push("pages")

  return (
    <Sidebar variant="floating" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <DocsLink href="/">
                <img
                  src="/favicon/favicon.svg"
                  alt="GooseUI"
                  className="size-8 dark:invert"
                />
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">GooseUI</span>
                  <span className="text-xs text-muted-foreground">v1.0.0</span>
                </div>
              </DocsLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <nav className="mt-2 flex items-center rounded-full bg-muted p-1">
          {views.map((view) => (
            <Button
              key={view}
              asChild
              size="sm"
              variant={activeView === view ? "default" : "ghost"}
              className="flex-1 rounded-full px-1.5 text-xs"
            >
              <DocsLink
                href={`/docs/${view}`}
                aria-current={activeView === view ? "page" : undefined}
              >
                {view === "pages" ? pagesTitle[locale] : t[view]}
              </DocsLink>
            </Button>
          ))}
        </nav>
      </SidebarHeader>

      <SidebarContent>
        {activeView === "components" ? (
          <ComponentsNav pathname={pathname} />
        ) : activeView === "blocks" ? (
          <BlocksNav pathname={pathname} counts={blockCounts} />
        ) : (
          <SidebarGroup>
            <SidebarMenu className="gap-1">
              {[{ slug: "", name: t.allPages }, ...localPages].map((page) => {
                const href = page.slug
                  ? `/docs/pages/${page.slug}`
                  : "/docs/pages"
                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton asChild isActive={pathname === href}>
                      <DocsLink
                        href={href}
                        aria-current={pathname === href ? "page" : undefined}
                      >
                        {page.name}
                      </DocsLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  )
}

function ComponentsNav({ pathname }: { pathname: string }) {
  const locale = useLocale()
  // Filter out coming soon items and hide sections without items
  const filteredNavigation = filterDraftItems(docsNavigation)
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !item.isComingSoon),
    }))
    .filter((section) => section.items.length > 0)

  // Check if current path is in a section
  const isSectionActive = (section: (typeof filteredNavigation)[0]) =>
    section.items.some((item) => pathname === item.href)

  const renderItem = (item: NavItem, showIcon: boolean) => {
    const Icon = item.icon
    return (
      <SidebarMenuSubItem key={item.href}>
        <SidebarMenuSubButton asChild isActive={pathname === item.href}>
          <DocsLink href={item.href} className="flex items-center gap-2">
            {showIcon && Icon && (
              <Icon className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="min-w-0 flex-1 truncate">
              {navTitle(item, locale)}
            </span>
            {item.inDevelopment && (
              <span className="shrink-0 rounded-sm bg-warning/15 px-1 py-0.5 text-[10px] font-medium text-warning">
                {locale === "ru" ? "в разработке" : "in dev"}
              </span>
            )}
            {item.isNew && (
              <Badge
                variant="beta"
                size="sm"
                className="-ml-1 shrink-0 px-1 text-[10px] normal-case tracking-normal"
              >
                {content[locale as Locale].isNew}
              </Badge>
            )}
            {isDev && <ReviewStatusDot status={item.reviewStatus} />}
          </DocsLink>
        </SidebarMenuSubButton>
      </SidebarMenuSubItem>
    )
  }

  return (
    <SidebarGroup>
      <SidebarMenu className="gap-2">
        {filteredNavigation.map((section) => {
          const showIcon = section.slug === "getting-started"
          return (
            <Collapsible
              key={section.slug}
              asChild
              defaultOpen={
                isSectionActive(section) || section.slug === "getting-started"
              }
              className="group/collapsible"
            >
              <SidebarMenuItem>
                {section.href ? (
                  <div className="flex h-8 items-center rounded-md hover:bg-sidebar-accent">
                    <DocsLink
                      href={section.href}
                      className="flex h-full min-w-0 flex-1 cursor-pointer items-center px-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {pick(section.title, locale)}
                    </DocsLink>
                    <CollapsibleTrigger
                      className="flex size-8 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-ring"
                      aria-label={`${pick(section.title, locale)} — ${locale === "ru" ? "раскрыть или свернуть" : "expand or collapse"}`}
                    >
                      <ChevronRight className="size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </CollapsibleTrigger>
                  </div>
                ) : (
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton className="font-medium cursor-pointer">
                      <span className="flex-1">
                        {pick(section.title, locale)}
                      </span>
                      <ChevronRight className="h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                )}
                <CollapsibleContent>
                  <SidebarMenuSub className="ml-0 border-l-0 px-1.5">
                    {section.groups
                      ? groupNavItems(section.items, section.groups).map(
                          ({ group, items }) => (
                            <li key={group.id} className="list-none">
                              <div className="px-2 pt-2 pb-1 text-[11px] font-medium text-muted-foreground/70">
                                {pick(group.title, locale)}
                              </div>
                              <ul className="flex flex-col gap-1">
                                {items.map((item) => renderItem(item, false))}
                              </ul>
                            </li>
                          ),
                        )
                      : section.items.map((item) => renderItem(item, showIcon))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}

function BlocksNav({
  pathname,
  counts,
}: {
  pathname: string
  counts: Record<string, number>
}) {
  const locale = useLocale()
  const t = content[locale as Locale]
  const isCategoryActive = BLOCK_CATEGORIES.some(
    (cat) => pathname === `/docs/blocks/${cat.slug}`,
  )

  return (
    <SidebarGroup>
      <SidebarMenu className="gap-2">
        {/* All Blocks link */}
        <SidebarMenuItem>
          <SidebarMenuButton
            className="font-medium"
            asChild
            isActive={pathname === "/docs/blocks"}
          >
            <DocsLink href="/docs/blocks">{t.allBlocks}</DocsLink>
          </SidebarMenuButton>
        </SidebarMenuItem>

        {/* Categories */}
        <Collapsible
          asChild
          defaultOpen={isCategoryActive}
          className="group/collapsible"
        >
          <SidebarMenuItem>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton className="font-medium cursor-pointer">
                <span className="flex-1">{t.categories}</span>
                <ChevronRight className="h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub className="ml-0 border-l-0 px-1.5">
                {BLOCK_CATEGORIES.filter(
                  ({ slug }) => isDev || counts[slug] > 0,
                ).map((category) => {
                  const Icon = category.icon
                  const isActive = pathname === `/docs/blocks/${category.slug}`

                  return (
                    <SidebarMenuSubItem key={category.slug}>
                      <SidebarMenuSubButton asChild isActive={isActive}>
                        <DocsLink
                          href={`/docs/blocks/${category.slug}`}
                          className="flex items-center gap-2"
                        >
                          <Icon className="h-4 w-4" />
                          <span className="flex-1">
                            {pick(category.name, locale)}
                          </span>
                          {category.isComingSoon ? (
                            <Badge
                              variant="secondary"
                              className="text-[10px] px-1.5 py-0"
                            >
                              {t.soon}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              {counts[category.slug]}
                            </span>
                          )}
                        </DocsLink>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  )
                })}
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      </SidebarMenu>
    </SidebarGroup>
  )
}
