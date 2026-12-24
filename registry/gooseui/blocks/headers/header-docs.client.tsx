"use client"

import { Flame, Github, Globe, Menu, Moon, SearchIcon } from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"
import { cn } from "@/lib/utils"
import { Kbd } from "@/registry/gooseui/ui/kbd"
import {
  SearchPanel,
  SearchPanelCommands,
  type SearchResult,
  useSearchPanel,
} from "@/registry/gooseui/ui/search-panel"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/registry/gooseui/ui/sheet"

export interface HeaderDocsActionsLabels {
  search: string
  searchPlaceholder: string
  searchClear: string
  searchNoResults: string
  popular: string
  commands: string
  commandHint: string
  commandHintSuffix: string
  noCommands: string
  navigate: string
  open: string
  close: string
  themeCommand: string
  themeCommandDescription: string
  languageCommand: string
  languageCommandDescription: string
  githubCommand: string
  githubCommandDescription: string
  openMenu: string
  menuTitle: string
  navigation: string
}

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  )
}

// The palette content unmounts on close: reset the query with it
function ResetQueryOnClose() {
  const { setQuery } = useSearchPanel()
  const setQueryRef = React.useRef(setQuery)
  setQueryRef.current = setQuery
  React.useEffect(() => () => setQueryRef.current(""), [])
  return null
}

function navigate(href: string, onNavigate?: (href: string) => void) {
  if (onNavigate) onNavigate(href)
  else window.location.assign(href)
}

/**
 * Search palette (Cmd/Ctrl+K or "/"), the slots on the right of the bar and
 * the mobile sheet. Lives in one island so the sheet can open the palette.
 */
export function HeaderDocsActions({
  labels,
  searchItems,
  popular,
  nextLanguageHref,
  githubUrl,
  stars,
  languageSwitcher,
  sheetLogo,
  sheetLinks,
  sheetLanguageSwitcher,
  sheetFooter,
  sheetSections,
  onNavigate,
}: {
  labels: HeaderDocsActionsLabels
  searchItems: SearchResult[]
  /** hrefs of the results shown before typing. */
  popular: string[]
  /** Where the "switch language" command leads. */
  nextLanguageHref?: string
  githubUrl?: string
  stars?: React.ReactNode
  languageSwitcher?: React.ReactNode
  sheetLogo: React.ReactNode
  sheetLinks: React.ReactNode
  sheetLanguageSwitcher?: React.ReactNode
  sheetFooter?: React.ReactNode
  sheetSections?: React.ReactNode
  /** Client-side navigation for search results. Defaults to a page load. */
  onNavigate?: (href: string) => void
}) {
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const { resolvedTheme, setTheme } = useTheme()
  const menuId = React.useId()

  // "/" opens the palette as well (Cmd/Ctrl+K is handled by SearchPanel)
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.defaultPrevented ||
        isTypingTarget(event.target)
      )
        return
      event.preventDefault()
      setSearchOpen(true)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const q = query.trim().toLowerCase()
  const results =
    !q || query.startsWith(">")
      ? []
      : searchItems.filter((item) =>
          [item.title, item.description, ...(item.keywords ?? [])].some(
            (value) => value?.toLowerCase().includes(q),
          ),
        )

  const popularGroup = [
    {
      id: "popular",
      label: labels.popular,
      icon: <Flame className="size-3" />,
      items: popular
        .map((href) => searchItems.find((item) => item.href === href))
        .filter((item): item is SearchResult => Boolean(item)),
    },
  ]

  const commands = [
    {
      id: "theme",
      title: labels.themeCommand,
      description: labels.themeCommandDescription,
      icon: <Moon className="size-4" />,
      keywords: ["theme", "dark", "light"],
      action: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
    },
    ...(nextLanguageHref
      ? [
          {
            id: "language",
            title: labels.languageCommand,
            description: labels.languageCommandDescription,
            icon: <Globe className="size-4" />,
            keywords: ["language", "locale"],
            action: () => navigate(nextLanguageHref, onNavigate),
          },
        ]
      : []),
    ...(githubUrl
      ? [
          {
            id: "github",
            title: labels.githubCommand,
            description: labels.githubCommandDescription,
            icon: <Github className="size-4" />,
            keywords: ["github", "repo", "source"],
            action: () => window.open(githubUrl, "_blank", "noopener"),
          },
        ]
      : []),
  ]

  return (
    <>
      <SearchPanel
        variant="command"
        morph
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onQueryChange={setQuery}
        placeholder={labels.searchPlaceholder}
        clearLabel={labels.searchClear}
        trigger={
          <button
            type="button"
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K Control+K /"
            onClick={() => setSearchOpen(true)}
            className="hidden h-9 cursor-pointer items-center gap-2 rounded-md border border-input bg-muted/50 px-3 text-sm text-muted-foreground shadow-xs transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 md:inline-flex md:w-40 lg:w-56"
          >
            <SearchIcon aria-hidden="true" className="size-4 shrink-0" />
            <span data-search-panel-label="" className="whitespace-nowrap">
              {labels.search}
            </span>
            <Kbd className="ml-auto hidden lg:inline-flex">
              <span className="text-xs">⌘</span>K
            </Kbd>
          </button>
        }
      >
        <ResetQueryOnClose />
        <SearchPanelCommands
          commands={commands}
          results={results}
          defaultResults={popularGroup}
          noResultsMessage={labels.searchNoResults}
          labels={{
            hint: labels.commandHint,
            hintSuffix: labels.commandHintSuffix,
            noCommands: labels.noCommands,
            commands: labels.commands,
            navigate: labels.navigate,
            open: labels.open,
            close: labels.close,
          }}
          onSelect={(result) => {
            if (result.href) navigate(result.href, onNavigate)
          }}
        />
      </SearchPanel>

      {stars}
      {languageSwitcher}

      <button
        type="button"
        onClick={() => setMenuOpen(true)}
        aria-label={labels.openMenu}
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:hidden"
      >
        <Menu aria-hidden="true" className="size-5" />
      </button>

      {/* Links come pre-rendered from the server: a click on any of them
          closes the sheet */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          id={menuId}
          side="right"
          className="w-[280px] gap-0 overflow-y-auto"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setMenuOpen(false)
          }}
        >
          <SheetHeader className="pr-12">
            <SheetTitle className="sr-only">{labels.menuTitle}</SheetTitle>
            {sheetLogo}
          </SheetHeader>

          <div className="flex flex-col gap-6 px-4 pb-6">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                setSearchOpen(true)
              }}
              className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md border border-input bg-muted/50 px-3 text-sm text-muted-foreground shadow-xs transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <SearchIcon aria-hidden="true" className="size-4 shrink-0" />
              {labels.search}
            </button>

            <nav aria-label={labels.navigation} className="flex flex-col gap-2">
              {sheetLinks}
            </nav>

            {sheetLanguageSwitcher}

            {sheetSections && (
              <>
                <div className="h-px bg-border" />
                {sheetSections}
              </>
            )}

            {sheetFooter && (
              <div className={cn(!sheetSections && "border-t pt-6")}>
                {sheetFooter}
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
