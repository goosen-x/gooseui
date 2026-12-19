"use client"

import * as React from "react"
import { flushSync } from "react-dom"

import {
  Kbd,
  KbdArrowDownIcon,
  KbdArrowUpIcon,
  KbdEnterIcon,
  KbdGroup,
} from "../kbd/kbd"
import { splitHighlight } from "./highlight"
import styles from "./search-panel.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

/* -------------------------------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------------------------------*/

export interface SearchResult {
  id: string
  title: string
  description?: string
  category?: string
  icon?: React.ReactNode
  href?: string
  keywords?: string[]
  /** When set, selecting the result puts this text into the input instead of calling onSelect (recent searches) */
  query?: string
}

/** Group of results shown before the user types anything */
export interface SearchResultGroup {
  id?: string
  label: string
  icon?: React.ReactNode
  items: SearchResult[]
}

export interface SearchSource {
  id: string
  name: string
  icon?: React.ReactNode
  results: SearchResult[]
}

type SearchPanelVariant =
  | "instant"
  | "command"
  | "scoped"
  | "contextual"
  | "federated"
type SearchPanelSize = "sm" | "md" | "lg" | "xl" | "2xl" | "full"

/* -------------------------------------------------------------------------------------------------
 * Icons
 * -------------------------------------------------------------------------------------------------*/

function Icon({
  className,
  children,
  size,
}: {
  className?: string
  children: React.ReactNode
  size?: "xs"
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-size={size}
      className={cx(styles.icon, className)}
    >
      {children}
    </svg>
  )
}

const SearchIcon = ({
  className,
  size,
}: {
  className?: string
  size?: "xs"
}) => (
  <Icon className={className} size={size}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </Icon>
)
const XIcon = ({ className, size }: { className?: string; size?: "xs" }) => (
  <Icon className={className} size={size}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Icon>
)
const CommandIcon = ({
  className,
  size,
}: {
  className?: string
  size?: "xs"
}) => (
  <Icon className={className} size={size}>
    <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
  </Icon>
)
const FileIcon = ({ className, size }: { className?: string; size?: "xs" }) => (
  <Icon className={className} size={size}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v5h5M16 13H8M16 17H8M10 9H8" />
  </Icon>
)
const ClockIcon = ({
  className,
  size,
}: {
  className?: string
  size?: "xs"
}) => (
  <Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </Icon>
)
const FlameIcon = ({
  className,
  size,
}: {
  className?: string
  size?: "xs"
}) => (
  <Icon className={className} size={size}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z" />
  </Icon>
)
const LightbulbIcon = ({
  className,
  size,
}: {
  className?: string
  size?: "xs"
}) => (
  <Icon className={className} size={size}>
    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
    <path d="M9 18h6M10 22h4" />
  </Icon>
)
const HashIcon = ({ className, size }: { className?: string; size?: "xs" }) => (
  <Icon className={className} size={size}>
    <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />
  </Icon>
)
const FolderIcon = ({
  className,
  size,
}: {
  className?: string
  size?: "xs"
}) => (
  <Icon className={className} size={size}>
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  </Icon>
)
const GithubIcon = ({
  className,
  size,
}: {
  className?: string
  size?: "xs"
}) => (
  <Icon className={className} size={size}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </Icon>
)
const MessageIcon = ({
  className,
  size,
}: {
  className?: string
  size?: "xs"
}) => (
  <Icon className={className} size={size}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
  </Icon>
)
const FilterIcon = ({
  className,
  size,
}: {
  className?: string
  size?: "xs"
}) => (
  <Icon className={className} size={size}>
    <path d="M22 3H2l8 9.46V19l4 2v-8.54Z" />
  </Icon>
)

/* -------------------------------------------------------------------------------------------------
 * Variants
 * -------------------------------------------------------------------------------------------------*/

const sizeClasses: Record<SearchPanelSize, string> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
  "2xl": styles.size2xl,
  full: styles.sizeFull,
}

/** Same call shape as the former cva helper: searchPanelVariants({ variant, size }) */
function searchPanelVariants({
  variant = "instant",
  size = "md",
}: {
  variant?: SearchPanelVariant | null
  size?: SearchPanelSize | null
} = {}) {
  return cx(
    styles.panel,
    variant === "command" && styles.command,
    sizeClasses[size ?? "md"],
  )
}

const spinner = <span className={styles.spinner} />

/** Stagger index of a row: the first six rows appear one after another. */
const itemStyle = (index: number) =>
  ({ "--i": Math.min(index, 5) }) as React.CSSProperties

