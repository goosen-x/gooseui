import { ArrowRight, Star, Users } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import {
  HeaderAnnouncementActions,
  type HeaderAnnouncementActionsLabels,
  HeaderAnnouncementBar,
} from "@/registry/gooseui/blocks/headers/header-announcement.client"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderAnnouncementLink {
  label: string
  href: string
}

export interface HeaderAnnouncementSearchItem {
  label: string
  href: string
  description?: string
  /** Results with the same group are listed under one heading. */
  group?: string
  /** Extra words the search matches on. */
  keywords?: string[]
}

export interface HeaderAnnouncementMessage {
  /** Bold lead-in, hidden on narrow screens. */
  prefix?: string
  text: string
  href: string
  icon?: React.ReactNode
}

export interface HeaderAnnouncementLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  role?: string
  tabIndex?: number
  "aria-current"?: "page"
}

export interface HeaderAnnouncementLabels
  extends HeaderAnnouncementActionsLabels {
  home: string
  announcement: string
  dismiss: string
}

export interface HeaderAnnouncementProps {
  /** Replace the example controls, including the mobile menu. */
  actions?: React.ReactNode
  homeHref?: string
  /** Brand name next to the logo mark. */
  brand?: string
  /** Replaces the default logo mark. */
  logo?: React.ReactNode
  links?: HeaderAnnouncementLink[]
  /** href of the link shown as the active pill. */
  activeHref?: string
  /** Message in the bar above the header. Pass `null` to hide the bar. */
  announcement?: HeaderAnnouncementMessage | null
  /** When set, a dismissed bar stays hidden on later visits (localStorage). */
  storageKey?: string
  /** Items the search dialog filters. */
  searchItems?: HeaderAnnouncementSearchItem[]
  /** Saved items in the star menu. */
  favorites?: HeaderAnnouncementLink[]
  /** Recently opened items in the star menu. */
  recent?: HeaderAnnouncementLink[]
  /** Accent for the bar, the active pill and the counter. Defaults to --primary. */
  accentColor?: string
  /** Text color on the accent. Defaults to --primary-foreground. */
  accentForeground?: string
  labels?: Partial<HeaderAnnouncementLabels>
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderAnnouncementLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderAnnouncementLabels = {
  home: "Home",
  announcement: "Announcement",
  dismiss: "Dismiss announcement",
  search: "Search",
  searchPlaceholder: "Search guides...",
  searchEmpty: "Nothing found.",
  searchNavigate: "Navigate",
  searchOpen: "Open",
  searchClose: "Close",
  favorites: "Favorites",
  favoritesMenu: "Favorite and recent guides",
  favoritesEmpty:
    "Star a guide on its page to pin it here. Recently opened guides show up on their own.",
  recent: "Recent",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menuTitle: "Menu",
  navigation: "Main navigation",
}

const DEFAULT_LINKS: HeaderAnnouncementLink[] = [
  { label: "Overview", href: "/" },
  { label: "Guides", href: "#guides" },
  { label: "Events", href: "#events" },
  { label: "Support", href: "#support" },
]

const DEFAULT_ANNOUNCEMENT: HeaderAnnouncementMessage = {
  prefix: "New:",
  text: "Shared workspaces are open to every team",
  href: "#guides/shared-workspace",
  icon: <Users />,
}

const DEFAULT_SEARCH_ITEMS: HeaderAnnouncementSearchItem[] = [
  {
    label: "Create a shared workspace",
    href: "#guides/shared-workspace",
    description: "One place for files, tasks and notes",
    group: "Getting started",
  },
  {
    label: "Invite your team",
    href: "#guides/invite",
    description: "Send a link or add people by email",
    group: "Getting started",
    keywords: ["members", "people"],
  },
  {
    label: "Import your data",
    href: "#guides/import",
    description: "Bring tables and files from other apps",
    group: "Getting started",
  },
  {
    label: "Roles and access",
    href: "#guides/roles",
    description: "Who can view, comment and edit",
    group: "Team",
    keywords: ["permissions"],
  },
  {
    label: "Work with guests",
    href: "#guides/guests",
    description: "Share one project without the rest",
    group: "Team",
  },
  {
    label: "Connect a calendar",
    href: "#guides/calendar",
    description: "Deadlines next to your meetings",
    group: "Integrations",
  },
  {
    label: "Get updates in chat",
    href: "#guides/chat",
    description: "Pick the events that send a message",
    group: "Integrations",
    keywords: ["notifications"],
  },
  {
    label: "Change your plan",
    href: "#guides/plan",
    description: "What happens to seats and payments",
    group: "Billing",
  },
  {
    label: "Download invoices",
    href: "#guides/invoices",
    description: "Monthly documents for accounting",
    group: "Billing",
    keywords: ["receipts"],
  },
  {
    label: "Turn on two-step sign-in",
    href: "#guides/two-step",
    description: "A code from your phone at every sign-in",
    group: "Security",
    keywords: ["password"],
  },
]

const DEFAULT_FAVORITES: HeaderAnnouncementLink[] = [
  { label: "Invite your team", href: "#guides/invite" },
  { label: "Roles and access", href: "#guides/roles" },
]

const DEFAULT_RECENT: HeaderAnnouncementLink[] = [
  { label: "Connect a calendar", href: "#guides/calendar" },
  { label: "Download invoices", href: "#guides/invoices" },
]

const defaultRenderLink = ({
  children,
  ...props
}: HeaderAnnouncementLinkProps) => <a {...props}>{children}</a>

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

const pill = (active: boolean) =>
  cn(
    "cursor-pointer rounded-lg [corner-shape:squircle] px-4 py-2 text-sm font-medium transition-colors",
    focusRing,
    active
      ? "bg-(--header-accent) text-(--header-accent-foreground)"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  )

const menuLink =
  "flex min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus:bg-muted"

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Header with a dismissible announcement bar on top. The main row holds pill
 * navigation, a search button that also opens on Cmd/Ctrl+K, a star menu with
 * saved and recent items and a theme toggle. Below 1024px the links move into
 * a sheet and the buttons shrink to icons.
 *
 * Server component: links are rendered here with `renderLink`, the dialog,
 * the menu and the sheet live in a small client island.
 */
export function HeaderAnnouncement({
  actions,
  homeHref = "/",
  brand = "Arkelmo",
  logo,
  links = DEFAULT_LINKS,
  activeHref = links[0]?.href,
  announcement = DEFAULT_ANNOUNCEMENT,
  storageKey,
  searchItems = DEFAULT_SEARCH_ITEMS,
  favorites = DEFAULT_FAVORITES,
  recent = DEFAULT_RECENT,
  accentColor,
  accentForeground,
  labels: labelsProp,
  className,
  renderLink = defaultRenderLink,
}: HeaderAnnouncementProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const vars = {
    "--header-accent": accentColor ?? "var(--primary)",
    "--header-accent-foreground":
      accentForeground ?? "var(--primary-foreground)",
  } as React.CSSProperties

  const logoLink = renderLink({
    href: homeHref,
    className: cn(
      "group flex min-w-0 cursor-pointer items-center gap-2 rounded-md text-xl font-bold text-foreground transition-colors hover:text-foreground/80",
      focusRing,
    ),
    children: (
      <>
        {logo ?? (
          <DemoLogo className="size-7 transition-transform group-hover:scale-110 motion-reduce:transition-none" />
        )}
        <span className="truncate">{brand}</span>
        <span className="sr-only">{labels.home}</span>
      </>
    ),
  })

  const navLinks = links.map((link) => {
    const active = link.href === activeHref
    return (
      <React.Fragment key={link.href}>
        {renderLink({
          href: link.href,
          className: pill(active),
          "aria-current": active ? "page" : undefined,
          children: link.label,
        })}
      </React.Fragment>
    )
  })

  const sheetLinks = links.map((link) => {
    const active = link.href === activeHref
    return (
      <React.Fragment key={link.href}>
        {renderLink({
          href: link.href,
          className: cn(
            "cursor-pointer self-start rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
            focusRing,
            active
              ? "bg-(--header-accent) text-(--header-accent-foreground)"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          ),
          "aria-current": active ? "page" : undefined,
          children: link.label,
        })}
      </React.Fragment>
    )
  })

  const menuItems = (items: HeaderAnnouncementLink[], starred: boolean) =>
    items.map((item) => (
      <React.Fragment key={item.href}>
        {renderLink({
          href: item.href,
          role: "menuitem",
          tabIndex: -1,
          className: menuLink,
          children: (
            <>
              <Star
                aria-hidden="true"
                className={cn(
                  "size-3.5 shrink-0",
                  starred
                    ? "fill-current text-(--header-accent)"
                    : "text-muted-foreground",
                )}
              />
              <span className="truncate">{item.label}</span>
            </>
          ),
        })}
      </React.Fragment>
    ))

  const searchEntries = searchItems.map((item) => ({
    label: item.label,
    description: item.description,
    group: item.group,
    keywords: item.keywords,
    link: renderLink({
      href: item.href,
      className:
        "flex cursor-pointer flex-col gap-0.5 rounded-lg px-3 py-2 text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-accent focus-visible:text-accent-foreground",
      children: (
        <>
          <span className="font-medium text-foreground">{item.label}</span>
          {item.description && (
            <span className="text-xs text-muted-foreground">
              {item.description}
            </span>
          )}
        </>
      ),
    }),
  }))

  return (
    <>
      {announcement && (
        <HeaderAnnouncementBar
          storageKey={storageKey}
          label={labels.announcement}
          dismissLabel={labels.dismiss}
          style={vars}
        >
          {renderLink({
            href: announcement.href,
            className:
              "flex cursor-pointer items-center justify-center gap-2 px-8 py-2.5 text-center text-sm outline-none hover:opacity-90 focus-visible:underline [&_svg]:size-4 [&_svg]:shrink-0",
            children: (
              <>
                {announcement.icon}
                {announcement.prefix && (
                  <span className="hidden font-medium sm:inline">
                    {announcement.prefix}
                  </span>
                )}
                {/* min-w-0 lets the title truncate instead of overflowing */}
                <span className="min-w-0 truncate">{announcement.text}</span>
                <ArrowRight aria-hidden="true" />
              </>
            ),
          })}
        </HeaderAnnouncementBar>
      )}

      <header
        style={vars}
        className={cn(
          "sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur-xl supports-backdrop-filter:bg-background/80",
          className,
        )}
      >
        <div className="flex min-h-20 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {logoLink}

          <nav
            aria-label={labels.navigation}
            className="hidden min-w-0 flex-wrap items-center gap-1 py-2 lg:flex"
          >
            {navLinks}
          </nav>

          {actions ?? (
            <HeaderAnnouncementActions
              labels={labels}
              searchItems={searchEntries}
              favorites={menuItems(favorites, true)}
              recent={menuItems(recent, false)}
              sheetLogo={logoLink}
              sheetLinks={sheetLinks}
            />
          )}
        </div>
      </header>
    </>
  )
}
