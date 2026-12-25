import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { listVariants } from "../../lib/builder/catalog.ts"
import { applyChange } from "../../lib/builder/operations.ts"
import { parseProject } from "../../lib/builder/validate.ts"

const image = { src: "/blocks/presets/pottery/glaze.webp", alt: "Ряды ваз с глазурью" }
const action = { label: "Записаться", target: { sectionId: "contacts" } }
const signup = { label: "Почта", submit: "Подписаться", delivery: "demo", consent: { text: "Согласен на обработку персональных данных" } }
const source = { label: "Карты", href: "https://example.com/1" }
const place = { id: "a", name: "В центре", address: "Москва, Примерная улица, 12", timeZone: "Europe/Moscow", hours: [{ days: [1, 2, 3], open: "09:00", close: "21:00" }] }
const people = ["anna", "mark"].map((id) => ({ id, name: "Имя Фамилия", role: "Мастер", action }))
const plans = ["a", "b"].map((id) => ({ id, name: "Пакет " + id, price: "3 900 ₽", unit: "за визит", features: ["Полы", "Окна"], action }))
const items = ["a", "b", "c"].map((id) => ({ id, icon: "time", title: "Пункт " + id, description: "Короткое пояснение к пункту." }))
const steps = items.map(({ icon, ...item }) => ({ ...item, time: "2 минуты" }))
const reviews = ["a", "b", "c"].map((id) => ({ id, author: "Имя клиента", text: "Сюда вставляют исходный текст отзыва.", rating: 5, date: "Май 2026", source }))
const details = [{ id: "phone", kind: "phone", label: "+7 (000) 000-00-00", href: "tel:+70000000000" }, { id: "address", kind: "address", label: "Москва, Примерная, 12" }]
const priced = (extra) => ({ title: "Цены", groups: [{ id: "g", title: "Раздел", items: [{ id: "a", name: "Первая", ...extra, prices: [{ label: "1 час", value: "900 ₽" }, { label: "2 часа", value: "1 500 ₽" }] }, { id: "b", name: "Вторая", prices: [{ label: "1 час", value: "700 ₽" }] }] }] })