// Rows fade in through @starting-style when they mount (see the CSS module);
// stable keys mean rows that stay between two queries are not animated again.
const itemProps = (index: number) => ({
  "data-search-panel-item": "",
  style: itemStyle(index),
  className: styles.item,
})

/* -------------------------------------------------------------------------------------------------
 * Morph (command variant, morph prop)
 * -------------------------------------------------------------------------------------------------*/

// The trigger morphs into the palette through the View Transitions API: the
// shared box grows from the trigger, the icon and the label move into the
// input, the results fade in after. Names are unique per instance.
type MorphPart = "box" | "icon" | "text"
type MorphParts = Partial<Record<MorphPart, Element | null | undefined>>

const MORPH_PARTS: MorphPart[] = ["box", "icon", "text"]

/** The old image fades out before the new one fades in, so the trigger label
 * and the placeholder never show at the same time. */
const morphCss = (id: string) => `
::view-transition-group(${id}-box){border-radius:var(--gsp-morph-radius,0.75rem);background:var(--gsp-morph-bg,var(--background));box-shadow:var(--gsp-morph-shadow,none)}
::view-transition-image-pair(${id}-box){overflow:clip;border-radius:inherit}
::view-transition-old(${id}-box),::view-transition-new(${id}-box),::view-transition-old(${id}-text),::view-transition-new(${id}-text){inline-size:auto;block-size:auto}
::view-transition-old(${id}-text),::view-transition-new(${id}-text){inset-block-start:50%;translate:0 -50%}
::view-transition-old(${id}-box),::view-transition-old(${id}-text){animation-duration:100ms;animation-timing-function:ease-out}
::view-transition-new(${id}-box),::view-transition-new(${id}-text){animation-duration:180ms;animation-delay:100ms;animation-timing-function:ease-out}
html[data-gooseui-search-morph]::view-transition-old(root),html[data-gooseui-search-morph]::view-transition-new(root){animation:revert;mix-blend-mode:revert;animation-duration:250ms;animation-timing-function:ease-out}
`

function setMorphNames(parts: MorphParts, id: string, on: boolean) {
  for (const part of MORPH_PARTS) {
    const el = parts[part]
    if (el instanceof HTMLElement || el instanceof SVGElement) {
      el.style.viewTransitionName = on ? `${id}-${part}` : ""
    }
  }
}

const isRendered = (el: Element) => el.getClientRects().length > 0

/** Trigger parts: the element itself, its first icon and a visible [data-search-panel-label] */
function getTriggerParts(wrap: HTMLElement | null): MorphParts | null {
  const box = wrap?.firstElementChild
  if (!(box instanceof HTMLElement) || !isRendered(box)) return null
  return {
    box,
    icon: box.querySelector("svg"),
    text: Array.from(box.querySelectorAll("[data-search-panel-label]")).find(
      isRendered,
    ),
  }
}

function getPanelParts(dialog: HTMLDialogElement | null): MorphParts | null {
  const box = dialog?.open ? dialog.querySelector(":scope > div") : null
  const input = box?.querySelector("input")
  if (!box || !input) return null
  return { box, icon: input.previousElementSibling, text: input }
}

/** The box pseudo-element copies the look of the palette */
function setMorphLook(parts: MorphParts | null) {
  if (!(parts?.box instanceof HTMLElement)) return
  const style = getComputedStyle(parts.box)
  const root = document.documentElement.style
  root.setProperty("--gsp-morph-bg", style.backgroundColor)
  root.setProperty("--gsp-morph-radius", style.borderRadius)
  root.setProperty("--gsp-morph-shadow", style.boxShadow)
}

function clearMorphLook() {
  const root = document.documentElement
  delete root.dataset.gooseuiSearchMorph
  for (const name of ["bg", "radius", "shadow"]) {
    root.style.removeProperty(`--gsp-morph-${name}`)
  }
}

const canMorph = () =>
  "startViewTransition" in document &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Animated container: opens and closes with a fade and a height transition.
 * The last content is kept while closing so it can fade out.
 */
