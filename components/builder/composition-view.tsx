"use client"

import { ArrowRight, Check, Minus } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import {
  analyzeComposition,
  type CompositionDocument,
  type CompositionItem,
  type Layout,
} from "@/lib/blocks/composition"
import { readCell } from "@/lib/blocks/contracts/composition"
import { Button } from "@/registry/gooseui/ui/button"
import { Card } from "@/registry/gooseui/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/gooseui/ui/table"
import s from "./site.module.css"

const words = {
  ru: {
    price: "Цена",
    feature: "Условие",
    description: "Описание",
    yes: "Да",
    no: "Нет",
    na: "Не применимо",
    unknown: "Уточняется",
    shared: "Во всех вариантах: ",
    left: "Прокрутить влево",
    right: "Прокрутить вправо",
  },
  en: {
    price: "Price",
    feature: "Feature",
    description: "Description",
    yes: "Yes",
    no: "No",
    na: "Not applicable",
    unknown: "To be confirmed",
    shared: "Every option: ",
    left: "Scroll left",
    right: "Scroll right",
  },
}

/** Draws the layout picked by the core for the actual width of the container. */
export function CompositionView({
  doc,
  locale,
  layoutNote,
}: {
  layoutNote?: (layout: Layout) => React.ReactNode
  doc: CompositionDocument
  locale: "ru" | "en"
}) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState<number>()
  useEffect(() => {
    const element = box.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width) || undefined),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const result = analyzeComposition(doc, { width })
  const best = result.ok ? result.candidates[0] : undefined
  if (!result.ok || !best) return null
  const t = words[locale]
  const { shared, separate } = result.facts
  const { items, attributes } = result.document
  const label = (id: string) => attributes?.find((a) => a.id === id)?.label
  const priced = items.some((item) => item.price)

  const cell = (item: CompositionItem, id: string) => {
    const value = readCell(item, id)
    switch (value?.state) {
      case "known":
        return value.text
      case "yes":
        return <Check className={s.yes} aria-label={t.yes} role="img" />
      case "no":
        return <Minus className={s.no} aria-label={t.no} role="img" />
      case "not_applicable":
        return t.na
      default:
        return t.unknown
    }
  }
  const action = (item: CompositionItem) => {
    if (!item.action) return null
    const { href, sectionId } = item.action
    return (
      <Button asChild variant="outline" className={s.action}>
        <a
          href={href ?? "#" + sectionId}
          aria-label={item.action.label + ": " + item.title}
          data-topic={item.title}
        >
          {item.action.label}
          <ArrowRight aria-hidden />
        </a>
      </Button>
    )
  }
  const body = (item: CompositionItem) => (
    <>
      {item.image && (
        <img
          className={s.photo}
          src={item.image.src}
          alt={item.image.alt}
          loading="lazy"
        />
      )}
      <h3>{item.title}</h3>
      {item.price && <p className={s.price}>{item.price}</p>}
      {item.description && <p className={s.muted}>{item.description}</p>}
      {separate.length > 0 && (
        <dl>
          {separate.map((id) => (
            <div key={id}>
              <dt>{label(id)}</dt>
              <dd>{cell(item, id)}</dd>
            </div>
          ))}
        </dl>
      )}
      {action(item)}
    </>
  )
  const group = (
    key: string,
    title: string | undefined,
    value: (item: CompositionItem) => React.ReactNode,
  ) => (
    <section key={key}>
      <h3>{title}</h3>
      <dl>
        {items.map((item) => (
          <div key={item.id}>
            <dt>{item.title}</dt>
            <dd>{value(item)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )

  function view() {
    if (!best) return null
    if (best.layout === "table" && best.presentation === "grouped")
      return (
        <div className={s.grouped}>
          {priced && group("price", t.price, (i) => i.price ?? t.unknown)}
          {items.some((i) => i.description) &&
            group("description", t.description, (i) => i.description ?? "—")}
          {separate.map((id) => group(id, label(id), (i) => cell(i, id)))}
          {items.some((item) => item.action) && (
            <div className={s.actions}>
              {items.map((item) => (
                <div key={item.id}>
                  <span>{item.title}</span>
                  {action(item)}
                </div>
              ))}
            </div>
          )}
        </div>
      )
    if (best.layout === "table")
      return (
        <Table
          aria-label={doc.title}
          scrollLeftLabel={t.left}
          scrollRightLabel={t.right}
        >
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{t.feature}</TableHead>
              {items.map((item) => (
                <TableHead key={item.id} scope="col" className={s.column}>
                  <strong>{item.title}</strong>
                  {priced && <span>{item.price ?? t.unknown}</span>}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.some((i) => i.description) && (
              <TableRow>
                <TableHead scope="row">{t.description}</TableHead>
                {items.map((i) => (
                  <TableCell key={i.id}>{i.description ?? "—"}</TableCell>
                ))}
              </TableRow>
            )}
            {separate.map((id) => (
              <TableRow key={id}>
                <TableHead scope="row">{label(id)}</TableHead>
                {items.map((item) => (
                  <TableCell key={item.id}>{cell(item, id)}</TableCell>
                ))}
              </TableRow>
            ))}
            {items.some((item) => item.action) && (
              <TableRow>
                <TableCell />
                {items.map((item) => (
                  <TableCell key={item.id}>{action(item)}</TableCell>
                ))}
              </TableRow>
            )}
          </TableBody>
        </Table>
      )
    if (best.layout === "list") {
      const List = best.ordered ? "ol" : "ul"
      return (
        <List className={s.list}>
          {items.map((item) => (
            <li key={item.id}>
              <div>{body(item)}</div>
            </li>
          ))}
        </List>
      )
    }
    return (
      <div
        className={s.cards}
        // Before the first measurement CSS alone picks the number of columns.
        style={
          width
            ? {
                gridTemplateColumns: `repeat(${best.columns ?? 1}, minmax(0, 1fr))`,
              }
            : undefined
        }
      >
        {items.map((item) => (
          <Card
            key={item.id}
            className={s.card}
            data-priority={item.id === doc.priorityId || undefined}
          >
            {body(item)}
          </Card>
        ))}
      </div>
    )
  }
  return (
    <div
      ref={box}
      className={s.view}
      data-layout={best.layout}
      data-presentation={best.presentation}
    >
      {layoutNote?.(best.layout)}
      {view()}
      {shared.length > 0 && (
        <p className={s.shared}>
          {t.shared}
          {shared
            .map((id) => {
              const value = readCell(items[0], id)
              if (value?.state === "yes") return label(id)
              const text = value?.state === "known" ? value.text : t.no
              return label(id) + " — " + text
            })
            .join(", ")}
        </p>
      )}
    </div>
  )
}