/** Content that fits a layout, and a field it must reject. */
const cases = {
  "hero-17": [{ title: "Занятия", signup, images: [image], facts: [{ icon: "time", text: "Два письма" }] }, "action", action],
  "hero-18": [{ title: "Занятия", action, secondary: action, images: [image] }, "signup", signup],
  "benefits-03": [{ title: "Почему мы", items }, "image", image],
  "benefits-04": [{ title: "Почему мы", image, items }, "items", [{ ...items[0], image }]],
  "benefits-05": [{ title: "Почему мы", items }, "image", image],
  "steps-02": [{ title: "Как это работает", items: steps, action }],
  "steps-03": [{ title: "Как это работает", items: steps, action }],
  "numbers-02": [{ items: [{ id: "a", value: "6", label: "человек" }, { id: "b", value: "2 ч", label: "за кругом" }] }, "items", [{ id: "a", value: "6", label: "человек" }]],
  "numbers-03": [{ title: "Мастерская", description: "Группы маленькие.", items: [{ id: "a", value: "6", label: "человек" }, { id: "b", value: "2 ч", label: "за кругом" }] }, "title", undefined],
  "logos-02": [{ items: [{ id: "a", name: "Берег" }, { id: "b", name: "Атлас" }, { id: "c", name: "Люмен", href: "https://example.com" }] }],
  "logos-03": [{ title: "С нами работают", items: [{ id: "a", name: "Берег" }, { id: "b", name: "Атлас" }, { id: "c", name: "Люмен", href: "https://example.com" }] }],
  "plans-02": [{ title: "Пакеты", items: plans }],
  "plans-03": [{ title: "Пакеты", items: plans }],
  "prices-02": [priced({ image })],
  "prices-03": [priced({}), "groups", priced({ image }).groups],
  "faq-03": [{ title: "Вопросы", action, items: [{ id: "a", question: "Можно перенести?", answer: "Да, за день." }] }],
  "faq-04": [{ title: "Вопросы", action, items: [{ id: "a", question: "Можно перенести?", answer: "Да, за день." }] }],
  "contact-02": [{ title: "Контакты", details }, "submit", "Отправить"],
  "contact-03": [{ title: "Запись", image, details, name: "Имя", topic: "Тема", submit: "Отправить", delivery: "demo" }, "image", undefined],
  "locations-02": [{ title: "Адреса", places: [place] }, "places", [{ ...place, mapEmbed: "https://example.com/map" }]],
  "locations-03": [{ title: "Адреса", places: [{ ...place, mapEmbed: "https://example.com/map" }] }, "places", [place]],
  "team-02": [{ title: "Команда", people }],
  "team-03": [{ title: "Команда", people }],
  "reviews-02": [{ title: "Отзывы", reviews }],
  "reviews-03": [{ title: "Отзывы", reviews }],
  "story-02": [{ title: "О нас", paragraphs: ["Первый абзац."], image, action }, "reverse", true],
  "story-03": [{ title: "О нас", paragraphs: ["Первый абзац."], image, reverse: true }, "image", undefined],
  "gallery-02": [{ title: "Работы", photos: [{ ...image, caption: "Вазы" }, { src: "/blocks/presets/pottery/pots.webp", alt: "Горшки" }] }],
  "gallery-03": [{ title: "Работы", photos: [{ ...image, caption: "Вазы" }, { src: "/blocks/presets/pottery/pots.webp", alt: "Горшки" }] }],
  "cta-02": [{ title: "Не знаете, что выбрать?", action }, "action", undefined],
  "cta-03": [{ title: "Новые даты", signup }, "signup", undefined],
  "footer-04": [{ note: "© 2026", address: "Примерная, 12", hours: "С 9 до 21" }],
  "footer-05": [{ note: "© 2026" }, "hours", "С 9 до 21"],
}
const contact = { title: "Заявка", submit: "Отправить", delivery: "demo", topic: "Тема" }
export function page(variant, content) {
  const category = variant.split("-")[0]
  const ids = { header: "top", hero: "start", contact: "contacts", footer: "bottom" }
  const id = ids[category] ?? "section"
  const list = [
    { id: "top", variant: "header-01", content: { brand: { name: "Проверка", href: "/" }, links: [{ id: "c", label: "Контакты", target: { sectionId: "contacts" } }] } },
    { id: "start", variant: "hero-16", content: { title: "Проверка" } },
    { id: "section", variant: "steps-01", content: { title: "Шаги", items: steps } },
    { id: "contacts", variant: "contact-01", content: contact },
    { id: "bottom", variant: "footer-01", content: { note: "© 2026" } },
  ].map((item) => (item.id === id ? { id, variant, content } : item))
  return {
    schemaVersion: 1,
    locale: "ru",
    theme: "forest",
    pages: [{ path: "/", title: "Проверка", sections: list.map(({ id, variant }) => ({ id, variant, version: 1, contentId: id })) }],
    content: Object.fromEntries(list.map((item) => [item.id, item.content])),
  }
}
export { cases }

test("every new layout takes its content and rejects what it cannot show", () => {
  for (const [variant, [content, field, value]] of Object.entries(cases)) {
    try {
      parseProject(page(variant, content))
    } catch (error) {
      assert.fail(variant + " " + JSON.stringify(error.issues ?? error.message))
    }
    if (!field) continue
    const wrong = { ...content, [field]: value }
    if (value === undefined) delete wrong[field]
    assert.throws(() => parseProject(page(variant, wrong)), undefined, variant)
  }
  const ids = Object.keys(cases)
  assert.equal(listVariants().filter((v) => ids.includes(v.id)).length, ids.length)
})

test("every section type offers at least three layouts", () => {
  const count = {}
  for (const { category } of listVariants()) count[category] = (count[category] ?? 0) + 1
  delete count.composition
  for (const [category, total] of Object.entries(count)) assert.ok(total >= 3, category + " " + total)
})

test("a refused replacement names the layouts that fit", () => {
  const doc = parseProject(page("numbers-02", { items: cases["numbers-02"][0].items }))
  const result = applyChange(doc, { type: "replace", id: "section", variant: "numbers-03" })
  assert.deepEqual(result.issues, [{ code: "missing_field", path: "content.section.title" }])
  assert.deepEqual(result.alternatives, ["numbers-01"])
})

test("a block id is used once", () => {
  const ids = [...readFileSync("lib/blocks/metadata.ts", "utf8").matchAll(/\bid: "([a-z]+-\d+)"/g)].map((match) => match[1])
  assert.ok(ids.length > 50)
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), [])
})
