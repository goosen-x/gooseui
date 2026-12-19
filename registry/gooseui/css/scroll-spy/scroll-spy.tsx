"use client"

import {
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useState,
} from "react"
import styles from "./scroll-spy.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { useScrollSpy } from "@/registry/gooseui/hooks/use-scroll-spy"

export type ScrollSpyItem = {
  id: string
  label: string
  icon: ReactNode
}

export type ScrollSpyProps = Omit<ComponentProps<"nav">, "children"> & {
  items: ScrollSpyItem[]
  /** Scroll distance in pixels after which the panel appears. */
  showAfter?: number
  /** Which edge the panel sticks to. */
  side?: "left" | "right"
  /** Use `position: fixed`. Set to false to place the panel inside a relative parent. */
  fixed?: boolean
  /** Scroll container. Defaults to the window. */
  root?: HTMLElement | null | RefObject<HTMLElement | null>
  /** Activation line and scroll offset in pixels, measured from the top of the root. */
  offset?: number
  labels?: { nav?: string }
  onNavigate?: (id: string) => void
}

function resolveEl(
  value: HTMLElement | null | undefined | RefObject<HTMLElement | null>,
): HTMLElement | null {
  if (!value) return null
  if (value instanceof HTMLElement) return value
  return value.current
}

export function ScrollSpy({
  items,
  showAfter = 200,
  side = "left",
  fixed = true,
  root,
  offset = 200,
  labels,
  onNavigate,
  className,
  ...props
}: ScrollSpyProps) {
  const ids = useMemo(() => items.map((i) => i.id), [items])
  const activeId = useScrollSpy(ids, { root, offset })
  const [visible, setVisible] = useState(showAfter <= 0)

  // The panel appears once the page is scrolled past `showAfter`.
  // The state flips only when the threshold is crossed, so scrolling does not re-render.
  useEffect(() => {
    if (showAfter <= 0) {
      setVisible(true)
      return
    }
    const rootEl = resolveEl(root)
    const target: HTMLElement | Window = rootEl ?? window
    const read = () =>
      setVisible((rootEl ? rootEl.scrollTop : window.scrollY) > showAfter)
    read()
    target.addEventListener("scroll", read, { passive: true })
    return () => target.removeEventListener("scroll", read)
  }, [root, showAfter])

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id)
    // Without the section, or with a modifier key, the plain link does its job
    if (
      !el ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return
    }
    event.preventDefault()
    const behavior: ScrollBehavior = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches
      ? "auto"
      : "smooth"
    const rootEl = resolveEl(root)
    if (rootEl) {
      const top =
        el.getBoundingClientRect().top -
        rootEl.getBoundingClientRect().top +
        rootEl.scrollTop -
        offset +
        1
      rootEl.scrollTo({ top, behavior })
    } else {
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - offset + 1,
        behavior,
      })
    }
    // Move focus for keyboard and screen reader users without a jump
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1")
    el.focus({ preventScroll: true })
    onNavigate?.(id)
  }

  return (
    <nav
      aria-label={labels?.nav ?? "Page sections"}
      data-visible={visible || undefined}
      {...props}
      data-slot="scroll-spy"
      data-side={side}
      data-fixed={fixed || undefined}
      className={cx(styles.nav, className)}
    >
      <ul className={styles.list}>
        {items.map((item) => {
          const active = item.id === activeId
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(event) => go(event, item.id)}
                aria-current={active ? "location" : undefined}
                title={item.label}
                className={styles.link}
              >
                <span aria-hidden className={styles.icon}>
                  {item.icon}
                </span>
                <span className={styles.label}>{item.label}</span>
                <span aria-hidden className={styles.dotBox}>
                  <span className={styles.dot} />
                  {active && <span className={styles.ring} />}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
