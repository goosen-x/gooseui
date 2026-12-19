"use client"

import * as React from "react"
import styles from "./searchbar.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

type Status = "idle" | "loading" | "success" | "error"

export type SearchbarLabels = {
  loading: string
  empty: string
  error: string
}

export type SearchbarItemState = {
  active: boolean
  query: string
}

export type SearchbarProps<T> = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "onSelect" | "children"
> & {
  /** Loads suggestions. Abort the request when `signal` fires. */
  fetcher: (query: string, signal: AbortSignal) => Promise<T[]>
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSelect?: (item: T) => void
  getItemLabel?: (item: T) => string
  getItemKey?: (item: T, index: number) => string
  renderItem?: (item: T, state: SearchbarItemState) => React.ReactNode
  /** Delay before the request, in ms */
  debounce?: number
  /** Minimum trimmed query length that triggers a request */
  minLength?: number
  labels?: Partial<SearchbarLabels>
  /** Classes for the wrapper */
  className?: string
  inputClassName?: string
  listClassName?: string
}

export function Searchbar<T>({
  fetcher,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSelect,
  getItemLabel = (item) => String(item),
  getItemKey,
  renderItem,
  debounce = 250,
  minLength = 2,
  labels: labelsProp,
  className,
  inputClassName,
  listClassName,
  id: idProp,
  onKeyDown,
  onFocus,
  onBlur,
  ...inputProps
}: SearchbarProps<T>) {
  const labels = {
    loading: "Searching…",
    empty: "Nothing found",
    error: "Could not load suggestions",
    ...labelsProp,
  }
  const autoId = React.useId()
  const id = idProp ?? autoId
  const listId = `${id}-listbox`

  const [inner, setInner] = React.useState(defaultValue)
  const query = valueProp ?? inner
  const [items, setItems] = React.useState<T[]>([])
  const [status, setStatus] = React.useState<Status>("idle")
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(-1)
  const [present, setPresent] = React.useState(false)
  const [resultVersion, setResultVersion] = React.useState(0)
  const contentRef = React.useRef<HTMLDivElement>(null)
  // Text of a <label for={id}>, so the listbox is named like the input
  const [labelText, setLabelText] = React.useState<string>()
  const listRef = React.useRef<HTMLUListElement>(null)
  const fetcherRef = React.useRef(fetcher)
  fetcherRef.current = fetcher
  // Set after a pick: the next query change came from us, not from typing
  const lockedRef = React.useRef(false)

  React.useEffect(() => {
    const input = document.getElementById(id)
    if (!(input instanceof HTMLInputElement)) return
    const text = Array.from(input.labels ?? [], (label) =>
      label.textContent?.trim(),
    )
      .filter(Boolean)
      .join(" ")
    setLabelText(text || undefined)
  }, [id])

  React.useEffect(() => {
    if (lockedRef.current) return
    const trimmed = query.trim()
    if (trimmed.length < minLength) {
      setItems([])
      setStatus("idle")
      return
    }
    const controller = new AbortController()
    const settle = (result: T[], next: Status) => {
      if (controller.signal.aborted) return
      setItems(result)
      if (next === "success") setResultVersion((version) => version + 1)
      setActive(result.length > 0 ? 0 : -1)
      setStatus(next)
    }
    const timer = setTimeout(() => {
      setStatus("loading")
      fetcherRef
        .current(trimmed, controller.signal)
        .then((result) => settle(result, "success"))
        .catch(() => settle([], "error"))
    }, debounce)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, minLength, debounce])

  const expanded = open && status !== "idle"
  const showList = expanded && status !== "error" && items.length > 0

  React.useEffect(() => {
    if (expanded) setPresent(true)
  }, [expanded])

  React.useEffect(() => {
    const content = contentRef.current
    if (!content || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => {
      content.parentElement?.style.setProperty(
        "--searchbar-height",
        `${(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height) / (Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)}rem`,
      )
    })
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    if (!showList || active < 0) return
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" })
  }, [active, showList])

  const setQuery = (next: string) => {
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
  }

  const pick = (item: T) => {
    lockedRef.current = true
    setQuery(getItemLabel(item))
    setOpen(false)
    setStatus("idle")
    setItems([])
    setActive(-1)
    onSelect?.(item)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const count = items.length
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (status === "idle") return
      event.preventDefault()
      if (!open) setOpen(true)
      else if (count > 0) {
        const step = event.key === "ArrowDown" ? 1 : -1
        setActive((current) => (current + step + count) % count)
      }
    } else if (event.key === "Enter" && showList && items[active]) {
      event.preventDefault()
      pick(items[active])
    } else if (event.key === "Escape" && expanded) {
      event.preventDefault()
      setOpen(false)
    }
  }

  const message = !expanded
    ? null
    : status === "error"
      ? labels.error
      : status === "loading" && items.length === 0
        ? labels.loading
        : status === "success" && items.length === 0
          ? labels.empty
          : null

  const snapshot = React.useRef({ items, message, status, resultVersion })
  if (expanded) snapshot.current = { items, message, status, resultVersion }
  const display = expanded
    ? { items, message, status, resultVersion }
    : snapshot.current
  const displayList = display.status !== "error" && display.items.length > 0

  return (
    <div data-slot="searchbar" className={cx(styles.root, className)}>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={cx(styles.icon, status === "loading" && styles.hiddenIcon)}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
      <input
        {...inputProps}
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={
          showList && active >= 0 ? `${id}-option-${active}` : undefined
        }
        aria-busy={status === "loading"}
        value={query}
        onChange={(event) => {
          lockedRef.current = false
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={(event) => {
          onFocus?.(event)
          if (!lockedRef.current) setOpen(true)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          setOpen(false)
        }}
        onKeyDown={handleKeyDown}
        className={cx(styles.input, inputClassName)}
      />
      <span
        aria-hidden="true"
        className={cx(styles.icon, status !== "loading" && styles.hiddenIcon)}
      >
        <svg
          viewBox="0 0 24 24"
          className={styles.spinner}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M21 12a9 9 0 1 1-6.22-8.56" />
        </svg>
      </span>

      <div
        className={cx(
          styles.popup,
          !(expanded || present) && styles.hidden,
          listClassName,
        )}
        data-state={expanded ? "open" : "closed"}
        aria-hidden={!expanded}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget && !expanded)
            setPresent(false)
        }}
      >
        <div ref={contentRef}>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={
              inputProps["aria-label"] ??
              (inputProps["aria-labelledby"] ? undefined : labelText)
            }
            aria-labelledby={
              inputProps["aria-label"]
                ? undefined
                : inputProps["aria-labelledby"]
            }
            className={cx(styles.list, !displayList && styles.hidden)}
          >
            {displayList &&
              display.items.map((item, index) => (
                <li
                  key={`${display.resultVersion}-${getItemKey?.(item, index) ?? `${getItemLabel(item)}-${index}`}`}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={index === active}
                  // mousedown keeps focus in the input until the pick is done
                  onMouseDown={(event) => {
                    event.preventDefault()
                    if (event.button === 0) pick(item)
                  }}
                  onMouseMove={() => setActive(index)}
                  data-cascade={index < 6}
                  style={
                    {
                      "--searchbar-index": index,
                    } as React.CSSProperties
                  }
                  className={styles.option}
                >
                  {renderItem
                    ? renderItem(item, { active: index === active, query })
                    : getItemLabel(item)}
                </li>
              ))}
          </ul>
          {display.message && (
            // Announced by the live region below, which never gets hidden
            <div
              key={display.status}
              aria-hidden="true"
              data-error={display.status === "error"}
              className={styles.message}
            >
              {display.message}
            </div>
          )}
        </div>
      </div>
      <div role="status" aria-live="polite" className={styles.srOnly}>
        {message}
      </div>
    </div>
  )
}
