"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface LanguageOption {
  /** Language code (BCP 47), for example "en" or "pt-BR" */
  code: string
  /** Name shown in the menu, in its own language: "Deutsch" */
  label: string
  /** Second line under the name, for example the name in English */
  description?: string
  /** Link to the same page in this language. Works without JavaScript */
  href?: string
  /** Flag or any other mark shown before the name */
  flag?: React.ReactNode
}

export interface LanguageSwitcherProps {
  /** Languages offered in the menu */
  languages: LanguageOption[]
  /** Code of the current language (controlled) */
  value?: string
  /** Code of the language selected on mount (uncontrolled) */
  defaultValue?: string
  /** Called on choice. For items with `href` it replaces the page load */
  onValueChange?: (code: string) => void
  /** Open state of the menu (controlled) */
  open?: boolean
  /** Menu open on mount (uncontrolled) */
  defaultOpen?: boolean
  /** Called when the menu opens or closes */
  onOpenChange?: (open: boolean) => void
  /** Accessible texts. `language` names the trigger and the menu */
  labels?: { language?: string }
  /** Height and text size of the trigger. Default `default` */
  size?: "sm" | "default" | "lg"
  /** `button` is compact (header), `select` is full width (forms, mobile menu) */
  variant?: "button" | "select"
  /** Show the language code on the trigger. Default: true for `button` */
  showCode?: boolean
  /** Show the language name on the trigger. Default: true for `select` */
  showLabel?: boolean
  /** Horizontal alignment of the menu to the trigger. Default `end` */
  align?: "start" | "center" | "end"
  /** Opens the menu below or above the trigger. Default `bottom` */
  side?: "top" | "bottom"
  /** Classes for the trigger button */
  className?: string
  /** Classes for the menu panel */
  menuClassName?: string
}

const sizes = {
  sm: "h-8 gap-1.5 px-2.5 text-xs",
  default: "h-9 gap-2 px-3 text-sm",
  lg: "h-11 gap-2.5 px-4 text-base",
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  )
}

/**
 * Language menu for a site header or a settings form. Keyboard: arrows,
 * Home/End, type-ahead, Enter/Space to pick, Escape to close. Items with
 * `href` are real links with `hreflang`, so switching works without JS.
 */
