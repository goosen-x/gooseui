"use client"

import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  GalleryHorizontal,
  GripVertical,
  type Layers,
  LayoutTemplate,
  MapPin,
  MessageCircle,
  PanelBottom,
  PanelTop,
  Plus,
  Rows3,
  TableProperties,
  Type,
} from "lucide-react"
import { useState } from "react"
import type { SiteDocument, SiteSection } from "@/lib/builder/document"
import type { Change } from "@/lib/builder/operations"
import { Button } from "@/registry/gooseui/ui/button"
import s from "./editor.module.css"
import { additions, categoryLabel, kind, nextId, sectionName } from "./model"

type Props = {
  doc: SiteDocument
  selected: string
  ru: boolean
  select: (id: string) => void
  change: (change: Change, id: string) => void
}
function icon(section: SiteSection) {
  const icons: Record<string, typeof Layers> = {
    header: PanelTop,
    hero: LayoutTemplate,
    footer: PanelBottom,
    gallery: GalleryHorizontal,
    prices: TableProperties,
    faq: MessageCircle,
    story: Type,
    locations: MapPin,
  }
  return icons[kind(section)] ?? Rows3
}
export function SectionList({ doc, selected, ru, select, change }: Props) {
  const [adding, setAdding] = useState(false)
  const [position, mark] = useState<string>()
  const { sections } = doc.pages[0]
  function move(id: string, to: number) {
    const index = sections.findIndex((row) => row.id === id)
    if (
      index < 1 ||
      index >= sections.length - 1 ||
      to < 1 ||
      to >= sections.length - 1 ||
      to === index
    )
      return
    const focused = document.activeElement
    change(
      { type: "move", id, before: sections[to + (to > index ? 1 : 0)].id },
      id,
    )
    requestAnimationFrame(() => {
      if (
        focused instanceof HTMLButtonElement &&
        focused.closest("li")?.dataset.sectionId === id &&
        !focused.disabled
      )
        focused.focus()
      else document.getElementById("pick-" + id)?.focus()
    })
  }
  return (
    <div className={s.outline}>
      <div className={s.row}>
        <h2>{ru ? "Секции" : "Sections"}</h2>
        <span className={s.muted}>{sections.length}</span>
      </div>
      <ol className={s.rows}>
        {sections.map((section, i) => {
          const { id } = section
          const active = selected === id
          const movable = i > 0 && i < sections.length - 1
          const Icon = icon(section)
          const content = doc.content[section.contentId] as { title?: string }
          const label = sectionName(section, ru)
          return (
            <li
              key={id}
              data-section-id={id}
              data-current={active}
              data-target={position === id}
              draggable={movable}
              onDragStart={(e) => {
                e.dataTransfer.setData("application/x-goose-section", id)
                e.dataTransfer.effectAllowed = "move"
              }}
              onDragOver={(e) => {
                if (
                  movable &&
                  e.dataTransfer.types.includes("application/x-goose-section")
                ) {
                  e.preventDefault()
                  mark(id)
                }
              }}
              onDragEnd={() => mark(undefined)}
              onDrop={(e) => {
                e.preventDefault()
                mark(undefined)
                move(e.dataTransfer.getData("application/x-goose-section"), i)
              }}
            >
              <Button
                id={"pick-" + id}
                variant="ghost"
                className={s.pick}
                aria-pressed={active}
                onClick={() => select(id)}
              >
                <Icon aria-hidden />
                <span>
                  {label}
                  {content.title && <small>{content.title}</small>}
                </span>
              </Button>
              {movable && active ? (
                <div className={s.tools}>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={i === 1}
                    aria-label={ru ? "Переместить выше" : "Move up"}
                    onClick={() => move(id, i - 1)}
                  >
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={i === sections.length - 2}
                    aria-label={ru ? "Переместить ниже" : "Move down"}
                    onClick={() => move(id, i + 1)}
                  >
                    <ArrowDown aria-hidden />
                  </Button>
                </div>
              ) : movable ? (
                <GripVertical className={s.grip} aria-hidden />
              ) : null}
            </li>
          )
        })}
      </ol>
      <Button
        variant="outline"
        aria-expanded={adding}
        onClick={() => setAdding(!adding)}
      >
        <Plus aria-hidden />
        {ru ? "Добавить секцию" : "Add section"}
      </Button>
      {adding && (
        <div className={s.choices}>
          {additions(doc.locale === "ru").map(
            ({ category, variant, content }) => (
              <Button
                variant="ghost"
                key={variant}
                onClick={() => {
                  const id = nextId(doc, category)
                  change({ type: "add", id, variant, content }, id)
                  setAdding(false)
                }}
              >
                {categoryLabel(category, ru)}
                <ChevronRight aria-hidden />
              </Button>
            ),
          )}
        </div>
      )}
    </div>
  )
}
