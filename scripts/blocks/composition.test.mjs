import assert from "node:assert/strict"
import test from "node:test"
import {
  analyzeComposition,
  answerComposition,
} from "../../lib/blocks/composition/index.ts"

const empty = { version: 1, id: "example", intent: "unknown", items: [] }
const items = ["Личный", "Семейный", "Команда"].map((title, i) => ({
  id: "p" + i,
  title,
}))
function pricing(n = 3, different = n) {
  const attributes = Array.from({ length: n }, (_, i) => ({
    id: "a" + i,
    label: "Условие " + i,
  }))
  return {
    ...empty,
    intent: "pricing",
    attributes,
    items: items.map((item, index) => ({
      ...item,
      price: ["0 ₽", "490 ₽ / мес.", "По запросу"][index],
      action: {
        id: "buy-" + item.id,
        label: "Выбрать",
        href: "/plans/" + item.id,
      },
      values: Object.fromEntries(
        attributes.map(({ id }, j) => [
          id,
          { state: "known", text: j < different ? String(index) : "Да" },
        ]),
      ),
    })),
  }
}
function plan(document, context = {}) {
  const result = analyzeComposition(document, context)
  assert.equal(result.ok, true, JSON.stringify(result.issues))
  return result
}
function first(document, context) {
  return plan(document, context).candidates[0]?.layout
}

test("a draft starts with content, never a choice of layouts", () => {
  const start = plan(empty)
  assert.equal(start.question.kind, "items")
  assert.equal(start.candidates.length, 0)
  const skipped = answerComposition(empty, [
    { kind: "skip", questionId: start.question.id },
  ])
  assert.equal(skipped.ok, true)
  assert.equal(skipped.question, null)
  assert.deepEqual(skipped.document.items, [])
  assert.equal(skipped.candidates.length, 0)
})

test("one reply can fill several gaps, preserving zero and exact price text", () => {
  const snapshot = structuredClone(empty)
  const answers = [
    { kind: "items", items },
    { kind: "intent", intent: "pricing" },
    { kind: "prices", prices: { p0: "0 ₽", p1: "490 ₽ в месяц" } },
  ]
  const partial = answerComposition(empty, answers)
  assert.equal(partial.ok, true)
  assert.equal(partial.question.kind, "prices")
  assert.deepEqual(partial.question.itemIds, ["p2"])
  assert.match(partial.question.prompt, /Команда/)
  const finished = answerComposition(partial.document, [
    { kind: "prices", prices: { p2: "По запросу" } },
    { kind: "skip", questionId: "attributes" },
  ])
  assert.equal(finished.question, null)
  assert.deepEqual(
    finished.document.items.map((i) => i.price),
    ["0 ₽", "490 ₽ в месяц", "По запросу"],
  )
  assert.deepEqual(empty, snapshot)
})

test("unknown intent gets a neutral draft, skip survives a round trip", () => {
  const doc = { ...empty, items }
  const before = plan(doc)
  assert.equal(before.question.kind, "intent")
  assert.equal(first(doc), "list")
  const skip = answerComposition(doc, [
    { kind: "skip", questionId: before.question.id },
  ])
  assert.equal(plan(JSON.parse(JSON.stringify(skip.document))).question, null)
  const resolved = answerComposition(skip.document, [
    { kind: "intent", intent: "sequence" },
  ])
  assert.equal(resolved.candidates[0].ordered, true)
  assert.deepEqual(resolved.document.items, items)
})

test("same number, different meaning: ordered steps, points or prices", () => {
  assert.equal(first({ ...empty, intent: "sequence", items }), "list")
  assert.equal(first({ ...empty, intent: "parallel", items }), "cards")
  assert.equal(
    first({
      ...empty,
      intent: "parallel",
      items: items.map((i, n) =>
        n ? i : { ...i, description: "Слово ".repeat(70) },
      ),
    }),
    "list",
  )
  assert.equal(first(pricing()), "cards")
  assert.equal(first(pricing(7)), "table")
  assert.equal(
    first({ ...pricing(7), items: pricing(7).items.slice(0, 1) }),
    "single",
  )
})

test("seven shared values are shown once and never trigger a table", () => {
  const doc = pricing(7, 0)
  const result = plan(doc)
  assert.equal(result.question, null)
  assert.equal(result.candidates[0].layout, "cards")
  assert.deepEqual(
    result.facts.shared,
    doc.attributes.map((a) => a.id),
  )
  assert.deepEqual(result.facts.differences, [])
  assert.equal(
    result.rejected.some(
      (r) => r.layout === "table" && r.reason === "no_comparison",
    ),
    true,
  )
  assert.equal(first(pricing(7, 2)), "cards")
  assert.equal(first(pricing(7, 6)), "table")
})

