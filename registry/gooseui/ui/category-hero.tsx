"use client"

import { type ReactNode, useRef, useState } from "react"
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
  const active = useRef<ViewTransition | null>(null)
  if (!current) return null

  function select(id: string) {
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
    active.current?.skipTransition()
    if (el.startViewTransition) {
      active.current = el.startViewTransition(render)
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
              className={"goose-ch-item"}
            >
              <span>{item.label}</span>
              {item.count != null && (
                <span className={"tabular-nums opacity-80"}>{item.count}</span>
              )}
            </ToggleGroupItem>
          ))}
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
  transition: background-color .18s ease, color .18s ease;
}
.goose-ch-stage .goose-ch-group .goose-ch-item input { cursor: pointer; }
.goose-ch-stage .goose-ch-group .goose-ch-item:hover { background: var(--muted); color: var(--foreground); }
.goose-ch-stage .goose-ch-group .goose-ch-item:has(:checked) { background: var(--foreground); color: var(--background); }
.goose-ch-stage .goose-ch-group .goose-ch-item:has(:focus-visible) { outline: .1875rem solid var(--foreground); outline-offset: .125rem; }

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
