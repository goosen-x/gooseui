import {
  type CompositionContext,
  type CompositionDocument,
  type Layout,
  readCell,
} from "../contracts/composition"

function summarize(doc: CompositionDocument) {
  const count = doc.items.length
  const shared: string[] = []
  const differences: string[] = []
  const separate: string[] = []
  let missing = 0
  let longestCell = 0
  let gaps = 0
  for (const { id, label } of doc.attributes ?? []) {
    const distinct = new Set<string>()
    let absent = 0
    let rowLength = label.length
    for (const item of doc.items) {
      const value = readCell(item, id)
      if (!value || value.state === "unknown") {
        missing++
        absent++
      } else if (value.state === "not_applicable") {
        absent++
      } else if (value.state === "known") {
        rowLength = Math.max(rowLength, value.text.length)
        distinct.add("known:" + value.text)
      } else {
        distinct.add(value.state)
      }
    }
    if (count > 1 && !absent && distinct.size === 1) {
      shared.push(id)
      continue
    }
    separate.push(id)
    gaps += absent
    longestCell = Math.max(longestCell, rowLength)
    if (distinct.size > 1) differences.push(id)
  }
  const sizes = doc.items.map(
    (item) =>
      item.title.length +
      (item.description?.length ?? 0) +
      (item.price?.length ?? 0),
  )
  return {
    count,
    unpriced:
      doc.intent === "pricing"
        ? doc.items
            .filter((item) => item.price === undefined)
            .map((item) => item.id)
        : [],
    shared,
    differences,
    separate,
    missing,
    longestCell,
    gapRatio: gaps / Math.max(1, count * separate.length),
    longest: Math.max(0, ...sizes),
    spread: count ? Math.max(...sizes) - Math.min(...sizes) : 0,
  }
}

export type Candidate = {
  layout: Layout
  presentation: "center" | "grid" | "stack" | "grouped"
  ordered: boolean
  /** Suggested columns, cards only */
  columns?: number
  penalty: number
  reason: string
}
type Rejection = {
  layout: Layout
  reason:
    | "count"
    | "intent"
    | "no_comparison"
    | "sparse"
    | "long_cell"
    | "overflow"
    | "clipped"
    | "width"
}

// Up to four cards fit one row. A longer catalog wraps into rows of three.
const maxRow = 4
const catalogColumns = 3
const maxCards = 12

// Initial preferences, not measured usability scores. Smaller penalties rank first.
export function rank(doc: CompositionDocument, context: CompositionContext) {
  const facts = summarize(doc)
  const { count, differences, gapRatio, longestCell, longest, spread } = facts
  const candidates: Candidate[] = []
  const rejected: Rejection[] = []
  if (count === 0) return { facts, candidates, rejected }
  const ordered = doc.intent === "sequence" && count > 1
  const comparison = doc.intent === "pricing" || doc.intent === "comparison"
  const width = context.width
  const narrow = width !== undefined && width < Math.max(480, count * 220)
  const dense = count > 1 && (longest > 280 || spread > 160)
  function reject(layout: Layout, reason: Rejection["reason"]) {
    rejected.push({ layout, reason })
  }
  function offer(
    layout: Layout,
    presentation: Candidate["presentation"],
    penalty: number,
    reason: string,
    columns?: number,
  ) {
    const measured = context.measurements?.[layout]
    if (measured?.clipped) return reject(layout, "clipped")
    if (measured?.overflow) return reject(layout, "overflow")
    if (width !== undefined && measured?.minWidth && measured.minWidth > width)
      return reject(layout, "width")
    candidates.push({
      layout,
      presentation,
      ordered,
      penalty,
      reason,
      ...(columns ? { columns } : {}),
    })
  }
  if (count === 1)
    offer(
      "single",
      "center",
      0,
      "Один пункт можно показать целиком в одном блоке.",
    )
  else reject("single", "count")

  const columns = count > maxRow ? catalogColumns : count
  const stacked = width !== undefined && width < Math.max(480, columns * 220)
  if (count < 2 || count > maxCards) reject("cards", "count")
  else if (!comparison && doc.intent !== "parallel") reject("cards", "intent")
  else
    offer(
      "cards",
      stacked ? "stack" : "grid",
      (dense ? 6 : 0) +
        (comparison ? Math.min(4, Math.max(0, differences.length - 3)) : 0),
      facts.shared.length
        ? "Одинаковые условия можно вынести за пределы карточек."
        : stacked
          ? "Карточки можно расположить друг под другом, сохранив порядок."
          : "Карточки позволяют прочитать каждый пункт целиком.",
      stacked ? 1 : columns,
    )

  if (count < 2 || count > maxRow) reject("table", "count")
  else if (!comparison) reject("table", "intent")
  else if (!differences.length) reject("table", "no_comparison")
  else if (gapRatio > 0.4) reject("table", "sparse")
  else if (longestCell > 80 || (narrow && longestCell > 38))
    reject("table", "long_cell")
  else
    offer(
      "table",
      narrow ? "grouped" : "grid",
      Math.max(0, 5 - differences.length) + gapRatio * 3 + (dense ? 6 : 0),
      narrow
        ? "На узком экране подпись каждого условия можно поместить над значениями."
        : "Условия различаются по " +
            differences.length +
            " " +
            (differences.length === 1 ? "параметру." : "параметрам.") +
            " В таблице их можно сравнить по строкам.",
    )

  offer(
    "list",
    "stack",
    ordered || dense || (doc.intent === "unknown" && count > 1) ? 0 : 5,
    ordered
      ? "Нумерация сохраняет порядок действий."
      : doc.intent === "unknown"
        ? "Пока цель неясна, сохраним исходный порядок без акцентов."
        : dense
          ? "В списке длинные пояснения можно показать без обрезки."
          : "В списке каждый пункт занимает отдельную строку.",
  )

  // Keep the user's current layout on a tie, otherwise prefer catalog order.
  candidates.sort(
    (a, b) =>
      a.penalty - b.penalty ||
      Number(b.layout === context.current) -
        Number(a.layout === context.current),
  )
  return { facts, candidates: candidates.slice(0, 3), rejected }
}