test("missing is not no, not applicable or a shared value", () => {
  const doc = pricing(7)
  const [a, b, c] = doc.items
  a.values.a0 = { state: "no" }
  b.values.a0 = { state: "not_applicable" }
  delete c.values.a0
  c.values.a1 = { state: "unknown" }
  const before = plan(doc)
  assert.deepEqual(before.question.itemIds, ["p2"])
  assert.equal(before.question.attributeId, "a0")
  assert.equal(before.facts.shared.length, 0)
  const answered = answerComposition(doc, [
    { kind: "values", attributeId: "a0", values: { p2: { state: "no" } } },
    { kind: "skip", questionId: "values:a1" },
  ])
  assert.equal(answered.question, null)
  assert.deepEqual(answered.document.items[2].values.a1, { state: "unknown" })
  assert.equal(answered.facts.missing, 1)
  assert.equal(answered.candidates[0].layout, "table")
})

test("sparse and long rows do not force a matrix", () => {
  const doc = pricing(7)
  doc.items.forEach((item, i) => {
    item.values = { ["a" + i]: item.values["a" + i] }
  })
  assert.equal(first(doc), "cards")
  const long = pricing(7)
  long.items[1].values.a4.text = "Длинное значение ".repeat(8)
  assert.notEqual(first(long), "table")
})

test("measurements can veto the winner, never alter data or order", () => {
  const doc = { ...pricing(7), priorityId: "p1" }
  const snapshot = structuredClone(doc)
  for (const width of [320, 360, 768, 1100]) {
    const context = { width }
    const result = plan(doc, context)
    assert.deepEqual(result, plan(doc, context))
    assert.deepEqual(result.document, snapshot)
    assert.equal(
      result.candidates[0].presentation,
      width < 700 ? "grouped" : "grid",
    )
    assert.equal(result.candidates.length <= 3, true)
    assert.ok(result.candidates.every((x) => x.reason))
  }
  assert.equal(
    first(doc, { width: 720, measurements: { table: { minWidth: 740 } } }),
    "cards",
  )
  assert.equal(
    first(doc, {
      measurements: { table: { clipped: true }, cards: { overflow: true } },
    }),
    "list",
  )
  assert.deepEqual(
    plan(doc, {
      measurements: {
        table: { clipped: true },
        cards: { overflow: true },
        list: { overflow: true },
      },
    }).candidates,
    [],
  )
  assert.deepEqual(doc, snapshot)
})

test("invalid documents and conflicting answers fail atomically with field paths", () => {
  const doc = pricing()
  for (const [invalid, path] of [
    [{ ...doc, version: 2 }, "version"],
    [{ ...doc, items: [items[0], items[0]] }, "items.1.id"],
    [{ ...doc, priorityId: "missing" }, "priorityId"],
    [{ ...doc, attributes: [] }, "items.0.values.a0"],
    [
      {
        ...doc,
        items: [
          {
            ...items[0],
            action: { id: "go", label: "Go", href: "javascript:alert(1)" },
          },
        ],
      },
      "items.0.action.href",
    ],
  ]) {
    const res = analyzeComposition(invalid)
    assert.equal(res.ok, false)
    assert.equal(
      res.issues.some((i) => i.path === path),
      true,
      JSON.stringify(res),
    )
  }
  assert.equal(analyzeComposition(doc, { width: -1 }).ok, false)
  const before = structuredClone(doc)
  for (const reply of [
    { kind: "prices", prices: { p0: "990 ₽" } },
    { kind: "values", attributeId: "other", values: { p0: { state: "no" } } },
    { kind: "skip", questionId: "old" },
    { kind: "intent", intent: "sequence" },
  ])
    assert.equal(answerComposition(doc, [reply]).ok, false)
  assert.deepEqual(doc, before)
  const batch = answerComposition(empty, [
    { kind: "items", items },
    { kind: "prices", prices: { absent: "1" } },
  ])
  assert.equal(batch.ok, false)
  assert.equal(empty.items.length, 0)
})

test("the old row-count rule cannot distinguish shared terms or steps", () => {
  const baseline = (doc) =>
    doc.items.length === 1
      ? "single"
      : (doc.attributes?.length ?? 0) > 4
        ? "table"
        : "cards"
  const scenarios = [
    [pricing(3), "cards", "cards"],
    [pricing(7), "table", "table"],
    [pricing(7, 0), "table", "cards"],
    [pricing(7, 2), "table", "cards"],
    [{ ...empty, intent: "sequence", items }, "cards", "list"],
    [{ ...empty, intent: "parallel", items }, "cards", "cards"],
  ]
  for (const [doc, old, expected] of scenarios) {
    assert.equal(baseline(doc), old)
    assert.equal(first(doc), expected)
  }
})

test("a tie respects the current layout only if it is still compatible", () => {
  const doc = pricing(4)
  assert.equal(first(doc), "cards")
  assert.equal(first(doc, { current: "table" }), "table")
  assert.equal(
    first(doc, {
      current: "table",
      measurements: { table: { overflow: true } },
    }),
    "cards",
  )
  assert.equal(
    first({ ...doc, intent: "sequence" }, { current: "table" }),
    "list",
  )
})

