"use client"

import { type ReactNode, useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ToggleGroup, ToggleGroupItem } from "../toggle-group/toggle-group"
import styles from "./category-hero.module.css"

export type HeroCategory = {
  id: string
  label: string
  title: string
  description: string
  count?: number
  color?: string
  ink?: string
  art?: ReactNode
  pattern?: ReactNode
  align?: "center" | "top"
}

export interface CategoryHeroProps {
  items: readonly HeroCategory[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  label?: string
  className?: string
}

export function CategoryHero({
  items,
  value,
  defaultValue,
  onValueChange,
  label = "Categories",
  className,
}: CategoryHeroProps) {
  const [selected, setSelected] = useState(defaultValue)
  const current =
    items.find((item) => item.id === (value ?? selected)) ?? items[0]
  const copy = useRef<
    HTMLDivElement & {
      startViewTransition?: (update: () => void) => ViewTransition
    }
  >(null)
  const art = useRef<HTMLDivElement>(null)
  const pending = useRef<ViewTransition | null>(null)
  const highlight = useRef<HTMLDivElement>(null)
  const previous = useRef<HTMLElement | null>(null)
  const motion = useRef<Animation | null>(null)
  useLayoutEffect(() => {
    const layer = highlight.current
    const group = layer?.parentElement
    const next = group?.querySelector("input:checked")?.closest("label")
    const old = previous.current
    previous.current = next ?? null
    if (
      !layer ||
      !group ||
      !next ||
      !old ||
      !group.contains(old) ||
      old === next
    )
      return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const bounds = group.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    function mask(element: HTMLElement) {
      const cell = element.getBoundingClientRect()
      const top = (100 * (cell.top - bounds.top)) / bounds.height
      const right = (100 * (bounds.right - cell.right)) / bounds.width
      const bottom = (100 * (bounds.bottom - cell.bottom)) / bounds.height
      const left = (100 * (cell.left - bounds.left)) / bounds.width
      return `inset(${top}% ${right}% ${bottom}% ${left}% round 2rem)`
    }
    const from = motion.current ? getComputedStyle(layer).clipPath : mask(old)
    motion.current?.cancel()
    group.dataset.sliding = ""
    const slide = layer.animate(
      [{ clipPath: from }, { clipPath: mask(next) }],
      {
        duration: 320,
        easing: "cubic-bezier(.22,.8,.24,1)",
        fill: "both",
      },
    )
    motion.current = slide
    slide.onfinish = () => {
      if (motion.current !== slide) return
      motion.current = null
      delete group.dataset.sliding
      slide.cancel()
    }
  }, [current?.id])
  if (!current) return null

  // A checked radio emits a click but no change when the user returns to it.
  function cancelPending() {
    const transition = pending.current
    pending.current = null
    transition?.skipTransition()
  }

  function select(id: string) {
    cancelPending()
    if (id === current.id) return
    const update = () => {
      if (value === undefined) setSelected(id)
      onValueChange?.(id)
    }
    const el = copy.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update()
      return
    }
    // A document snapshot would intercept clicks on the category controls.
    const render = () => {
      flushSync(update)
      art.current?.animate([{ opacity: 0 }, { opacity: 1 }], 240)
    }
    if (el.startViewTransition) {
      const transition = el.startViewTransition(() => {
        // Skipping a transition still runs its update callback.
        if (pending.current !== transition) return
        pending.current = null
        render()
      })
      // Cancelling before the first frame rejects ready, even for an intentional skip.
      transition.ready.catch((error) => {
        if (error.name !== "AbortError") throw error
      })
      pending.current = transition
    } else {
      render()
      el.animate([{ opacity: 0 }, { opacity: 1 }], 200)
    }
  }
  return (
    <section
      data-slot="category-hero"
      data-value={current.id}
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <div
        className={styles.stage}
        data-art={items.some((item) => item.art != null)}
        style={{ backgroundColor: current.color, color: current.ink }}
      >
        <div className={styles.panel}>
          <div className={styles.pattern} aria-hidden="true">
            {current.pattern}
          </div>
          <div
            ref={copy}
            className={styles.copy}
            aria-live="polite"
            aria-atomic="true"
          >
            {items.map((item) => (
              <h2
                key={item.id}
                className={styles.title}
                style={{ visibility: item === current ? "visible" : "hidden" }}
              >
                {item.title}
              </h2>
            ))}
            {items.map((item) => (
              <p
                key={item.id}
                className={styles.description}
                style={{ visibility: item === current ? "visible" : "hidden" }}
              >
                {item.description}
              </p>
            ))}
          </div>
          <div
            className={styles.art}
            ref={art}
            data-align={current.align}
            aria-hidden="true"
          >
            {current.art}
          </div>
        </div>
        <ToggleGroup
          type="single"
          variant="ghost"
          spacing={2}
          className={styles.group}
          aria-label={label}
          value={current.id}
          onValueChange={select}
        >
          {items.map((item) => (
            <ToggleGroupItem
              key={item.id}
              value={item.id}
              onClick={item === current ? cancelPending : undefined}
              className={styles.item}
            >
              <span>{item.label}</span>
              {item.count != null && (
                <span className={styles.count}>{item.count}</span>
              )}
            </ToggleGroupItem>
          ))}
          <div aria-hidden="true" ref={highlight} className={styles.highlight}>
            {items.map((item) => (
              <span key={item.id} className={styles.item}>
                <span>{item.label}</span>
                {item.count != null && (
                  <span className={styles.count}>{item.count}</span>
                )}
              </span>
            ))}
          </div>
        </ToggleGroup>
      </div>
    </section>
  )
}
