"use client"

import { Menu, Search, Star, X } from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/registry/gooseui/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/registry/gooseui/ui/dropdown-menu"
import {
  Kbd,
  KbdArrowDownIcon,
  KbdArrowUpIcon,
  KbdEnterIcon,
} from "@/registry/gooseui/ui/kbd"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@/registry/gooseui/ui/sheet"
import { ThemeToggle } from "@/registry/gooseui/ui/theme-toggle"

/* -------------------------------------------------------------------------- */
/* Announcement bar: dismissible, optionally remembered in localStorage        */
/* -------------------------------------------------------------------------- */

export function HeaderAnnouncementBar({
  storageKey,
  label,
  dismissLabel,
  style,
  children,
}: {
  storageKey?: string
  label: string
  dismissLabel: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  const [dismissed, setDismissed] = React.useState(false)

  // Read the flag after mount: the server always renders the bar
  React.useEffect(() => {
    if (!storageKey) return
    try {
      if (localStorage.getItem(storageKey)) setDismissed(true)
    } catch {
      // Storage blocked (private mode): keep the bar visible
    }
  }, [storageKey])

  if (dismissed) return null

  const dismiss = () => {
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, "1")
      } catch {
        // Storage blocked: the bar stays closed until reload
      }
    }
    setDismissed(true)
  }

  return (
    <section
      aria-label={label}
      style={style}
      className="relative flex items-center bg-linear-to-r from-(--header-accent) to-[color-mix(in_oklab,var(--header-accent)_80%,transparent)] text-(--header-accent-foreground)"
    >
      <div className="min-w-0 flex-1">{children}</div>
      {/* right-1 + p-1.5 + 1rem icon = 2rem, the same as the link's px-8 */}
      <button
        type="button"
        onClick={dismiss}
        aria-label={dismissLabel}
        className="absolute top-1/2 right-1 shrink-0 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 opacity-80 outline-none transition hover:bg-[color-mix(in_oklab,var(--header-accent-foreground)_15%,transparent)] hover:opacity-100 focus-visible:ring-2 focus-visible:ring-(--header-accent-foreground)"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Actions: search dialog (Cmd/Ctrl+K), favorites menu, theme, mobile sheet   */
/* -------------------------------------------------------------------------- */

export interface HeaderAnnouncementSearchEntry {
  label: string
  description?: string
  group?: string
  keywords?: string[]
  /** Pre-rendered result link (rendered on the server with renderLink). */
  link: React.ReactNode
}

export interface HeaderAnnouncementActionsLabels {
  search: string
  searchPlaceholder: string
  searchEmpty: string
  searchNavigate: string
  searchOpen: string
  searchClose: string
  favorites: string
  favoritesMenu: string
  favoritesEmpty: string
  recent: string
  openMenu: string
  closeMenu: string
  menuTitle: string
  navigation: string
}

const iconButton =
  "relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border/50 bg-background/50 text-muted-foreground transition-all duration-300 outline-none hover:border-border hover:bg-muted/80 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"

const sectionTitle =
  "px-2 pt-1 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase"

const noopSubscribe = () => () => {}

function useMounted() {
  return React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}

export function HeaderAnnouncementActions({
  labels,
  searchItems,
  favorites,
  recent,
  sheetLogo,
  sheetLinks,
}: {
  labels: HeaderAnnouncementActionsLabels
  searchItems: HeaderAnnouncementSearchEntry[]
  favorites: React.ReactNode[]
  recent: React.ReactNode[]
  sheetLogo: React.ReactNode
  sheetLinks: React.ReactNode
}) {
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const listRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const mounted = useMounted()
  const searchId = React.useId()
  const menuId = React.useId()
  const { resolvedTheme, setTheme } = useTheme()

  // Cmd+K / Ctrl+K toggles the search dialog from anywhere on the page
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault()
        setQuery("")
        setSearchOpen((open) => !open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const openSearch = (next: boolean) => {
    setSearchOpen(next)
    if (!next) setQuery("")
  }

  const q = query.trim().toLowerCase()
  const results = q
    ? searchItems.filter((item) =>
        [item.label, item.description ?? "", ...(item.keywords ?? [])].some(
          (text) => text.toLowerCase().includes(q),
        ),
      )
    : searchItems

  const resultLinks = () =>
    Array.from(listRef.current?.querySelectorAll<HTMLElement>("a") ?? [])

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      resultLinks()[0]?.focus()
    } else if (event.key === "Enter") {
      const first = resultLinks()[0]
      if (first) {
        event.preventDefault()
        first.click()
      }
    }
  }

  const onListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const links = resultLinks()
    const index = links.indexOf(document.activeElement as HTMLElement)
    if (index === -1) return
    event.preventDefault()
    if (event.key === "ArrowUp" && index === 0) inputRef.current?.focus()
    else
      links[
        event.key === "ArrowDown"
          ? Math.min(index + 1, links.length - 1)
          : index - 1
      ]?.focus()
  }

  let lastGroup: string | undefined

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => openSearch(true)}
          aria-label={labels.search}
          aria-haspopup="dialog"
          aria-expanded={searchOpen}
          aria-controls={searchId}
          aria-keyshortcuts="Meta+K Control+K"
          className={cn(iconButton, "lg:w-auto lg:gap-2 lg:px-4")}
        >
          <Search aria-hidden="true" className="size-5 lg:size-4" />
          <span className="hidden text-sm font-medium lg:inline">
            {labels.search}
          </span>
          <Kbd className="hidden rounded-lg border-border/50 font-mono lg:inline-flex">
            <span className="text-xs">⌘</span>K
          </Kbd>
        </button>

        <span
          aria-hidden="true"
          className="hidden h-8 w-px bg-border/50 lg:block"
        />

        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={labels.favoritesMenu}
            className={iconButton}
          >
            <Star aria-hidden="true" className="size-4" />
            {favorites.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-(--header-accent) px-1 font-mono text-[10px] text-(--header-accent-foreground)">
                {favorites.length}
              </span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-64 max-w-[calc(100vw-1rem)] p-2 lg:w-72"
          >
            {favorites.length === 0 && recent.length === 0 ? (
              <p className="p-2 text-xs text-muted-foreground">
                {labels.favoritesEmpty}
              </p>
            ) : (
              <div className="max-h-96 space-y-3 overflow-y-auto">
                {favorites.length > 0 && (
                  <div>
                    <p className={sectionTitle}>
                      {labels.favorites}
                      <span className="ml-1 font-mono">{favorites.length}</span>
                    </p>
                    <div className="space-y-0.5">{favorites}</div>
                  </div>
                )}
                {recent.length > 0 && (
                  <div>
                    <p className={sectionTitle}>{labels.recent}</p>
                    <div className="space-y-0.5">{recent}</div>
                  </div>
                )}
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <ThemeToggle
          theme={
            mounted && (resolvedTheme === "dark" || resolvedTheme === "light")
              ? resolvedTheme
              : undefined
          }
          onThemeChange={setTheme}
          size={16}
          className={iconButton}
        />

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={labels.openMenu}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          className={cn(iconButton, "lg:hidden")}
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
      </div>

      {/* Mobile navigation. Links come pre-rendered from the server, so a
          click on any of them closes the sheet instead of wrapping each one */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          id={menuId}
          side="right"
          showCloseButton={false}
          className="w-[85vw] max-w-sm gap-0"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setMenuOpen(false)
          }}
        >
          <SheetTitle className="sr-only">{labels.menuTitle}</SheetTitle>
          <div className="flex h-20 shrink-0 items-center justify-between border-b border-border/50 px-4">
            {sheetLogo}
            <SheetClose asChild>
              <button
                type="button"
                aria-label={labels.closeMenu}
                className={iconButton}
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </SheetClose>
          </div>
          <nav
            aria-label={labels.navigation}
            className="flex flex-col gap-1 overflow-y-auto p-3"
          >
            {sheetLinks}
          </nav>
        </SheetContent>
      </Sheet>

      {/* Search dialog */}
      <Dialog open={searchOpen} onOpenChange={openSearch}>
        <DialogContent
          id={searchId}
          showCloseButton={false}
          className="mt-[12vh] mb-auto gap-0 overflow-hidden p-0 sm:max-w-xl"
        >
          <DialogTitle className="sr-only">{labels.search}</DialogTitle>
          <div className="flex items-center gap-3 border-b px-4">
            <Search
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <input
              ref={inputRef}
              type="text"
              enterKeyHint="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.search}
              autoFocus
              className="h-12 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <Kbd>Esc</Kbd>
          </div>

          <div
            ref={listRef}
            onKeyDown={onListKeyDown}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) openSearch(false)
            }}
            className="max-h-80 overflow-y-auto p-2"
          >
            {results.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                {labels.searchEmpty}
              </p>
            ) : (
              results.map((item) => {
                const heading =
                  item.group && item.group !== lastGroup ? item.group : null
                lastGroup = item.group
                return (
                  <React.Fragment key={`${item.group}-${item.label}`}>
                    {heading && (
                      <p className={cn(sectionTitle, "pt-2")}>{heading}</p>
                    )}
                    {item.link}
                  </React.Fragment>
                )
              })
            )}
          </div>

          <div className="hidden items-center gap-4 border-t px-4 py-2.5 text-xs text-muted-foreground sm:flex">
            <span className="flex items-center gap-1.5">
              <Kbd>
                <KbdArrowUpIcon />
              </Kbd>
              <Kbd>
                <KbdArrowDownIcon />
              </Kbd>
              {labels.searchNavigate}
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>
                <KbdEnterIcon />
              </Kbd>
              {labels.searchOpen}
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>Esc</Kbd>
              {labels.searchClose}
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
