"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export interface SearchItem {
  id: string
  title: string
  description?: string
  /** Icon on the left side of the row. */
  icon?: React.ReactNode
  /** Extra words that match in the local filter. */
  keywords?: string[]
  /** Small label on the right, e.g. a category ("Docs"). */
  badge?: string
  /** Keyboard hint on the right, e.g. "⌘N". */
  hint?: string
  /**
   * Turns the row into a saved query (recent search): choosing it puts this
   * text into the input instead of calling `onSelect`.
   */
  query?: string
}

export interface SearchGroup {
  id: string
  label: string
  items: SearchItem[]
}

export interface SearchScope {
  id: string
  label: string
}

export interface SearchPanelProps
  extends Omit<React.ComponentProps<"div">, "onSelect" | "defaultValue"> {
  /** Groups shown while the query is empty, and the source for the local filter. */
  groups?: SearchGroup[]
  /**
   * Custom search, sync or async. Receives the query and the active scope.
   * Without it `groups` are filtered locally (case and accent insensitive).
   */
  onSearch?: (
    query: string,
    scope: string,
  ) => SearchGroup[] | Promise<SearchGroup[]>
  /** Called when a result is chosen with Enter or a click. */
  onSelect?: (item: SearchItem) => void
  /** Controlled query. */
  value?: string
  /** Initial query when uncontrolled. */
  defaultValue?: string
  /** Called on every query change. */
  onQueryChange?: (query: string) => void
  /**
   * Filter chips above the results. The first one is active by default.
   * The local filter keeps the group whose `id` equals the scope id
   * (a scope with id `"all"` keeps every group).
   */
  scopes?: SearchScope[]
  /** Controlled active scope. */
  scope?: string
  onScopeChange?: (scope: string) => void
  placeholder?: string
  /** Delay in ms before `onSearch` is called. */
  debounce?: number
  /** ⌘K / Ctrl+K focuses the input. */
  hotkey?: boolean
  /** Cap for the results list height, in px. */
  maxListHeight?: number
  emptyMessage?: string
  loadingMessage?: string
  clearLabel?: string
  /** Footer texts; pass `footer={false}` to hide the footer. */
  labels?: { navigate?: string; select?: string; clear?: string; results?: string }
  footer?: boolean
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const fold = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/** Wraps the parts of `text` that match `query` in <mark>, ignoring case and accents. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = fold(query.trim())
  if (!q) return <>{text}</>
  // Fold char by char to keep a map back to the original string
  const chars = Array.from(text)
  let folded = ""
  const starts: number[] = []
  chars.forEach((char, i) => {
    const f = fold(char)
    for (let k = 0; k < f.length; k++) starts.push(i)
    folded += f
  })
  const parts: React.ReactNode[] = []
  let at = folded.indexOf(q)
  let charFrom = 0
  while (at !== -1) {
    const startChar = starts[at]
    const endChar = starts[at + q.length - 1] + 1
    if (startChar > charFrom) parts.push(chars.slice(charFrom, startChar).join(""))
    parts.push(
      <mark
        key={at}
        className="rounded-sm bg-primary/15 px-px font-semibold text-foreground"
      >
        {chars.slice(startChar, endChar).join("")}
      </mark>,
    )
    charFrom = endChar
    at = folded.indexOf(q, at + q.length)
  }
  if (charFrom < chars.length) parts.push(chars.slice(charFrom).join(""))
  return <>{parts}</>
}

function filterGroups(
  groups: SearchGroup[],
  query: string,
  scope: string,
): SearchGroup[] {
  const q = fold(query.trim())
  return groups
    .filter((group) => scope === "all" || !scope || group.id === scope)
    .map((group) => ({
      ...group,
      items: q
        ? group.items.filter(
            (item) =>
              item.query === undefined &&
              fold(
                [item.title, item.description, ...(item.keywords ?? [])].join(" "),
              ).includes(q),
          )
        : group.items,
    }))
    .filter((group) => group.items.length > 0)
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-muted px-1 font-sans text-[11px] font-medium text-muted-foreground">
      {children}
    </kbd>
  )
}

const svg = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
}

const SearchIcon = ({ className }: { className?: string }) => (
  <svg {...svg} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)
const XIcon = ({ className }: { className?: string }) => (
  <svg {...svg} className={className}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)
const ClockIcon = ({ className }: { className?: string }) => (
  <svg {...svg} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)
const EmptyIcon = ({ className }: { className?: string }) => (
  <svg {...svg} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5M8.5 8.5l5 5M13.5 8.5l-5 5" />
  </svg>
)

// Rows fade in through @starting-style when they mount; stable keys mean rows
// that stay between two queries are not animated again. Pure CSS.
const css = `
.search-panel-row{transition:opacity 180ms ease-out calc(var(--i,0)*25ms),translate 180ms ease-out calc(var(--i,0)*25ms),background-color 120ms ease}
@starting-style{.search-panel-row{opacity:0;translate:0 -4px}}
@keyframes search-panel-spin{to{rotate:360deg}}
.search-panel-spinner{animation:search-panel-spin .8s linear infinite}
@media (prefers-reduced-motion:reduce){.search-panel-row{transition:none}.search-panel-spinner{animation-duration:2.4s}}
`

/* -------------------------------------------------------------------------- */
/* SearchPanel                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Search Panel
 *
 * An inline search box with grouped results: an ARIA combobox with full
 * keyboard control (arrows, Home/End, Enter, Escape, ⌘K), accent-insensitive
 * match highlighting, optional scope chips, recent searches, async search
 * with debounce and a loading state, and staggered row animation.
 */
export function SearchPanel({
  groups = [],
  onSearch,
  onSelect,
  value,
  defaultValue = "",
  onQueryChange,
  scopes,
  scope: scopeProp,
  onScopeChange,
  placeholder = "Search...",
  debounce = 150,
  hotkey = true,
  maxListHeight = 320,
  emptyMessage = "No results found",
  loadingMessage = "Searching...",
  clearLabel = "Clear search",
  labels,
  footer = true,
  className,
  ...props
}: SearchPanelProps) {
  const id = React.useId()
  const listId = `${id}-list`
  const optionId = (index: number) => `${id}-option-${index}`

  const [innerQuery, setInnerQuery] = React.useState(defaultValue)
  const query = value ?? innerQuery
  const [innerScope, setInnerScope] = React.useState(scopes?.[0]?.id ?? "all")
  const scope = scopeProp ?? innerScope
  const [remote, setRemote] = React.useState<SearchGroup[]>([])
  const [loading, setLoading] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  const setQuery = (next: string) => {
    if (value === undefined) setInnerQuery(next)
    onQueryChange?.(next)
    setActive(0)
  }

  const setScope = (next: string) => {
    if (scopeProp === undefined) setInnerScope(next)
    onScopeChange?.(next)
    setActive(0)
  }

  const searchRef = React.useRef(onSearch)
  searchRef.current = onSearch
  const useRemote = Boolean(onSearch) && query.trim() !== ""
  const local = React.useMemo(
    () => filterGroups(groups, query, scope),
    [groups, query, scope],
  )
  const results = useRemote ? remote : local

  // Run the custom search; a newer query makes the older answer stale
  React.useEffect(() => {
    if (!useRemote) {
      setLoading(false)
      return
    }
    let stale = false
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const found = await searchRef.current?.(query, scope)
        if (!stale) setRemote(found ?? [])
      } catch {
        if (!stale) setRemote([])
      } finally {
        if (!stale) setLoading(false)
      }
    }, debounce)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [useRemote, query, scope, debounce])

  // ⌘K / Ctrl+K focuses the input
  React.useEffect(() => {
    if (!hotkey) return
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [hotkey])

  const flat = React.useMemo(() => results.flatMap((g) => g.items), [results])
  const activeIndex = Math.min(active, Math.max(flat.length - 1, 0))

  // Keep the highlighted row in view while moving with the arrows
  React.useEffect(() => {
    const row = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    )
    row?.scrollIntoView({ block: "nearest" })
  }, [activeIndex])

  const choose = (item: SearchItem) => {
    if (item.query !== undefined) setQuery(item.query)
    else onSelect?.(item)
    inputRef.current?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const count = flat.length
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault()
        if (count) setActive((activeIndex + 1) % count)
        break
      case "ArrowUp":
        event.preventDefault()
        if (count) setActive((activeIndex - 1 + count) % count)
        break
      case "Home":
      case "End":
        if (count && !event.shiftKey) {
          event.preventDefault()
          setActive(event.key === "Home" ? 0 : count - 1)
        }
        break
      case "Enter":
        if (flat[activeIndex]) {
          event.preventDefault()
          choose(flat[activeIndex])
        }
        break
      case "Escape":
        if (query) {
          event.preventDefault()
          setQuery("")
        } else {
          inputRef.current?.blur()
        }
        break
    }
  }

  const hasQuery = query.trim() !== ""
  let offset = 0

  return (
    <div
      className={cn(
        "flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl",
        className,
      )}
      {...props}
    >
      <style>{css}</style>

      <div className="flex items-center gap-3 border-b border-border px-4">
        <SearchIcon className="size-5 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={flat.length ? optionId(activeIndex) : undefined}
          aria-label={placeholder}
          aria-keyshortcuts={hotkey ? "Meta+K Control+K" : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={placeholder}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          className="h-14 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
        />
        {loading ? (
          <svg
            {...svg}
            className="search-panel-spinner size-4 shrink-0 text-muted-foreground"
          >
            <path d="M21 12a9 9 0 1 1-6.2-8.6" />
          </svg>
        ) : hasQuery ? (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={() => {
              setQuery("")
              inputRef.current?.focus()
            }}
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-muted/70"
          >
            <XIcon className="size-4" />
          </button>
        ) : hotkey ? (
          <span className="hidden shrink-0 items-center gap-1 sm:flex" aria-hidden>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </span>
        ) : null}
      </div>

      {scopes && scopes.length > 0 && (
        <div
          role="toolbar"
          aria-label="Search scope"
          className="flex gap-1.5 overflow-x-auto border-b border-border px-3 py-2"
        >
          {scopes.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={scope === item.id}
              onClick={() => setScope(item.id)}
              className="shrink-0 cursor-pointer rounded-full border border-transparent px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-border aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={placeholder}
        aria-busy={loading}
        className="overflow-y-auto overscroll-contain p-2"
        style={{ maxHeight: maxListHeight }}
      >
        {flat.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
            {loading ? (
              <span>{loadingMessage}</span>
            ) : (
              <>
                <EmptyIcon className="size-6" />
                <span>{emptyMessage}</span>
              </>
            )}
          </div>
        )}
        {results
          .filter((group) => group.items.length > 0)
          .map((group) => {
            const base = offset
            offset += group.items.length
            return (
              <div key={group.id} role="group" aria-labelledby={`${id}-${group.id}`}>
                <div
                  id={`${id}-${group.id}`}
                  className="px-2 pb-1.5 pt-2 text-xs font-medium text-muted-foreground"
                >
                  {group.label}
                </div>
                {group.items.map((item, i) => {
                  const index = base + i
                  const selected = index === activeIndex
                  const recent = item.query !== undefined
                  return (
                    <div
                      key={item.id}
                      id={optionId(index)}
                      data-index={index}
                      role="option"
                      aria-selected={selected}
                      onClick={() => choose(item)}
                      onMouseMove={() => active !== index && setActive(index)}
                      style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
                      className={cn(
                        "search-panel-row flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm",
                        selected
                          ? "bg-accent text-accent-foreground"
                          : "text-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground [&_svg]:size-4",
                          selected && "border-primary/30 text-primary",
                        )}
                      >
                        {item.icon ?? (recent ? <ClockIcon /> : <SearchIcon />)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">
                          <Highlight text={item.title} query={recent ? "" : query} />
                        </span>
                        {item.description && (
                          <span className="block truncate text-xs text-muted-foreground">
                            <Highlight text={item.description} query={query} />
                          </span>
                        )}
                      </span>
                      {item.badge && (
                        <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                          {item.badge}
                        </span>
                      )}
                      {item.hint && <Kbd>{item.hint}</Kbd>}
                    </div>
                  )
                })}
              </div>
            )
          })}
      </div>

      {footer && (
        <div className="flex items-center gap-4 border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            {labels?.navigate ?? "navigate"}
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd>
            {labels?.select ?? "select"}
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <Kbd>Esc</Kbd>
            {labels?.clear ?? "clear"}
          </span>
          <span className="ml-auto tabular-nums">
            {flat.length} {labels?.results ?? "results"}
          </span>
        </div>
      )}
      <div className="sr-only" aria-live="polite">
        {loading
          ? loadingMessage
          : flat.length === 0
            ? emptyMessage
            : `${flat.length} ${labels?.results ?? "results"}`}
      </div>
    </div>
  )
}

export default SearchPanel
