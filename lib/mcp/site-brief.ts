import { siteKits } from "./site-kits"

type Task = keyof typeof siteKits

// Keep the primary design guide separate from the interactions on the page.
// A portfolio can have a booking flow without becoming a booking site.
const booking =
  /(?:^| )(?:запис(?:ь|аться|и на |ей на )|бронир|брон[ьи]|прием|appointment|reservat|bookings?\b|book a )/
const taskSignals: [Task, RegExp][] = [
  [
    "store",
    /(?:^| )(?:магазин|витрин|корзин|shop\b|store\b|ecommerce|e commerce|cart\b|basket\b)/,
  ],
  ["portfolio", /портфолио|фотограф(?:а| |$)|portfolio|photographer/],
  [
    "dashboard",
    /дашборд|кабинет|панел\S* управ|пульт|мониторинг|админк|dashboard|admin panel|analytics|monitoring|status page/,
  ],
  ["editorial", /блог|журнал|редакци|новост|blog|magazine|editorial|newsroom/],
  ["booking", booking],
  ["booking", /стоматолог|клиник|ресторан|dental|dentist|clinic|restaurant/],
]

type Feature = [pattern: RegExp, names: string[]]
const features: Feature[] = [
  [booking, ["booking-calendar", "select", "form", "field", "input", "button"]],
  [
    /выпадающ|выбор\S* (услуг|гост|размер|врач|специалист)|количеств\S* гост|dropdown|select\b|party size|guest count|service picker/,
    ["select"],
  ],
  [
    /календар|выбор\S* дат|дат[аеу] |calendar|date picker|date selection/,
    ["date-picker"],
  ],
  [
    /добав\S* в календар|экспорт\S* в календар|add to calendar|calendar export|\bics\b/,
    ["add-to-calendar"],
  ],
  [
    /(?:^| )(?:телефон|номер\S* мобил|phone\b|telephone)/,
    ["phone-input", "field"],
  ],
  [
    /(?:^| )форм[аыуеой]|обратн\S* связ|\bforms?\b|contact us|sign up|checkout/,
    ["form", "field", "input", "button"],
  ],
  [
    /сообщени|комментари|многостроч|textarea|message field|comments?\b/,
    ["textarea"],
  ],
  [
    /модальн|диалог|всплывающ\S* ок|попап|\bmodal|dialog|pop up|popup/,
    ["dialog"],
  ],
  [
    /faq|аккордеон|част\S* вопрос|вопрос\S* и ответ|accordion|frequently asked/,
    ["details-accordion"],
  ],
  [
    /до (?:и )?после|before (?:and )?after|сравнен\S* (фото|изображ)|image comparison/,
    ["compare-slider"],
  ],
  [
    /галере|просмотр\S* фото|лайтбокс|gallery|galleries|lightbox|image viewer/,
    ["image-viewer"],
  ],
  [/карусел|слайдшоу|carousel|slideshow/, ["carousel"]],
  [/корзин|\bcart\b|basket\b/, ["sheet", "button"]],
  [
    /вариант\S* товар|выбор\S* цвет|опци\S* товар|product variants?|swatches/,
    ["option-picker"],
  ],
  [/фильтр|filters?\b/, ["select"]],
  [/поиск|\bsearch\b/, ["searchbar"]],
  [/вкладк|\btabs?\b/, ["tabs"]],
  [/статус|состояни|бейдж|плашк|\bstatus|\bbadges?\b/, ["badge"]],
  [/предупрежд|тревог|оповещени|\balerts?\b|\bwarnings?\b/, ["alert"]],
  [
    /лимит|квот|прогресс|\bquotas?\b|\blimits?\b|\busage\b|\bprogress\b/,
    ["progress"],
  ],
  [
    /свежест|последн\S* обновлени|давност|freshness|last updated/,
    ["relative-time"],
  ],
  [
    /пуст\S* (состояни|экран|списо?к)|нет данных|empty state|no data/,
    ["empty"],
  ],
  [/подсказк|пояснени|\btooltips?\b|\bhints?\b/, ["responsive-hint"]],
  [/оглавлени|table of contents/, ["toc-scrollspy"]],
  [/график(?!\S* работ)|диаграм|\bcharts?\b|\bgraphs?\b/, ["chart"]],
  [/таблиц|data table|\btables\b|\btable (?:of|view)\b/, ["data-table"]],
  [/сайдбар|боков\S* (меню|панел)|sidebar/, ["sidebar"]],
  [
    /(?:наверх|прокрут\S* вверх|в начало страницы|back to (?:the )?top|scroll to (?:the )?top)/,
    ["scroll-to-top"],
  ],
  [/скопир|копирова|\bcopy\b|clipboard/, ["copy-button"]],
  [/поделиться|шаринг|\bshare buttons?\b/, ["share-buttons"]],
  [/смен\S* язык|переключ\S* язык|language switch/, ["language-switcher"]],
  [/пагинац|постранич|pagination/, ["pagination"]],
  [/режим\S* тем|переключ\S* тем|theme toggle|dark mode/, ["theme-toggle"]],
  [/чекбокс|галочк|согласие|checkbox/, ["checkbox"]],
  [/рейтинг|звезд\S* оценк|star rating/, ["rating"]],
  [
    /график\S* работ|расписани\S* работ|час\S* работ|режим\S* работ|opening hours|business hours/,
    ["weekly-hours"],
  ],
  [/загрузк\S* файл|file upload|dropzone/, ["dropzone"]],
  [/мобильн\S* меню|бургер|mobile menu|hamburger/, ["burger-button", "sheet"]],
]