test("declared attributes are matched by stable ID, regardless of record order", () => {
  const doc = { ...empty, intent: "comparison", items }
  const before = plan(doc)
  assert.equal(before.question.kind, "attributes")
  const reply = answerComposition(doc, [
    { kind: "attributes", attributes: [{ id: "space", label: "Объём" }] },
    {
      kind: "values",
      attributeId: "space",
      values: {
        p2: { state: "known", text: "100 ГБ" },
        p0: { state: "known", text: "100 ГБ" },
      },
    },
  ])
  assert.equal(reply.question.id, "values:space")
  assert.deepEqual(reply.question.itemIds, ["p1"])
  const partial = answerComposition(reply.document, [
    { kind: "skip", questionId: reply.question.id },
  ])
  assert.equal(partial.question, null)
  assert.deepEqual(partial.facts.shared, [])
  const finished = answerComposition(partial.document, [
    {
      kind: "values",
      attributeId: "space",
      values: { p1: { state: "known", text: "100 ГБ" } },
    },
  ])
  assert.deepEqual(finished.facts.shared, ["space"])
  assert.deepEqual(finished.facts.separate, [])
  assert.equal(finished.question, null)
  assert.deepEqual(doc, { ...empty, intent: "comparison", items })
})

test("removing a middle item keeps IDs, actions and order; no implicit emphasis", () => {
  const doc = pricing(7)
  const [a, , c] = doc.items
  const pair = plan({ ...doc, items: [a, c] })
  assert.deepEqual(pair.document.items, [a, c])
  assert.equal(pair.document.priorityId, undefined)
  const one = plan({ ...pair.document, items: [c] })
  assert.equal(one.candidates[0].layout, "single")
  assert.deepEqual(one.document.items[0].action, c.action)
  assert.equal(one.facts.separate.length, 7)
})

test("a narrow container and a long cell can change the plan, without data loss", () => {
  const doc = pricing(7)
  doc.items[0].values.a0.text = "Доступно для сотрудников одного подразделения"
  const wide = plan(doc, { width: 1100 })
  assert.equal(wide.candidates[0].layout, "table")
  const narrow = plan(wide.document, { width: 360 })
  assert.equal(narrow.candidates[0].layout, "cards")
  assert.equal(narrow.candidates[0].presentation, "stack")
  assert.deepEqual(plan(narrow.document, { width: 1100 }), wide)
})

test("a skipped price is still missing, and a later answer never overwrites a known price", () => {
  const doc = pricing(3)
  delete doc.items[1].price
  const skip = answerComposition(doc, [{ kind: "skip", questionId: "prices" }])
  assert.equal(skip.question, null)
  assert.deepEqual(skip.facts.unpriced, ["p1"])
  const conflict = answerComposition(skip.document, [
    { kind: "prices", prices: { p1: "120 ₽", p0: "120 ₽" } },
  ])
  assert.equal(conflict.ok, false)
  assert.equal(skip.document.items[1].price, undefined)
  assert.deepEqual(plan(skip.document), skip)
  const updated = answerComposition(skip.document, [
    { kind: "prices", prices: { p1: "120 ₽" } },
  ])
  assert.deepEqual(updated.facts.unpriced, [])
  assert.equal(updated.document.items[0].price, "0 ₽")
})

test("unrelated inputs cannot influence other sessions or bypass validation", () => {
  const draft = { ...empty, items }
  const a = plan(draft)
  a.question.options[0].label = "Changed"
  a.document.items[0].title = "Changed"
  const b = plan(draft)
  assert.equal(b.question.options[0].label, "Выбрать вариант с ценой")
  assert.deepEqual(b.document.items, items)
  const doc = pricing()
  for (const invalid of [
    { ...doc, attributes: [...doc.attributes, doc.attributes[0]] },
    {
      ...doc,
      items: doc.items.map((i) => ({ ...i, action: doc.items[0].action })),
    },
    { ...doc, items: [{ ...items[0], price: " " }] },
    { ...doc, items: [{ ...items[0], values: { a0: { state: "known" } } }] },
    {
      ...doc,
      items: [
        {
          ...items[0],
          action: { id: "go", label: "Go", href: "//example.org" },
        },
      ],
    },
    {
      ...doc,
      items: [
        {
          ...items[0],
          action: { id: "go", label: "Go", href: "/\\example.org" },
        },
      ],
    },
    { ...doc, layout: "cards" },
  ])
    assert.equal(analyzeComposition(invalid).ok, false)
  assert.equal(
    answerComposition(doc, [
      {
        kind: "values",
        attributeId: "a1",
        values: { p1: { state: "unknown" } },
      },
    ]).ok,
    false,
  )
  assert.equal(
    answerComposition(doc, [{ kind: "prices", prices: {} }]).ok,
    false,
  )
})