function Reveal({
  open,
  children,
}: {
  open: boolean
  children: React.ReactNode
}) {
  const outer = React.useRef<HTMLDivElement>(null)
  const inner = React.useRef<HTMLDivElement>(null)
  const snapshot = React.useRef<React.ReactNode>(null)
  if (open) snapshot.current = children

  // Keeps the outer height in sync with its content so it can be transitioned
  React.useEffect(() => {
    const node = inner.current
    if (!node || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => {
      const height =
        entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height
      outer.current?.style.setProperty("--gsp-height", `${height}px`)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={outer}
      data-state={open ? "open" : "closed"}
      inert={!open}
      className={styles.reveal}
    >
      <div ref={inner}>{open ? children : snapshot.current}</div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Context
 * -------------------------------------------------------------------------------------------------*/

interface SearchPanelContextValue {
  query: string
  setQuery: (query: string) => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  variant: string
  activeScope: string
  setActiveScope: (scope: string) => void
  /** Puts a query into the input and focuses it */
  applyQuery: (query: string) => void
}

const SearchPanelContext = React.createContext<SearchPanelContextValue | null>(
  null,
)

function useSearchPanel() {
  const context = React.useContext(SearchPanelContext)
  if (!context) {
    throw new Error("useSearchPanel must be used within a <SearchPanel />")
  }
  return context
}

/* -------------------------------------------------------------------------------------------------
 * SearchPanel
 * -------------------------------------------------------------------------------------------------*/

interface SearchPanelProps extends React.ComponentProps<"div"> {
  variant?: SearchPanelVariant | null
  size?: SearchPanelSize | null
  /** Controlled query value */
  value?: string
  /** Callback when query changes */
  onQueryChange?: (query: string) => void
  /** Placeholder text */
  placeholder?: string
  /** Debounce delay in ms (for instant variant) */
  debounce?: number
  /** Available scopes for scoped variant */
  scopes?: { id: string; label: string }[]
  /** Default scope */
  defaultScope?: string
  /** Callback when the active scope changes */
  onScopeChange?: (scope: string) => void
  /** Label of the command palette trigger */
  triggerLabel?: string
  /** Shows the ⌘K hint in the built-in trigger */
  triggerHint?: boolean
  /** Accessible label of the clear button */
  clearLabel?: string
  /** Controlled open state of the command palette */
  open?: boolean
  /** Called when the command palette wants to open or close */
  onOpenChange?: (open: boolean) => void
  /** Cmd/Ctrl+K toggles the command palette, pass false to handle the shortcut yourself */
  hotkey?: boolean
  /** Replaces the built-in command palette trigger, pass null to render no trigger */
  trigger?: React.ReactNode
  /**
   * Command variant: the trigger morphs into the palette through the View
   * Transitions API. A custom trigger morphs too: its first svg moves into the
   * input together with an element marked data-search-panel-label.
   */
  morph?: boolean
}

function SearchPanel({
  className,
  children,
  variant = "instant",
  size,
  value,
  onQueryChange,
  placeholder = "Search...",
  debounce = 150,
  scopes = [],
  defaultScope = "all",
  onScopeChange,
  triggerLabel = "Search...",
  triggerHint = true,
  clearLabel = "Clear search",
  open,
  onOpenChange,
  hotkey = true,
  trigger,
  morph = false,
  ...props
}: SearchPanelProps) {
  const [query, setQueryState] = React.useState(value || "")
  const [innerOpen, setInnerOpen] = React.useState(false)
  const isOpen = open ?? innerOpen
  const isOpenRef = React.useRef(isOpen)
  isOpenRef.current = isOpen
  const setIsOpen = React.useCallback(
    (next: boolean | ((current: boolean) => boolean)) => {
      const value = typeof next === "function" ? next(isOpenRef.current) : next
      if (value === isOpenRef.current) return
      setInnerOpen(value)
      onOpenChange?.(value)
    },
    [onOpenChange],
  )
  const [activeScope, setActiveScopeState] = React.useState(defaultScope)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const isCommand = variant === "command"
  const morphId = `gsp-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const triggerWrapRef = React.useRef<HTMLSpanElement>(null)
  const morphing = React.useRef(false)
  // With morph the palette follows isOpen one step later, inside a view transition
  const [shown, setShown] = React.useState(isOpen)
  const isMorph = isCommand && morph
  const visible = isMorph ? shown : isOpen

  const setQuery = React.useCallback(
    (next: string) => {
      setQueryState(next)
      clearTimeout(timer.current)
      if (variant === "instant" && debounce > 0) {
        timer.current = setTimeout(() => onQueryChange?.(next), debounce)
      } else {
        onQueryChange?.(next)
      }
    },
    [variant, debounce, onQueryChange],
  )

  const setActiveScope = React.useCallback(
    (scope: string) => {
      setActiveScopeState(scope)
      onScopeChange?.(scope)
    },
    [onScopeChange],
  )

  const applyQuery = React.useCallback(
    (next: string) => {
      setQuery(next)
      inputRef.current?.focus()
    },
    [setQuery],
  )

  // Arrow keys move between result rows, Enter in the input opens the first one
  const onPanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return
    const input = inputRef.current
    const target = e.target as HTMLElement
    const rows = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>(
        "[data-search-panel-item] button",
      ),
    ).filter((row) => !row.closest("[inert]"))
    const index = rows.indexOf(target as HTMLButtonElement)
    if (index === -1 && target !== input) return
    if (e.key === "Enter") {
      if (index === -1 && rows[0]) {
        e.preventDefault()
        rows[0].click()
      }
      return
    }
    if (rows.length === 0) return
    e.preventDefault()
    if (e.key === "ArrowDown") {
      rows[Math.min(index + 1, rows.length - 1)].focus()
    } else if (index <= 0) {
      input?.focus()
    } else {
      rows[index - 1].focus()
    }
  }

  // The native dialog handles Escape, focus trapping and the backdrop
  React.useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (visible && !dialog.open) dialog.showModal()
    if (!visible && dialog.open) dialog.close()
  }, [visible])

  // Morph: open and close the palette inside a view transition
  React.useEffect(() => {
    if (!isMorph || shown === isOpen) return
    const next = isOpen
    const dialog = dialogRef.current
    const trigger = triggerWrapRef.current?.firstElementChild
    const commit = () => {
      setShown(next)
      if (trigger instanceof HTMLElement) {
        trigger.style.visibility = next ? "hidden" : ""
      }
    }
    // The focus goes back to the trigger when nothing else took it
    const settle = () => {
      if (next && dialog && !dialog.open) dialog.showModal()
      if (next) return
      if (dialog?.open) dialog.close()
      const active = document.activeElement
      if (
        (!active || active === document.body) &&
        trigger instanceof HTMLElement
      ) {
        trigger.focus({ preventScroll: true })
      }
    }
    const from = next
      ? getTriggerParts(triggerWrapRef.current)
      : getPanelParts(dialog)
    if (!from || morphing.current || !canMorph()) {
      commit()
      if (!next) queueMicrotask(settle)
      return
    }
    morphing.current = true
    const root = document.documentElement
    root.dataset.gooseuiSearchMorph = next ? "open" : "close"
    if (!next) setMorphLook(from)
    setMorphNames(from, morphId, true)
    let to: MorphParts | null = null
    const vt = document.startViewTransition(() => {
      setMorphNames(from, morphId, false)
      flushSync(commit)
      settle()
      to = next
        ? getPanelParts(dialog)
        : getTriggerParts(triggerWrapRef.current)
      if (next) setMorphLook(to)
      if (to) setMorphNames(to, morphId, true)
    })
    vt.ready.catch(() => {})
    vt.finished.finally(() => {
      if (to) setMorphNames(to, morphId, false)
      clearMorphLook()
      morphing.current = false
    })
  }, [isMorph, isOpen, shown, morphId])

  // Cmd/Ctrl+K toggles the palette
  React.useEffect(() => {
    if (!isCommand || !hotkey) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setIsOpen((open) => !open)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [isCommand, hotkey, setIsOpen])

  const contextValue = React.useMemo(
    () => ({
      query,
      setQuery,
      isOpen,
      setIsOpen,
      variant: variant || "instant",
      activeScope,
      setActiveScope,
      applyQuery,
    }),
    [
      query,
      setQuery,
      isOpen,
      setIsOpen,
      variant,
      activeScope,
      setActiveScope,
      applyQuery,
    ],
  )

  const field = (
    <div className={styles.field} data-command={isCommand ? "" : undefined}>
      <div
        className={styles.fieldRow}
        data-command={isCommand ? "" : undefined}
      >
        <SearchIcon />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={isCommand ? undefined : () => setIsOpen(true)}
          placeholder={placeholder}
          aria-label={placeholder}
          autoFocus={isCommand}
          className={styles.input}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={clearLabel}
            className={styles.clear}
          >
            <XIcon />
          </button>
        )}
      </div>
    </div>
  )

  if (isCommand) {
    const triggerNode =
      trigger === undefined ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-haspopup="dialog"
          aria-keyshortcuts={hotkey ? "Meta+K Control+K" : undefined}
          className={styles.trigger}
        >
          <SearchIcon />
          <span data-search-panel-label="">{triggerLabel}</span>
          {triggerHint && (
            <KbdGroup className={styles.triggerHint}>
              <Kbd>
                <CommandIcon />
              </Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          )}
        </button>
      ) : (
        trigger
      )
    return (
      <SearchPanelContext.Provider value={contextValue}>
        {isMorph ? (
          <span ref={triggerWrapRef} className={styles.contents}>
            <style
              href={`gooseui-search-panel-${morphId}`}
              precedence="default"
            >
              {morphCss(morphId)}
            </style>
            {triggerNode}
          </span>
        ) : (
          triggerNode
        )}
        <dialog
          ref={dialogRef}
          onCancel={(e) => {
            // Escape closes through the morph instead of instantly
            if (!isMorph) return
            e.preventDefault()
            setIsOpen(false)
          }}
          onClose={() => setIsOpen(false)}
          onClick={(e) => e.target === e.currentTarget && setIsOpen(false)}
          aria-label={placeholder}
          className={styles.dialog}
        >
          {visible && (
            <div
              onKeyDown={onPanelKeyDown}
              className={cx(
                searchPanelVariants({
                  variant,
                  size: size ?? "2xl",
                }),
                className,
              )}
              {...props}
            >
              {field}
              {children}
            </div>
          )}
        </dialog>
      </SearchPanelContext.Provider>
    )
  }

  return (
    <SearchPanelContext.Provider value={contextValue}>
      <div
        onKeyDown={onPanelKeyDown}
        className={cx(searchPanelVariants({ variant, size }), className)}
        {...props}
      >
        {variant === "scoped" && scopes.length > 0 && (
          <div className={styles.scopes}>
            {scopes.map((scope) => (
              <button
                key={scope.id}
                type="button"
                aria-pressed={activeScope === scope.id}
                onClick={() => setActiveScope(scope.id)}
                className={styles.scope}
              >
                {scope.label}
              </button>
            ))}
          </div>
        )}
        {field}
        {children}
      </div>
    </SearchPanelContext.Provider>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Shared pieces
 * -------------------------------------------------------------------------------------------------*/

/** Match highlight shared by all variants: same marker as Searchbar. */
export function Highlight({ text, query }: { text: string; query: string }) {
  return (
    <span>
      {splitHighlight(text, query, { ignoreDiacritics: true }).map(
        (chunk, i) => {
          const key = `${i}-${chunk.match ? "m" : "t"}`
          return chunk.match ? (
            <mark key={key} className={styles.mark}>
              {chunk.text}
            </mark>
          ) : (
            <span key={key}>{chunk.text}</span>
          )
        },
      )}
    </span>
  )
}

function ResultText({
  result,
  query,
}: {
  result: SearchResult
  query?: string
}) {
  const ctx = useSearchPanel()
  const q = query ?? ctx.query
  const compact = ctx.variant === "command"
  return (
    <span className={styles.text}>
      <span className={styles.title}>
        <Highlight text={result.title} query={q} />
      </span>
      {result.description && !compact && (
        <span className={styles.description}>
          <Highlight text={result.description} query={q} />
        </span>
      )}
    </span>
  )
}

function Status({ children }: { children: React.ReactNode }) {
  return <div className={styles.status}>{children}</div>
}

function ResultGroups({
  groups,
  onPick,
}: {
  groups: SearchResultGroup[]
  onPick: (result: SearchResult, group: SearchResultGroup) => void
}) {
  const compact = useSearchPanel().variant === "command"
  let offset = 0
  return (
    <>
      {groups
        .filter((group) => group.items.length > 0)
        .map((group) => {
          const base = offset
          offset += group.items.length
          return (
            <div
              key={group.id ?? group.label}
              className={styles.group}
              data-compact={compact ? "" : undefined}
            >
              <div
                className={styles.heading}
                data-command={compact ? "" : undefined}
              >
                {group.icon}
                {group.label}
              </div>
              <ul className={styles.rows}>
                {group.items.map((item, index) => (
                  <li key={item.id} {...itemProps(base + index)}>
                    <button
                      type="button"
                      onClick={() => onPick(item, group)}
                      className={styles.row}
                      data-command={compact ? "" : undefined}
                    >
                      {item.icon ||
                        (item.query !== undefined ? (
                          <ClockIcon className={styles.muted} />
                        ) : (
                          <FileIcon className={styles.muted} />
                        ))}
                      <ResultText result={item} query="" />
                      {item.category && !compact && (
                        <span className={styles.category}>{item.category}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
    </>
  )
}

/* -------------------------------------------------------------------------------------------------
 * SearchPanelResults (Instant Search)
 * -------------------------------------------------------------------------------------------------*/

interface SearchPanelResultsProps
  extends Omit<React.ComponentProps<"div">, "results" | "onSelect"> {
  results?: SearchResult[]
  /** Groups shown while the query is empty */
  defaultResults?: SearchResultGroup[]
  loading?: boolean
  emptyMessage?: string
  loadingMessage?: string
  onSelect?: (result: SearchResult) => void
}

function SearchPanelResults({
  className,
  results = [],
  defaultResults = [],
  loading = false,
  emptyMessage = "No results found",
  loadingMessage = "Searching...",
  onSelect,
  ...props
}: SearchPanelResultsProps) {
  const { query, applyQuery } = useSearchPanel()
  const showDefaults =
    query === "" && defaultResults.some((group) => group.items.length > 0)
  const open = query !== "" || results.length > 0 || showDefaults

  return (
    <Reveal open={open}>
      <div
        className={cx(styles.list, className)}
        aria-busy={loading}
        {...props}
      >
        {showDefaults ? (
          <ResultGroups
            groups={defaultResults}
            onPick={(result) =>
              result.query !== undefined
                ? applyQuery(result.query)
                : onSelect?.(result)
            }
          />
        ) : loading && results.length === 0 ? (
          <Status key="loading">
            {spinner}
            {loadingMessage}
          </Status>
        ) : results.length === 0 ? (
          <Status key="empty">{emptyMessage}</Status>
        ) : (
          <ul className={styles.rows} data-padded="">
            {results.map((result, index) => (
              <li key={result.id} {...itemProps(index)}>
                <button
                  type="button"
                  onClick={() => onSelect?.(result)}
                  className={styles.row}
                >
                  {result.icon || <FileIcon className={styles.muted} />}
                  <ResultText result={result} query={query} />
                  {result.category && (
                    <span className={styles.category}>{result.category}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Reveal>
  )
}

/* -------------------------------------------------------------------------------------------------
 * SearchPanelSuggestions (Contextual)
 * -------------------------------------------------------------------------------------------------*/

interface SearchPanelSuggestionsProps
  extends Omit<React.ComponentProps<"div">, "onSelect"> {
  recent?: SearchResult[]
  trending?: SearchResult[]
  suggested?: SearchResult[]
  labels?: { recent?: string; trending?: string; suggested?: string }
  onSelect?: (result: SearchResult) => void
}

function SearchPanelSuggestions({
  className,
  recent = [],
  trending = [],
  suggested = [],
  labels,
  onSelect,
  ...props
}: SearchPanelSuggestionsProps) {
  const { query } = useSearchPanel()

  const groups = [
    {
      id: "recent",
      label: labels?.recent ?? "Recent",
      icon: <ClockIcon size="xs" />,
      items: recent,
    },
    {
      id: "trending",
      label: labels?.trending ?? "Trending",
      icon: <FlameIcon size="xs" />,
      items: trending,
    },
    {
      id: "suggested",
      label: labels?.suggested ?? "Suggested for you",
      icon: <LightbulbIcon size="xs" />,
      items: suggested,
    },
  ].filter((group) => group.items.length > 0)
  const open = query === "" && groups.length > 0
  let offset = 0

  return (
    <Reveal open={open}>
      <div className={cx(styles.list, className)} {...props}>
        {groups.map((group) => {
          const base = offset
          offset += group.items.length
          return (
            <div key={group.id} className={styles.group}>
              <div className={styles.heading}>
                {group.icon}
                {group.label}
              </div>
              <ul className={styles.rows}>
                {group.items.map((item, index) => (
                  <li key={item.id} {...itemProps(base + index)}>
                    <button
                      type="button"
                      onClick={() => onSelect?.(item)}
                      className={styles.row}
                    >
                      {group.id === "suggested" &&
                        (item.icon || <HashIcon className={styles.muted} />)}
                      {group.id === "suggested" ? (
                        <ResultText result={item} query="" />
                      ) : (
                        <span className={styles.plain}>{item.title}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </Reveal>
  )
}

/* -------------------------------------------------------------------------------------------------
 * SearchPanelFederated (Multi-source)
 * -------------------------------------------------------------------------------------------------*/

interface SearchPanelFederatedProps
  extends Omit<React.ComponentProps<"div">, "onSelect"> {
  sources?: SearchSource[]
  /** Groups shown while the query is empty, the group label is the source name */
  defaultResults?: SearchResultGroup[]
  loading?: boolean
  loadingMessage?: string
  emptyMessage?: string
  noResultsMessage?: string
  onSelect?: (result: SearchResult, source: SearchSource) => void
}

const sourceIcons: Record<string, React.ReactNode> = {
  components: <FolderIcon />,
  docs: <FileIcon />,
  github: <GithubIcon />,
  slack: <MessageIcon />,
}

function SearchPanelFederated({
  className,
  sources = [],
  defaultResults = [],
  loading = false,
  loadingMessage = "Searching across sources...",
  emptyMessage = "No results found",
  noResultsMessage = "No results",
  onSelect,
  ...props
}: SearchPanelFederatedProps) {
  const { query, applyQuery } = useSearchPanel()
  const showDefaults =
    query === "" && defaultResults.some((group) => group.items.length > 0)
  let offset = 0

  return (
    <Reveal open={query !== "" || showDefaults}>
      <div
        className={cx(styles.list, className)}
        data-size="lg"
        aria-busy={loading}
        {...props}
      >
        {showDefaults ? (
          <ResultGroups
            groups={defaultResults}
            onPick={(result, group) =>
              result.query !== undefined
                ? applyQuery(result.query)
                : onSelect?.(result, {
                    id: group.id ?? group.label,
                    name: group.label,
                    icon: group.icon,
                    results: group.items,
                  })
            }
          />
        ) : loading && sources.length === 0 ? (
          <Status key="loading">
            {spinner}
            {loadingMessage}
          </Status>
        ) : sources.length === 0 ? (
          <Status key="empty">{emptyMessage}</Status>
        ) : (
          sources.map((source) => {
            const shown = source.results.slice(0, 3)
            const base = offset
            offset += shown.length
            return (
              <div key={source.id} className={styles.source}>
                <div className={styles.heading}>
                  {source.icon || sourceIcons[source.id] || (
                    <FilterIcon size="xs" />
                  )}
                  {source.name}
                </div>
                {shown.length === 0 ? (
                  <div className={styles.status} data-inline="" data-size="xs">
                    {noResultsMessage}
                  </div>
                ) : (
                  <ul className={styles.rows}>
                    {shown.map((result, index) => (
                      <li key={result.id} {...itemProps(base + index)}>
                        <button
                          type="button"
                          onClick={() => onSelect?.(result, source)}
                          className={styles.row}
                        >
                          <ResultText result={result} query={query} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })
        )}
      </div>
    </Reveal>
  )
}

/* -------------------------------------------------------------------------------------------------
 * SearchPanelCommands (Command Palette)
 * -------------------------------------------------------------------------------------------------*/

interface SearchPanelCommand {
  id: string
  title: string
  description?: string
  icon?: React.ReactNode
  shortcut?: string
  /** Extra words that match the command in a regular search */
  keywords?: string[]
  action: () => void
}

interface SearchPanelCommandsProps
  extends Omit<React.ComponentProps<"div">, "results" | "onSelect"> {
  commands?: SearchPanelCommand[]
  results?: SearchResult[]
  /** Groups shown while the query is empty, commands are added after them */
  defaultResults?: SearchResultGroup[]
  onSelect?: (result: SearchResult) => void
  labels?: {
    /** Text before the ">" key in the footer */
    hint?: string
    /** Text after the ">" key in the footer */
    hintSuffix?: string
    noCommands?: string
    /** Heading of the commands group */
    commands?: string
    navigate?: string
    open?: string
    close?: string
  }
  /** Message for an empty query result, {query} is replaced */
  noResultsMessage?: string
}

function SearchPanelCommands({
  className,
  commands = [],
  results = [],
  defaultResults = [],
  onSelect,
  labels,
  noResultsMessage = 'No results for "{query}"',
  ...props
}: SearchPanelCommandsProps) {
  const { query, setIsOpen, applyQuery } = useSearchPanel()
  const showCommands = query.startsWith(">")
  const cmdQuery = showCommands
    ? query.slice(1).trim().toLowerCase()
    : query.trim().toLowerCase()
  const matchedCommands =
    query === ""
      ? commands
      : commands.filter((cmd) =>
          [cmd.title, cmd.description, ...(cmd.keywords ?? [])].some((value) =>
            value?.toLowerCase().includes(cmdQuery),
          ),
        )
  const shownResults = showCommands || query === "" ? [] : results
  const resultGroups: {
    category?: string
    items: { result: SearchResult; index: number }[]
  }[] = []
  shownResults.forEach((result, index) => {
    const last = resultGroups[resultGroups.length - 1]
    if (last && last.category === result.category) {
      last.items.push({ result, index })
    } else {
      resultGroups.push({
        category: result.category,
        items: [{ result, index }],
      })
    }
  })
  const defaults = query === "" ? defaultResults : []
  const defaultsCount = defaults.reduce(
    (total, group) => total + group.items.length,
    0,
  )
  const hasContent =
    query === "" ? defaultsCount > 0 || matchedCommands.length > 0 : true
  const commandsHeading = (
    <div className={styles.heading} data-command="">
      <CommandIcon size="xs" />
      {labels?.commands ?? "Commands"}
    </div>
  )

  const commandRows = (offset: number) => (
    <ul className={styles.rows}>
      {matchedCommands.map((cmd, index) => (
        <li key={cmd.id} {...itemProps(offset + index)}>
          <button
            type="button"
            onClick={() => {
              cmd.action()
              setIsOpen(false)
            }}
            className={styles.row}
            data-command=""
          >
            {cmd.icon || <CommandIcon className={styles.muted} />}
            <ResultText result={cmd} query={cmdQuery} />
            {cmd.shortcut && <Kbd>{cmd.shortcut}</Kbd>}
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <Reveal open>
      {hasContent && (
        <div className={cx(styles.commandList, className)} {...props}>
          {query === "" && (
            <>
              <ResultGroups
                groups={defaults}
                onPick={(result) => {
                  if (result.query !== undefined) {
                    applyQuery(result.query)
                    return
                  }
                  onSelect?.(result)
                  setIsOpen(false)
                }}
              />
              {matchedCommands.length > 0 && (
                <div
                  className={styles.group}
                  data-compact=""
                  data-plain=""
                  data-divided={defaultsCount > 0 ? "" : undefined}
                >
                  {commandsHeading}
                  {commandRows(defaultsCount)}
                </div>
              )}
            </>
          )}

          {query !== "" && showCommands && (
            <div className={styles.group} data-compact="" data-plain="">
              {matchedCommands.length === 0 ? (
                <p className={styles.status} data-inline="">
                  {labels?.noCommands ?? "No commands found"}
                </p>
              ) : (
                commandRows(0)
              )}
            </div>
          )}

          {query !== "" && !showCommands && (
            <>
              {resultGroups.map((group, groupIndex) => (
                <div
                  key={group.category ?? "results"}
                  className={styles.group}
                  data-compact=""
                  data-plain=""
                  data-divided={groupIndex > 0 ? "" : undefined}
                >
                  {group.category && (
                    <div className={styles.heading} data-command="">
                      {group.category}
                    </div>
                  )}
                  <ul className={styles.rows}>
                    {group.items.map(({ result, index }) => (
                      <li key={result.id} {...itemProps(index)}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelect?.(result)
                            setIsOpen(false)
                          }}
                          className={styles.row}
                          data-command=""
                        >
                          {result.icon || <FileIcon className={styles.muted} />}
                          <ResultText result={result} query={query} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {matchedCommands.length > 0 && (
                <div
                  className={styles.group}
                  data-compact=""
                  data-plain=""
                  data-divided={shownResults.length > 0 ? "" : undefined}
                >
                  {commandsHeading}
                  {commandRows(shownResults.length)}
                </div>
              )}
              {shownResults.length === 0 && matchedCommands.length === 0 && (
                <Status key="empty">
                  {noResultsMessage.replace("{query}", query)}
                </Status>
              )}
            </>
          )}
        </div>
      )}
      <div className={styles.footer}>
        <div className={styles.hints}>
          <span className={styles.hint}>
            <KbdGroup>
              <Kbd>
                <KbdArrowUpIcon />
              </Kbd>
              <Kbd>
                <KbdArrowDownIcon />
              </Kbd>
            </KbdGroup>
            {labels?.navigate ?? "select"}
          </span>
          <span className={styles.hint}>
            <Kbd>
              <KbdEnterIcon />
            </Kbd>
            {labels?.open ?? "open"}
          </span>
        </div>
        <span className={styles.hint}>
          <Kbd>Esc</Kbd>
          {labels?.close ?? "close"}
        </span>
      </div>
    </Reveal>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Exports
 * -------------------------------------------------------------------------------------------------*/

export {
  SearchPanel,
  SearchPanelResults,
  SearchPanelSuggestions,
  SearchPanelFederated,
  SearchPanelCommands,
  useSearchPanel,
  searchPanelVariants,
  type SearchPanelProps,
  type SearchPanelResultsProps,
  type SearchPanelSuggestionsProps,
  type SearchPanelFederatedProps,
  type SearchPanelCommandsProps,
  type SearchPanelCommand,
}