function normalize(text: string) {
  return text
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^a-zа-я0-9]+/g, " ")
    .trim()
}

function matches(brief: string, negated = false) {
  const text = normalize(brief.replace(/@gooseui\/[a-z0-9-]+/gi, " "))
  const names = new Set<string>()
  for (const [pattern, components] of features) {
    if (!pattern.test(text)) continue
    // Excluding a flow should not remove controls shared by other flows.
    if (negated) names.add(components[0])
    else for (const name of components) names.add(name)
  }
  for (const [, name] of brief.matchAll(/@gooseui\/([a-z0-9-]+)/gi)) {
    names.add(name.toLowerCase())
  }
  return names
}

// Resolve later additions separately: a page kit must not hide an unmatched action.
export function matchInteraction(action: string) {
  return [...matches(action)]
}

export function planSite(task?: Task, brief = "") {
  const excluded = new Set<string>()
  // A local negative clause can override even a starter-kit default.
  const positive = brief.replace(
    /(?:^|[\s,;])(?:без|не добавляй|не используй|не нужен|не нужна|without|no|exclude)\s+([^,.;!\n]+?)(?=\s+(?:но|зато|but|with)\s|[,.;!\n]|$)/giu,
    (_, clause: string) => {
      for (const name of matches(clause, true)) excluded.add(name)
      return " "
    },
  )
  const text = normalize(positive)
  const primary =
    task ??
    taskSignals.find(([, pattern]) => pattern.test(text))?.[0] ??
    "product"
  const { components, ...guide } = siteKits[primary]
  const requested = matches(positive)
  const names = new Set<string>([...components, ...requested])
  for (const name of excluded) names.delete(name)
  const suggestions = new Set<string>()
  if (brief && names.has("booking-calendar")) {
    for (const name of ["form", "phone-input", "dialog", "add-to-calendar"])
      suggestions.add(name)
    if (/стоматолог|клиник|dentist|dental|clinic/.test(text)) {
      suggestions.add("details-accordion")
      if (names.has("image-viewer")) suggestions.add("compare-slider")
    }
  }
  if (
    !positive.toLowerCase().includes("@gooseui/date-picker") &&
    (names.has("booking-calendar") || names.has("add-to-calendar"))
  )
    names.delete("date-picker")
  for (const name of excluded) {
    suggestions.delete(name)
  }
  for (const name of names) suggestions.delete(name)
  return {
    task: primary,
    guide,
    names: [...names],
    suggestions: [...suggestions],
  }
}
