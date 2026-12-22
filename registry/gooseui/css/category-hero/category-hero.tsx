"use client"

import { type ReactNode, useRef, useState } from "react"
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
  const panel = useRef<HTMLDivElement>(null)
  const active = useRef<ViewTransition | null>(null)
  if (!current) return null

  function select(id: string) {
    if (id === current.id) return
    const update = () => {
      if (value === undefined) setSelected(id)
      onValueChange?.(id)
    }
    const el = panel.current
    if (
      !el ||
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      update()
      return
    }
    // Capture the rounded, clipped stage so artwork stays inside its frame.
    active.current?.skipTransition()
    el.style.viewTransitionName = "goose-category-panel"
    const transition = document.startViewTransition(() => flushSync(update))
    active.current = transition
    transition.finished.finally(() => {
      if (active.current !== transition) return
      active.current = null
      el.style.removeProperty("view-transition-name")
    })
  }
  return (
    <section
      data-slot="category-hero"
      data-value={current.id}
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <div
        className={styles.stage}
        ref={panel}
        data-art={items.some((item) => item.art != null)}
        style={{ backgroundColor: current.color, color: current.ink }}
      >
        <div className={styles.panel}>
          <div className={styles.pattern} aria-hidden="true">
            {current.pattern}
          </div>
          <div className={styles.copy} aria-live="polite" aria-atomic="true">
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
              className={styles.item}
            >
              <span>{item.label}</span>
              {item.count != null && (
                <span className={styles.count}>{item.count}</span>
              )}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </section>
  )
}
