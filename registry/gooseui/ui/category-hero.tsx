"use client"

import { type ReactNode, useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { cn } from "@/lib/utils"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/gooseui/ui/toggle-group"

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
      className={cn("@container w-full", className)}
    >
      <style href="gooseui-category-hero" precedence="default">
        {styles}
      </style>
      <div
        className={"goose-ch-stage"}
        data-art={items.some((item) => item.art != null)}
        style={{ backgroundColor: current.color, color: current.ink }}
      >
        <div className={"grid"}>
          <div className={"goose-ch-pattern"} aria-hidden="true">
            {current.pattern}
          </div>
          <div
            ref={copy}
            className={"goose-ch-copy"}
            aria-live="polite"
            aria-atomic="true"
          >
            {items.map((item) => (
              <h2
                key={item.id}
                className={"goose-ch-title"}
                style={{ visibility: item === current ? "visible" : "hidden" }}
              >
                {item.title}
              </h2>
            ))}
            {items.map((item) => (
              <p
                key={item.id}
                className={"goose-ch-description"}
                style={{ visibility: item === current ? "visible" : "hidden" }}
              >
                {item.description}
              </p>
            ))}
          </div>
          <div
            className={"goose-ch-art"}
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
          className={"goose-ch-group"}
          aria-label={label}
          value={current.id}
          onValueChange={select}
        >
          {items.map((item) => (
            <ToggleGroupItem
              key={item.id}
              value={item.id}
              onClick={item === current ? cancelPending : undefined}
              className={"goose-ch-item"}
            >
              <span>{item.label}</span>
              {item.count != null && (
                <span className={"tabular-nums opacity-80"}>{item.count}</span>
              )}
            </ToggleGroupItem>
          ))}
          <div
            aria-hidden="true"
            ref={highlight}
            className={"goose-ch-highlight"}
          >
            {items.map((item) => (
              <span key={item.id} className={"goose-ch-item"}>
                <span>{item.label}</span>
                {item.count != null && (
                  <span className={"tabular-nums opacity-80"}>
                    {item.count}
                  </span>
                )}
              </span>
            ))}
          </div>
        </ToggleGroup>
      </div>
    </section>
  )
}

const styles = `

.goose-ch-stage {
  --pad: clamp(1.125rem, 3.6cqi, 2.75rem);
  --control-height: 2.375rem;
  --radius: 2rem;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  color: var(--foreground);
  background: var(--muted);
  border: .125rem solid currentColor;
  border-radius: 1.5rem;
  padding: clamp(1.5rem, 5cqi, 3.5rem) var(--pad);
  transition: background-color .32s ease, color .25s ease;
}

.goose-ch-pattern {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: .055;
  z-index: -1;
}
.goose-ch-copy { display: grid; inline-size: 62%; row-gap: 1rem; overflow-wrap: anywhere; }
.goose-ch-title {
  grid-area: 1 / 1;
  align-self: center;
  font: inherit;
  font-weight: 650;
  font-size: clamp(1.25rem, 4.25cqi, 3rem);
  letter-spacing: -.04em;
  line-height: 1.15;
  text-wrap: balance;
  margin: 0;
}
.goose-ch-description {
  grid-area: 2 / 1;
  margin: 0;
  font-size: clamp(.9375rem, 1.6cqi, 1.125rem);
  line-height: 1.55;
}
.goose-ch-art {
  display: grid;
  place-items: center;
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  inline-size: 32%;
  pointer-events: none;
}
.goose-ch-art[data-align="top"] { align-items: start; }
.goose-ch-art > *, .goose-ch-art img { inline-size: 100%; max-block-size: 100%; min-block-size: 0; object-fit: contain; object-position: center; }
.goose-ch-art[data-align="top"] img { object-position: center top; }
.goose-ch-stage .goose-ch-group {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  inline-size: 62%;
  margin-block-start: 1.75rem;
}
.goose-ch-stage .goose-ch-group .goose-ch-item {
  inline-size: 100%;
  min-block-size: var(--control-height);
  block-size: auto;
  white-space: normal;
  overflow-wrap: anywhere;
  cursor: pointer;
  padding: .375rem .5rem;
  gap: .375rem;
  background: var(--background);
  color: var(--foreground);
  border: .125rem solid var(--foreground);
  border-radius: var(--radius);
  font-size: .875rem;
  line-height: 1.25;
  transition: none;
}
.goose-ch-stage .goose-ch-group .goose-ch-item input { cursor: pointer; }
.goose-ch-stage .goose-ch-group .goose-ch-item:hover { background: var(--muted); color: var(--foreground); }
.goose-ch-stage .goose-ch-group .goose-ch-item:has(:checked) { background: var(--foreground); color: var(--background); }
.goose-ch-stage .goose-ch-group .goose-ch-item:has(:focus-visible) { outline: .1875rem solid var(--foreground); outline-offset: .125rem; }

.goose-ch-stage .goose-ch-group { position: relative; }
.goose-ch-highlight {
  position: absolute;
  inset: 0;
  display: none;
  grid-template-columns: inherit;
  gap: inherit;
  background: var(--foreground);
  color: var(--background);
  pointer-events: none;
  z-index: 1;
}
.goose-ch-group[data-sliding] .goose-ch-highlight { display: grid; }
.goose-ch-stage .goose-ch-group[data-sliding] .goose-ch-item:has(:checked) {
  background: var(--background);
  color: var(--foreground);
}
.goose-ch-stage .goose-ch-group .goose-ch-highlight .goose-ch-item {
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border-color: transparent;
  color: inherit;
  font-weight: 500;
  cursor: inherit;
}
@container (min-width: 35rem) {
  .goose-ch-stage .goose-ch-group { grid-template-columns: repeat(auto-fit, minmax(max(22%, 6rem), 1fr)); }
}
@container (max-width: 46rem) {
  .goose-ch-copy, .goose-ch-stage .goose-ch-group { inline-size: 100%; }
  .goose-ch-title { inline-size: 70%; min-block-size: 24cqi; display: grid; align-content: center; font-size: clamp(1.125rem,5.6cqi,2rem); }
  .goose-ch-art { inline-size: 26%; inset-inline-end: var(--pad); inset-block: clamp(1.5rem, 5cqi, 3.5rem) auto; block-size: 24cqi; }
  .goose-ch-art[data-align="top"] { inset-block-start: 0; block-size: 32cqi; }
  .goose-ch-stage .goose-ch-group { margin-block-start: 1.25rem; }
}
@container (min-width: 46rem) and (max-width: 56rem) {
  .goose-ch-stage .goose-ch-group .goose-ch-item { padding-inline: .25rem; font-size: .8125rem; gap: .25rem; }
}
.goose-ch-stage[data-art=false] .goose-ch-copy, .goose-ch-stage[data-art=false] .goose-ch-title, .goose-ch-stage[data-art=false] .goose-ch-group { inline-size: 100%; min-block-size: 0; }
@media (prefers-reduced-motion: reduce) {
  .goose-ch-stage, .goose-ch-stage .goose-ch-group .goose-ch-item { transition: none; }
}
`
