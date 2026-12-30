import app from "@/examples/presets/app.gooseui.json"
import cleaning from "@/examples/presets/cleaning.gooseui.json"
import clinic from "@/examples/presets/clinic.gooseui.json"
import coffee from "@/examples/presets/coffee.gooseui.json"
import houses from "@/examples/presets/houses.gooseui.json"
import pottery from "@/examples/presets/pottery.gooseui.json"
import type { Category } from "@/lib/builder/catalog"
import { createCore, localCatalog } from "@/lib/builder/core"
import type { SiteDocument, SiteSection } from "@/lib/builder/document"

export const core = createCore(localCatalog)
export const templates: Record<string, unknown> = {
  coffee,
  pottery,
  clinic,
  app,
  houses,
  cleaning,
}
export const templateNames: Record<string, string> = {
  coffee: "Кофейня «Вишня»",
  pottery: "Мастерская «Круг»",
  clinic: "Клиника «Улыбка»",
  app: "Приложение",
  cleaning: "Клининг",
  houses: "Дом у леса",
}
export function template(name: string, ru: boolean) {
  return name === "local-business"
    ? core.createProject("local-business", ru ? "ru" : "en")
    : core.parseProject(structuredClone(templates[name]))
}
export const kinds: Record<Category, [string, string]> = {
  header: ["Шапка", "Header"],
  hero: ["Первый экран", "Hero"],
  composition: ["Сравнение", "Comparison"],
  benefits: ["Преимущества", "Benefits"],
  faq: ["Частые вопросы", "FAQ"],
  steps: ["Этапы", "Steps"],
  numbers: ["Цифры", "Numbers"],
  plans: ["Тарифы", "Plans"],
  prices: ["Цены", "Prices"],
  logos: ["Логотипы", "Logos"],
  team: ["Команда", "Team"],
  locations: ["Адреса", "Locations"],
  story: ["О компании", "Story"],
  gallery: ["Галерея", "Gallery"],
  cta: ["Призыв к действию", "Call to action"],
  reviews: ["Отзывы", "Reviews"],
  contact: ["Контакты", "Contact"],
  footer: ["Подвал", "Footer"],
}
const variants = new Map(core.listVariants().map((v) => [v.id, v]))
export function kind(section: SiteSection) {
  return variants.get(section.variant)!.category
}
export function sectionName(section: SiteSection, ru: boolean) {
  return kinds[kind(section)][ru ? 0 : 1]
}
// A phone visiting the dev server over LAN HTTP may not have randomUUID.
export function localId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(18)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("")
}

export function nextId(doc: SiteDocument, kind: string) {
  const prefix = kind.slice(0, 68)
  let id = prefix
  let suffix = 1
  while (
    Object.hasOwn(doc.content, id) ||
    doc.pages[0].sections.some((s) => s.id === id)
  )
    id = prefix + "-" + ++suffix
  return id
}
export function additions(ru: boolean) {
  const title = (a: string, b: string) => (ru ? a : b)
  return [
    {
      variant: "faq-01",
      content: {
        title: title("Частые вопросы", "Frequently asked questions"),
        items: [
          {
            id: "first",
            question: title("Как с вами связаться?", "How can I contact you?"),
            answer: title(
              "Напишите нам или позвоните.",
              "Send us a message or give us a call.",
            ),
          },
        ],
      },
    },
    {
      variant: "benefits-01",
      content: {
        title: title("Наши преимущества", "Our benefits"),
        items: (ru
          ? ["Удобное время", "Понятные цены", "Персональная помощь"]
          : ["Flexible hours", "Clear prices", "Personal support"]
        ).map((title, i) => ({ id: "item-" + i, title })),
      },
    },
    {
      variant: "steps-01",
      content: {
        title: title("Как это работает", "How it works"),
        items: (ru
          ? ["Выберите услугу", "Оставьте заявку", "Подтвердите время"]
          : ["Choose a service", "Send a request", "Confirm a time"]
        ).map((title, i) => ({ id: "step-" + i, title })),
      },
    },
    {
      variant: "plans-01",
      content: {
        title: title("Тарифы", "Plans"),
        items: [
          { id: "start", name: "Start", price: ru ? "990 ₽" : "$10" },
          { id: "team", name: "Team", price: ru ? "2 990 ₽" : "$30" },
        ],
      },
    },
    {
      variant: "cta-01",
      content: {
        title: title("Остались вопросы?", "Any questions?"),
        description: title(
          "Расскажите, чем вам помочь.",
          "Tell us how we can help.",
        ),
        action: {
          label: title("Написать", "Email us"),
          target: { href: "mailto:hello@example.org" },
        },
      },
    },
  ].map((entry) => ({
    ...entry,
    category: variants.get(entry.variant)!.category,
  }))
}
export type Snapshot = { doc: SiteDocument; id: string }
export function snapshot(doc: SiteDocument, id?: string): Snapshot {
  const sections = doc.pages[0].sections
  const selected =
    sections.find((s) => s.id === id) ?? sections[1] ?? sections[0]
  return { doc, id: selected.id }
}
export const categoryLabel = (category: Category, ru: boolean) =>
  kinds[category][ru ? 0 : 1]

export const layouts: Record<string, string> = {
  Floating: "Плавающая",
  Centered: "По центру",
  Simple: "Простой",
  "Two-Tier": "Два уровня",
  Split: "В две колонки",
  Cover: "Обложка",
  Classic: "Классический",
  Wide: "На всю ширину",
  Columns: "Колонки",
  Bento: "Плитка",
  Accordion: "Аккордеон",
  Cards: "Карточки",
  List: "Список",
  "Beside the title": "Рядом с заголовком",
  "In one frame": "В одной рамке",
  Contacts: "Контакты",
  "One line": "В одну строку",
  "Open answers": "Открытые ответы",
  Steps: "Шаги",
  Timeline: "Хронология",
  Panel: "Панель",
  Bar: "Строка",
  Table: "Таблица",
  "Price list": "Прайс-лист",
  "Cards with photos": "С фото",
  Grid: "Сетка",
  "Text and photo": "Текст и фото",
  "Wide photo": "Широкое фото",
  "Photo mosaic": "Мозаика",
  Captions: "С подписями",
  Strip: "Лента",
  Rows: "Строки",
  "Pick and see": "С выбором",
  "Auto layout": "Автоматический",
  Numbers: "Цифры",
  "Beside the text": "Рядом с текстом",
  "With a photo": "С фото",
  Portraits: "Портреты",
  "Request form": "Форма",
  "Form on a photo": "Форма на фото",
  "Logo row": "В ряд",
  "Moving row": "Бегущая строка",
  Slider: "Слайдер",
  Signup: "Подписка",
  Map: "Карта",
}

export const layoutName = (id: string, ru: boolean) => {
  const title = variants.get(id)?.title ?? id
  return ru ? (layouts[title] ?? title) : title
}
export const reasonText: Record<string, [string, string]> = {
  navigation: ["Для длинного меню", "Room for longer menus"],
  compact: ["Мало текста", "Short content"],
  long: ["Для длинного текста", "Space for longer copy"],
  narrow: ["Удобнее на телефоне", "Better fit on a phone"],
  photo: ["Одна фотография", "Single image"],
  photos: ["Несколько фотографий", "Multiple images"],
  captions: ["Видны подписи к фото", "Visible photo captions"],
  many: ["Много пунктов", "Many items"],
  compare: ["Удобнее сравнивать", "Easier comparison"],
  list: ["Компактный список", "Compact list"],
  form: ["Есть форма", "Includes a form"],
  compatible: ["Подходит для этих данных", "Fits this content"],
}