function LanguageSwitcher({
  languages,
  value: valueProp,
  defaultValue,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  labels,
  size = "default",
  variant = "button",
  showCode,
  showLabel,
  align = "end",
  side = "bottom",
  className,
  menuClassName,
}: LanguageSwitcherProps) {
  const [innerValue, setInnerValue] = React.useState(
    defaultValue ?? languages[0]?.code ?? "",
  )
  const value = valueProp ?? innerValue
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen)
  const open = openProp ?? innerOpen

  const isSelect = variant === "select"
  const withCode = showCode ?? !isSelect
  const withLabel = showLabel ?? isSelect
  const current = languages.find((language) => language.code === value)
  const ariaLabel = labels?.language ?? "Language"

  const id = React.useId()
  const menuId = `${id}-menu`
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const itemRefs = React.useRef<(HTMLElement | null)[]>([])
  const typed = React.useRef({ text: "", at: 0 })

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInnerOpen(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange],
  )

  const focusItem = (index: number) => {
    const count = languages.length
    if (!count) return
    itemRefs.current[(index + count) % count]?.focus()
  }

  const openAndFocus = (index: number) => {
    setOpen(true)
    // Items become focusable once the menu is visible
    requestAnimationFrame(() => focusItem(index))
  }

  const close = (restoreFocus: boolean) => {
    setOpen(false)
    if (restoreFocus) triggerRef.current?.focus()
  }

  const select = (code: string) => {
    if (code !== value) {
      if (valueProp === undefined) setInnerValue(code)
      onValueChange?.(code)
    }
    close(true)
  }

  // Close on a click outside
  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open, setOpen])

  const currentIndex = Math.max(
    languages.findIndex((language) => language.code === value),
    0,
  )

  const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      openAndFocus(currentIndex)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      openAndFocus(languages.length - 1)
    }
  }

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = itemRefs.current.findIndex(
      (item) => item === document.activeElement,
    )
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault()
        focusItem(index + 1)
        return
      case "ArrowUp":
        event.preventDefault()
        focusItem(index - 1)
        return
      case "Home":
        event.preventDefault()
        focusItem(0)
        return
      case "End":
        event.preventDefault()
        focusItem(languages.length - 1)
        return
      case "Escape":
        event.preventDefault()
        close(true)
        return
      case "Tab":
        setOpen(false)
        return
    }
    // Type-ahead: jump to the first language whose name starts with the typed text
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now()
      const text =
        (now - typed.current.at > 600 ? "" : typed.current.text) +
        event.key.toLowerCase()
      typed.current = { text, at: now }
      const match = languages.findIndex((language) =>
        language.label.toLowerCase().startsWith(text),
      )
      if (match >= 0) focusItem(match)
    }
  }

  return (
    <div
      ref={rootRef}
      data-slot="language-switcher"
      data-state={open ? "open" : "closed"}
      className={cn("relative", isSelect ? "flex w-full" : "inline-flex")}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${ariaLabel}: ${current?.label ?? value}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          "group/trigger inline-flex cursor-pointer select-none items-center rounded-lg border border-border bg-background font-medium text-foreground shadow-xs outline-none transition-[color,background-color,box-shadow,transform]",
          "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]",
          open && "bg-muted",
          sizes[size],
          isSelect && "w-full justify-between",
          className,
        )}
      >
        <span className="flex min-w-0 items-center gap-[inherit]">
          {current?.flag ? (
            <span aria-hidden="true" className="flex shrink-0 items-center leading-none">
              {current.flag}
            </span>
          ) : (
            <GlobeIcon className="size-4 shrink-0 text-muted-foreground" />
          )}
          {withLabel && <span className="truncate">{current?.label ?? value}</span>}
          {withCode && (
            <span className={cn("uppercase tabular-nums", withLabel && "text-muted-foreground")}>
              {value}
            </span>
          )}
        </span>
        <svg
          viewBox="0 0 24 24"
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
          aria-hidden="true"
          {...stroke}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div
        id={menuId}
        role="menu"
        aria-label={ariaLabel}
        onKeyDown={onMenuKeyDown}
        className={cn(
          "absolute z-50 max-h-[min(26rem,70vh)] overflow-y-auto rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none",
          "transition-[opacity,transform,visibility] duration-150 ease-out motion-reduce:transition-none",
          side === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
          isSelect
            ? "inset-x-0"
            : cn(
                "w-max min-w-52",
                align === "start" && "left-0",
                align === "end" && "right-0",
                align === "center" && "left-1/2 -translate-x-1/2",
              ),
          side === "bottom" ? "origin-top" : "origin-bottom",
          open
            ? "visible scale-100 opacity-100"
            : cn(
                "invisible pointer-events-none scale-95 opacity-0",
                side === "bottom" ? "-translate-y-1" : "translate-y-1",
              ),
          menuClassName,
        )}
      >
        {languages.map((language, index) => {
          const active = language.code === value
          const itemClass = cn(
            "group/item flex w-full cursor-pointer select-none items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm text-popover-foreground no-underline outline-none transition-colors",
            "hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            active && "bg-primary/10",
          )
          const content = (
            <>
              {language.flag && (
                <span aria-hidden="true" className="flex shrink-0 items-center text-lg leading-none">
                  {language.flag}
                </span>
              )}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={cn("truncate", active && "font-medium")}>
                  {language.label}
                </span>
                {language.description && (
                  <span className="truncate text-xs text-muted-foreground">
                    {language.description}
                  </span>
                )}
              </span>
              <svg
                viewBox="0 0 24 24"
                className={cn(
                  "size-4 shrink-0 text-primary transition-[opacity,transform] duration-200",
                  active ? "scale-100 opacity-100" : "scale-50 opacity-0",
                )}
                aria-hidden="true"
                {...stroke}
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </>
          )
          const common = {
            ref: (node: HTMLElement | null) => {
              itemRefs.current[index] = node
            },
            role: "menuitemradio",
            "aria-checked": active,
            lang: language.code,
            tabIndex: -1,
            className: itemClass,
          }
          if (language.href !== undefined) {
            return (
              <a
                key={language.code}
                {...common}
                href={language.href}
                hrefLang={language.code}
                onKeyDown={(event) => {
                  // Space activates buttons but not links
                  if (event.key === " ") {
                    event.preventDefault()
                    event.currentTarget.click()
                  }
                }}
                onClick={(event) => {
                  if (
                    !onValueChange ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0
                  )
                    return
                  event.preventDefault()
                  select(language.code)
                }}
              >
                {content}
              </a>
            )
          }
          return (
            <button
              key={language.code}
              type="button"
              {...common}
              onClick={() => select(language.code)}
            >
              {content}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export { LanguageSwitcher }
