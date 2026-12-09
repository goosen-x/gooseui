"use client"

import { Loader2, Search, SearchX, X } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface SearchItem {
  id: string
  title: string
  description?: string
  icon?: React.ReactNode
  /** Extra words that match in the local filter */
  keywords?: string[]
  /** Shown on the right side of the row, e.g. "⌘P" */
  hint?: string
}

export interface SearchGroup {
  id: string
  label: string
  items: SearchItem[]
}

export interface SearchPanelProps
  extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Groups shown while the query is empty, and the source for the local filter */
  groups?: SearchGroup[]
  /** Custom search, sync or async. Without it `groups` are filtered locally */
  onSearch?: (query: string) => SearchGroup[] | Promise<SearchGroup[]>
  onSelect?: (item: SearchItem) => void
  placeholder?: string
  /** Delay in ms before onSearch is called */
  debounce?: number
  emptyMessage?: string
  loadingMessage?: string
  clearLabel?: string
  labels?: { navigate?: string; select?: string; clear?: string }
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border bg-muted px-1 font-sans text-[11px] font-medium text-muted-foreground">
      {children}
    </kbd>
  )
}

/** Wraps the parts of `text` that match `query` in <mark> */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  if (!q) return <>{text}</>
  const parts = text.split(
    new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"),
  )
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="rounded-sm bg-primary/15 font-semibold text-foreground"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  )
}

function filterGroups(groups: SearchGroup[], query: string): SearchGroup[] {
  const q = query.trim().toLowerCase()
  if (!q) return groups
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        [item.title, item.description, ...(item.keywords ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(q),
      ),
    }))
    .filter((group) => group.items.length > 0)
}

export function SearchPanel({
  groups = [],
  onSearch,
  onSelect,
  placeholder = "Search...",
  debounce = 150,
  emptyMessage = "No results found",
  loadingMessage = "Searching...",
  clearLabel = "Clear search",
  labels,
  className,
  ...props
}: SearchPanelProps) {
  const id = React.useId()
  const listId = `${id}-list`
  const optionId = (index: number) => `${id}-option-${index}`

  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<SearchGroup[]>(groups)
  const [loading, setLoading] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  // Run the search; a newer query makes the older answer stale
  React.useEffect(() => {
    let stale = false
    if (!query.trim()) {
      setResults(groups)
      setLoading(false)
      return
    }
    const run = async () => {
      try {
        const found = onSearch
          ? await onSearch(query)
          : filterGroups(groups, query)
        if (!stale) setResults(found)
      } catch {
        if (!stale) setResults([])
      } finally {
        if (!stale) setLoading(false)
      }
    }
    setLoading(true)
    const timer = setTimeout(run, onSearch ? debounce : 0)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [query, groups, onSearch, debounce])

  const flat = React.useMemo(() => results.flatMap((g) => g.items), [results])
  const activeIndex = Math.min(active, Math.max(flat.length - 1, 0))

  // Keep the highlighted row in view while moving with the arrows
  React.useEffect(() => {
    listRef.current
      ?.querySelector(`[id="${optionId(activeIndex)}"]`)
      ?.scrollIntoView({ block: "nearest" })
  }, [activeIndex])

  const choose = (item: SearchItem) => {
    onSelect?.(item)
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
        if (count) {
          event.preventDefault()
          setActive(0)
        }
        break
      case "End":
        if (count) {
          event.preventDefault()
          setActive(count - 1)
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
          setActive(0)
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
        "w-full max-w-md overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2 border-b px-3">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            flat.length ? optionId(activeIndex) : undefined
          }
          aria-label={placeholder}
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={placeholder}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        {loading && (
          <Loader2
            className="size-4 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none"
            aria-hidden
          />
        )}
        {hasQuery && !loading && (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={() => {
              setQuery("")
              inputRef.current?.focus()
            }}
            className="cursor-pointer rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={placeholder}
        aria-busy={loading}
        className="max-h-80 overflow-y-auto p-1"
      >
        {flat.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-8 text-sm text-muted-foreground">
            {loading ? (
              <span>{loadingMessage}</span>
            ) : (
              <>
                <SearchX className="size-5" aria-hidden />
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
              <div key={group.id} role="group" aria-label={group.label}>
                <div
                  aria-hidden
                  className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground"
                >
                  {group.label}
                </div>
                {group.items.map((item, i) => {
                  const index = base + i
                  const selected = index === activeIndex
                  return (
                    <div
                      key={item.id}
                      id={optionId(index)}
                      role="option"
                      aria-selected={selected}
                      onClick={() => choose(item)}
                      onMouseMove={() => setActive(index)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm transition-colors",
                        selected && "bg-accent text-accent-foreground",
                      )}
                    >
                      {item.icon && (
                        <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4">
                          {item.icon}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">
                          <Highlight text={item.title} query={query} />
                        </span>
                        {item.description && (
                          <span className="block truncate text-xs text-muted-foreground">
                            <Highlight text={item.description} query={query} />
                          </span>
                        )}
                      </span>
                      {item.hint && <Kbd>{item.hint}</Kbd>}
                    </div>
                  )
                })}
              </div>
            )
          })}
      </div>

      <div className="flex items-center gap-4 border-t px-3 py-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          {labels?.navigate ?? "navigate"}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>↵</Kbd>
          {labels?.select ?? "select"}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Esc</Kbd>
          {labels?.clear ?? "clear"}
        </span>
      </div>
      <div className="sr-only" aria-live="polite">
        {loading
          ? loadingMessage
          : flat.length === 0
            ? emptyMessage
            : `${flat.length} results`}
      </div>
    </div>
  )
}
