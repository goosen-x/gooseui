import {
  type Answer,
  type CompositionDocument,
  type CompositionItem,
  type Issue,
  readCell,
} from "../contracts/composition"

const intents = [
  { value: "pricing", label: "Выбрать вариант с ценой" },
  { value: "comparison", label: "Сравнить варианты" },
  { value: "sequence", label: "Пройти шаги по порядку" },
  { value: "parallel", label: "Узнать о преимуществах" },
] as const

export type Question = {
  id: string
  prompt: string
  why: string
} & (
  | { kind: "items" | "attributes" }
  | { kind: "intent"; options: typeof intents }
  | { kind: "prices"; itemIds: string[] }
  | { kind: "values"; itemIds: string[]; attributeId: string }
)

export function missingValue(item: CompositionItem, id: string) {
  const value = readCell(item, id)
  return !value || value.state === "unknown"
}

export function nextQuestion(doc: CompositionDocument): Question | null {
  const ask = (id: string) => !doc.skipped?.includes(id)
  if (!doc.items.length)
    return ask("items")
      ? {
          id: "items",
          kind: "items",
          prompt: "Что уже есть для этого блока?",
          why: "Достаточно названий или черновика. По ним можно собрать первый вариант.",
        }
      : null
  if (doc.intent === "unknown" && doc.items.length > 1 && ask("intent"))
    return {
      id: "intent",
      kind: "intent",
      prompt: "Что читатель должен сделать после этого блока?",
      why: "Шаги требуют порядка, а варианты выбора удобно сопоставлять.",
      options: structuredClone(intents),
    }
  if (doc.intent !== "pricing" && doc.intent !== "comparison") return null
  const unpriced = doc.items.filter((item) => item.price === undefined)
  if (doc.intent === "pricing" && unpriced.length && ask("prices"))
    return {
      id: "prices",
      kind: "prices",
      itemIds: unpriced.map((i) => i.id),
      prompt:
        unpriced.length === 1
          ? "Какую цену указать для «" + unpriced[0].title + "»?"
          : "Какие цены указать для этих вариантов?",
      why: "Укажите цену вместе с валютой и периодом или точную формулировку вместо цены.",
    }
  if (doc.items.length > 1 && !doc.attributes?.length && ask("attributes"))
    return {
      id: "attributes",
      kind: "attributes",
      prompt: "Какие условия важно сравнить?",
      why: "По общим критериям можно показать отличия в таблице.",
    }
  for (const a of doc.attributes ?? []) {
    const id = "values:" + a.id
    if (!ask(id)) continue
    const missing = doc.items.filter((i) => missingValue(i, a.id))
    if (missing.length)
      return {
        id,
        kind: "values",
        attributeId: a.id,
        itemIds: missing.map((i) => i.id),
        prompt:
          missing.length === 1
            ? "Что указать в поле «" +
              a.label +
              "» для «" +
              missing[0].title +
              "»?"
            : "Что указать для каждого варианта в поле «" + a.label + "»?",
        why: "Уточнение поможет сравнить варианты. Если данных пока нет, вопрос можно пропустить.",
      }
  }
  return null
}

// The caller owns the session. Apply only missing facts to a parsed copy.
export function fillGap(
  doc: CompositionDocument,
  answer: Answer,
): Issue | null {
  const conflict = (path: string): Issue => ({
    code: "unexpected_answer",
    path,
  })
  switch (answer.kind) {
    case "skip":
      if (nextQuestion(doc)?.id !== answer.questionId)
        return conflict("questionId")
      doc.skipped = [...(doc.skipped ?? []), answer.questionId]
      return null
    case "items":
      if (doc.items.length) return conflict("items")
      doc.items = answer.items
      return null
    case "intent":
      if (doc.intent !== "unknown") return conflict("intent")
      doc.intent = answer.intent
      return null
    case "attributes":
      if (doc.attributes?.length) return conflict("attributes")
      doc.attributes = answer.attributes
      return null
    case "prices":
      if (doc.intent !== "pricing") return conflict("prices")
      for (const [id, price] of Object.entries(answer.prices)) {
        const item = doc.items.find((i) => i.id === id)
        if (!item || item.price !== undefined) return conflict("prices." + id)
        item.price = price
      }
      return null
    case "values":
      if (!doc.attributes?.some((a) => a.id === answer.attributeId))
        return conflict("attributeId")
      for (const [id, value] of Object.entries(answer.values)) {
        const item = doc.items.find((i) => i.id === id)
        if (!item || !missingValue(item, answer.attributeId))
          return conflict("values." + id)
        item.values = { ...item.values, [answer.attributeId]: value }
      }
      return null
  }
}
