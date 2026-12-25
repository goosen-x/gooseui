"use client"

import {
  Clock,
  FileText,
  Leaf,
  Palette,
  ShieldCheck,
  Truck,
  UsersRound,
  Wallet,
} from "lucide-react"
import { useLocale } from "next-intl"
import type { ComponentType } from "react"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import { ContactCards } from "@/registry/gooseui/blocks/contacts/contact-cards"
import { ContactPhoto } from "@/registry/gooseui/blocks/contacts/contact-photo"
import { LocationList } from "@/registry/gooseui/blocks/contacts/location-list"
import { LocationMap } from "@/registry/gooseui/blocks/contacts/location-map"
import { GalleryCaptions } from "@/registry/gooseui/blocks/content/gallery-captions"
import { GalleryStrip } from "@/registry/gooseui/blocks/content/gallery-strip"
import { NumbersBeside } from "@/registry/gooseui/blocks/content/numbers-beside"
import { NumbersPanel } from "@/registry/gooseui/blocks/content/numbers-panel"
import { StepCards } from "@/registry/gooseui/blocks/content/step-cards"
import { StepTimeline } from "@/registry/gooseui/blocks/content/step-timeline"
import { StoryPanel } from "@/registry/gooseui/blocks/content/story-panel"
import { StoryWide } from "@/registry/gooseui/blocks/content/story-wide"
import { FAQAccordion } from "@/registry/gooseui/blocks/faq/faq-accordion"
import { FaqCards } from "@/registry/gooseui/blocks/faq/faq-cards"
import { FaqColumns } from "@/registry/gooseui/blocks/faq/faq-columns"
import { FeaturePhoto } from "@/registry/gooseui/blocks/features/feature-photo"
import { FeatureSplit } from "@/registry/gooseui/blocks/features/feature-split"
import { FeatureTable } from "@/registry/gooseui/blocks/features/feature-table"
import { FooterColumns } from "@/registry/gooseui/blocks/footers/footer-columns"
import { FooterContacts } from "@/registry/gooseui/blocks/footers/footer-contacts"
import { FooterLine } from "@/registry/gooseui/blocks/footers/footer-line"
import { FooterNewsletter } from "@/registry/gooseui/blocks/footers/footer-newsletter"
import { FooterSimple } from "@/registry/gooseui/blocks/footers/footer-simple"
import { HeroSignup } from "@/registry/gooseui/blocks/hero/hero-signup"
import { HeroWide } from "@/registry/gooseui/blocks/hero/hero-wide"
import { CtaBar } from "@/registry/gooseui/blocks/marketing/cta-bar"
import { CtaSignup } from "@/registry/gooseui/blocks/marketing/cta-signup"
import { LogoGrid } from "@/registry/gooseui/blocks/marketing/logo-grid"
import { LogoMarquee } from "@/registry/gooseui/blocks/marketing/logo-marquee"
import { PlanPicker } from "@/registry/gooseui/blocks/prices/plan-picker"
import { PlanRows } from "@/registry/gooseui/blocks/prices/plan-rows"
import { PriceCards } from "@/registry/gooseui/blocks/prices/price-cards"
import { PriceTable } from "@/registry/gooseui/blocks/prices/price-table"
import { ReviewColumns } from "@/registry/gooseui/blocks/reviews/review-columns"
import { ReviewSlider } from "@/registry/gooseui/blocks/reviews/review-slider"
import { TeamGrid } from "@/registry/gooseui/blocks/team/team-grid"
import { TeamList } from "@/registry/gooseui/blocks/team/team-list"
import { TeamPortraits } from "@/registry/gooseui/blocks/team/team-portraits"

// English texts live in the blocks, so a demo usually adds only the Russian ones.
function demo<P extends object>(
  Block: ComponentType<P>,
  ru: NoInfer<P>,
  wide = false,
  en: Partial<P> = {},
) {
  return function Demo() {
    const block =
      useLocale() === "ru" ? <Block {...ru} /> : <Block {...(en as P)} />
    return wide ? (
      block
    ) : (
      <div className="mx-auto max-w-6xl px-5 py-12 lg:py-24">{block}</div>
    )
  }
}
const photo = (path: string, alt: string) => ({
  src: `/blocks/presets/${path}.webp`,
  alt,
})
const contactsLink = (label: string) => ({ label, href: "#contacts" })

const signup = {
  label: "Почта",
  submit: "Подписаться",
  consent: "Согласен на обработку персональных данных",
  labels: {
    sending: "Отправляем…",
    sent: "Спасибо, напишем вам на почту.",
    failed: "Адрес не отправился. Попробуйте ещё раз.",
    demo: "Это демо, адрес никуда не отправляется.",
    checked: "Адрес заполнен верно. В демо отправка отключена.",
  },
}
const steps = [
  {
    id: "ask",
    title: "Оставьте заявку",
    description: "Напишите адрес и число комнат.",
    time: "2 минуты",
  },
  {
    id: "confirm",
    title: "Подтвердите время",
    description: "Перезвоним, договоримся о дне и цене.",
    time: "В тот же день",
  },
  {
    id: "clean",
    title: "Примите работу",
    description: "Проверьте уборку вместе с клинером и после этого оплатите.",
    time: "3 часа",
  },
]
const numbers = [
  { id: "group", value: "6", label: "человек в группе" },
  { id: "time", value: "2 ч", label: "за гончарным кругом" },
  { id: "ready", value: "14", label: "дней до готовой миски" },
]
const logos = [
  { id: "studio", name: "Студия", mark: <DemoLogo className="size-6" /> },
  { id: "cloud", name: "Облако", mark: <DemoLogo className="size-6" /> },
  { id: "pay", name: "Платежи", mark: <DemoLogo className="size-6" /> },
  { id: "maps", name: "Карты", mark: <DemoLogo className="size-6" /> },
  { id: "care", name: "Забота", mark: <DemoLogo className="size-6" /> },
  { id: "labs", name: "Лаборатория", mark: <DemoLogo className="size-6" /> },
]
const plans = [
  {
    id: "regular",
    name: "Поддерживающая",
    price: "3 900 ₽",
    unit: "за визит",
    description: "Сохраняет порядок между большими уборками.",
    features: ["Пыль и полы", "Кухня снаружи", "Ванная"],
    action: contactsLink("Выбрать"),
  },
  {
    id: "deep",
    name: "Генеральная",
    price: "8 900 ₽",
    unit: "за визит",
    description: "Каждый угол, раз или два в год.",
    features: [
      "Всё из поддерживающей",
      "Духовка и холодильник внутри",
      "Плитка и швы",
    ],
    badge: "Чаще выбирают",
    featured: true,
    action: contactsLink("Выбрать"),
  },
  {
    id: "move",
    name: "После ремонта",
    price: "12 900 ₽",
    unit: "за визит",
    description: "Убираем строительную пыль и следы краски.",
    features: ["Всё из генеральной", "Окна", "Вынос мусора"],
    action: contactsLink("Выбрать"),
  },
]
const questions = [
  {
    question: "Нужно ли быть дома?",
    answer: "Только в начале и в конце. Ключи можно оставить консьержу.",
  },
  {
    question: "Вы привозите свои средства?",
    answer: "Да, и средства, и пылесос.",
  },
  {
    question: "Можно перенести уборку?",
    answer: "Да, бесплатно, если предупредить за день.",
  },
  {
    question: "Как платить?",
    answer: "Картой или наличными, когда вы проверили работу.",
  },
]
const people = [
  {
    id: "anna",
    name: "Анна Соколова",
    image: photo("team/anna", "Анна Соколова в очках и зелёном свитере"),
    role: "Терапевт",
    description: "Лечит кариес и каналы, восстанавливает сколы.",
    action: contactsLink("Записаться"),
  },
  {
    id: "mark",
    name: "Михаил Левин",
    image: photo("team/mark", "Михаил Левин, короткие седые волосы"),
    role: "Хирург",
    description: "Удаляет зубы и ставит импланты.",
    action: contactsLink("Записаться"),
  },
  {
    id: "daria",
    name: "Дарья Орлова",
    image: photo("team/darya", "Дарья Орлова в светлом свитере"),
    role: "Ортодонт",
    description: "Исправляет прикус брекетами и каппами.",
    action: contactsLink("Записаться"),
  },
  {
    id: "oleg",
    name: "Олег Маркин",
    image: photo("team/oleg", "Олег Маркин с короткой бородой"),
    role: "Гигиенист",
    description: "Чистит зубы и помогает выбрать щётку.",
    action: contactsLink("Записаться"),
  },
]
const bookVisit = contactsLink("Book a visit")
const peopleEn = [
  {
    id: "anna",
    name: "Anna Reed",
    image: photo("team/anna", "Anna Reed in glasses and a green sweater"),
    role: "Dentist",
    description: "Treats caries and restores teeth.",
    action: bookVisit,
  },
  {
    id: "mark",
    name: "Mark Olsen",
    image: photo("team/mark", "Mark Olsen, short grey hair"),
    role: "Orthodontist",
    description: "Straightens teeth with braces and clear aligners.",
    action: bookVisit,
  },
  {
    id: "lena",
    name: "Lena Fox",
    image: photo("team/darya", "Lena Fox in a light sweater"),
    role: "Hygienist",
    description: "Cleans teeth and helps to choose a brush.",
    action: bookVisit,
  },
  {
    id: "paul",
    name: "Paul Marsh",
    image: photo("team/oleg", "Paul Marsh with a short beard"),
    role: "Surgeon",
    description: "Removes wisdom teeth and places implants.",
    action: bookVisit,
  },
]
const source = { label: "Пример источника", href: "https://example.com" }
const reviews = [
  {
    id: "first",
    author: "Имя клиента",
    text: "Вставьте сюда исходный текст и сохраните слова автора.",
    rating: 5,
    date: "Май 2026",
    source,
  },
  {
    id: "second",
    author: "Имя клиента",
    text: "Пример текста второго отзыва. Он может быть длиннее первого, блок займёт нужную высоту.",
    rating: 4,
    source,
  },
  {
    id: "third",
    author: "Имя клиента",
    text: "Отзыв без оценки тоже подойдёт.",
    source,
  },
]
const story = {
  title: "Обжариваем дважды в неделю",
  paragraphs: [
    "Зелёное зерно покупаем небольшими партиями. Жарим по вторникам и пятницам, потом даём кофе отдохнуть несколько дней.",
    "Дата обжарки стоит на каждой пачке.",
  ],
  points: ["Зёрна для эспрессо и фильтра", "Помол под вашу кофеварку"],
}
const works = [
  {
    ...photo("pottery/wheel", "Руки формуют глину на круге"),
    caption: "Первый час за кругом",
  },
  {
    ...photo("pottery/hands", "Мастер вытягивает стенки миски"),
    caption: "Вытягиваем стенки",
  },
  {
    ...photo("pottery/glaze", "Ряды ваз с глазурью"),
    caption: "Вазы после глазури",
  },
  {
    ...photo("pottery/pots", "Глиняные горшки и крышки"),
    caption: "Изделия после печи",
  },
]
const viewer = {
  photos: "Фото",
  open: "Открыть фото",
  previous: "Предыдущее фото",
  next: "Следующее фото",
  counter: "{index} из {count}",
}
const hours = {
  openUntil: "Открыто до {time}",
  opensAt: "Закрыто, откроется {day} в {time}",
  closed: "Закрыто",
  allDay: "Круглосуточно",
  route: "Маршрут",
  weekdays: ["пн", "вт", "ср", "чт", "пт", "сб", "вс"],
}
const shared = {
  timeZone: "Europe/Moscow",
  mapHref: "https://yandex.ru/maps/213/moscow/",
  phone: { label: "+7 (000) 000-00-00", href: "tel:+70000000000" },
}
const map = (box: string) =>
  `https://www.openstreetmap.org/export/embed.html?bbox=${box}`
const places = [
  {
    ...shared,
    id: "center",
    name: "В центре",
    address: "Москва, Примерная улица, 12",
    hours: [
      { days: [1, 2, 3, 4, 5], open: "08:00", close: "22:00" },
      { days: [6, 7], open: "09:00", close: "23:00" },
    ],
    mapEmbed: map("37.6000%2C55.7500%2C37.6300%2C55.7620"),
  },
  {
    ...shared,
    id: "park",
    name: "У парка",
    address: "Москва, Садовый переулок, 4",
    note: "Вход со двора.",
    hours: [{ days: [1, 2, 3, 4, 5, 6, 7], open: "10:00", close: "20:00" }],
    mapEmbed: map("37.5900%2C55.7240%2C37.6200%2C55.7360"),
  },
]
const details = [
  {
    id: "phone",
    kind: "phone" as const,
    label: "+7 (000) 000-00-00",
    href: "tel:+70000000000",
  },
  {
    id: "email",
    kind: "email" as const,
    label: "hello@arkelmo.example",
    href: "mailto:hello@arkelmo.example",
  },
  { id: "address", kind: "address" as const, label: "Москва, Примерная, 12" },
]
const footer = {
  links: [
    { label: "Меню", href: "#menu" },
    { label: "Зёрна", href: "#beans" },
    { label: "О нас", href: "#about" },
    { label: "Вопросы", href: "#faq" },
  ],
  contacts: [{ label: "+7 (000) 000-00-00", href: "tel:+70000000000" }],
  note: "© 2026 Arkelmo",
  legal: [{ label: "Политика конфиденциальности", href: "#privacy" }],
  labels: { links: "Разделы", contacts: "Контакты", legal: "Документы" },
}

export const FaqAccordionDemo = demo(FAQAccordion, { items: questions })
export const FooterSimpleDemo = demo(
  FooterSimple,
  { ...footer, navLabel: "Разделы сайта" },
  true,
)
export const FooterColumnsDemo = demo(
  FooterColumns,
  {
    ...footer,
    description: "Кофе своей обжарки.",
    columns: [
      { title: "Разделы", links: footer.links },
      { title: "Контакты", links: footer.contacts },
    ],
  },
  true,
)
export const FooterNewsletterDemo = demo(
  FooterNewsletter,
  {
    ...footer,
    title: "Новые зёрна каждый месяц",
    description: "Одно письмо о том, что мы обжарили и как это заварить.",
    signup,
    navLabel: "Разделы сайта",
  },
  true,
)

export const HeroSignupDemo = demo(
  HeroSignup,
  {
    title: "Гончарные занятия для новичков",
    description: "Оставьте почту, напишем, когда откроем новые даты.",
    signup: { ...signup, submit: "Узнать первым" },
    facts: ["Два письма в месяц", "Отписка в один клик"],
    image: photo("pottery/hands", "Руки формуют миску на гончарном круге"),
  },
  true,
)
export const HeroWideDemo = demo(
  HeroWide,
  {
    title: "Кофе своей обжарки",
    description: "Эспрессо, фильтр и свежая выпечка с восьми утра.",
    action: { label: "Открыть меню", href: "#menu" },
    secondary: { label: "Адреса", href: "#locations" },
    image: photo("coffee/cup", "Капучино с печеньем на столе у окна"),
  },
  true,
)
export const FeatureSplitDemo = demo(FeatureSplit, {
  title: "Почему с нами спокойно",
  items: [
    {
      id: "time",
      icon: Clock,
      title: "Приезжаем вовремя",
      description: "Вы выбираете окно в два часа. Когда выедем, позвоним.",
    },
    {
      id: "price",
      icon: FileText,
      title: "Цена не меняется",
      description: "Она зависит от числа комнат и известна заранее.",
    },
    {
      id: "safe",
      icon: ShieldCheck,
      title: "Вещи застрахованы",
      description: "Если что-то сломаем, оплатим ремонт или замену.",
    },
  ],
})
export const FeaturePhotoDemo = demo(FeaturePhoto, {
  title: "Как проходит занятие",
  image: photo("pottery/wheel", "Руки формуют глину на гончарном круге"),
  items: [
    {
      id: "group",
      icon: UsersRound,
      title: "Шесть человек в группе",
      description: "Мастер успевает подойти к каждому.",
    },
    {
      id: "time",
      icon: Clock,
      title: "Два часа за кругом",
      description: "Глина, инструменты и фартук уже ждут.",
    },
    {
      id: "glaze",
      icon: Palette,
      title: "Свой цвет глазури",
      description: "Выберите его по образцам на стене.",
    },
  ],
})
export const FeatureTableDemo = demo(FeatureTable, {
  title: "Что входит",
  items: [
    {
      id: "time",
      icon: Clock,
      title: "Точное время",
      description: "Приезжаем в выбранное окно.",
    },
    {
      id: "price",
      icon: FileText,
      title: "Одна цена",
      description: "Вы знаете её до начала работы.",
    },
    {
      id: "safe",
      icon: ShieldCheck,
      title: "Страховка",
      description: "Оплатим всё, что сломаем.",
    },
    {
      id: "eco",
      icon: Leaf,
      title: "Мягкие средства",
      description: "Безопасны для детей и животных.",
    },
    {
      id: "own",
      icon: Truck,
      title: "Своя техника",
      description: "Пылесос, швабры и салфетки привезём.",
    },
    {
      id: "pay",
      icon: Wallet,
      title: "Оплата после",
      description: "Картой или наличными.",
    },
  ],
})
export const StepCardsDemo = demo(StepCards, {
  title: "Как это работает",
  items: steps,
})
export const StepTimelineDemo = demo(StepTimeline, {
  title: "Как это работает",
  items: steps,
})
export const NumbersPanelDemo = demo(NumbersPanel, { items: numbers })
export const NumbersBesideDemo = demo(NumbersBeside, {
  title: "Небольшая мастерская",
  description: "Группы маленькие, поэтому каждый уходит со своей миской.",
  items: numbers,
})
export const LogoGridDemo = demo(LogoGrid, {
  title: "Продукты Arkelmo",
  items: logos,
})
export const LogoMarqueeDemo = demo(LogoMarquee, {
  title: "Продукты Arkelmo",
  pauseLabel: "Остановить строку",
  items: logos,
})
export const PlanPickerDemo = demo(PlanPicker, { title: "Цены", items: plans })
export const PlanRowsDemo = demo(PlanRows, { title: "Цены", items: plans })
export const PriceCardsDemo = demo(PriceCards, {
  title: "Кофейное меню",
  groups: [
    {
      id: "popular",
      title: "Заказывают чаще всего",
      items: [
        {
          id: "latte",
          name: "Латте",
          description: "Двойной эспрессо и много мягкого молока",
          image: photo("coffee/latte", "Латте с рисунком на пенке"),
          prices: [
            { label: "250 мл", value: "280 ₽" },
            { label: "350 мл", value: "330 ₽" },
          ],
        },
        {
          id: "filter",
          name: "Воронка",
          description: "Варим вручную, около четырёх минут",
          image: photo("coffee/filter", "Кофе заваривают через воронку"),
          prices: [{ label: "300 мл", value: "340 ₽" }],
        },
        {
          id: "croissant",
          name: "Круассан",
          description: "Печём здесь каждое утро",
          image: photo("coffee/cake", "Круассаны на тёмной тарелке"),
          prices: [{ value: "210 ₽" }],
          tag: "Новинка",
        },
      ],
    },
  ],
})
export const PriceTableDemo = demo(PriceTable, {
  title: "Цены",
  nameLabel: "Услуга",
  priceLabel: "Цена",
  groups: [
    {
      id: "home",
      title: "Уборка квартиры",
      items: [
        {
          id: "regular",
          name: "Поддерживающая",
          description: "Пыль, полы, кухня и ванная",
          prices: [
            { label: "1 комната", value: "3 900 ₽" },
            { label: "2 комнаты", value: "4 900 ₽" },
            { label: "3 комнаты", value: "5 900 ₽" },
          ],
        },
        {
          id: "deep",
          name: "Генеральная",
          description: "Ещё плитка, духовка и холодильник",
          prices: [
            { label: "1 комната", value: "8 900 ₽" },
            { label: "2 комнаты", value: "10 900 ₽" },
            { label: "3 комнаты", value: "12 900 ₽" },
          ],
        },
        {
          id: "windows",
          name: "Окна",
          prices: [
            { label: "1 комната", value: "1 900 ₽" },
            { label: "2 комнаты", value: "2 900 ₽" },
          ],
        },
      ],
    },
  ],
})
export const FaqColumnsDemo = demo(FaqColumns, {
  title: "Вопросы",
  items: questions,
})
export const FaqCardsDemo = demo(FaqCards, {
  title: "Вопросы",
  items: questions,
  action: contactsLink("Задать вопрос"),
})
export const ContactCardsDemo = demo(ContactCards, {
  title: "Контакты",
  details,
  labels: {
    phone: "Телефон",
    email: "Почта",
    address: "Адрес",
    time: "Часы работы",
  },
})
export const ContactPhotoDemo = demo(ContactPhoto, {
  title: "Приходите на занятие",
  description: "Оставьте телефон, поможем выбрать день.",
  image: photo("pottery/glaze", "Ряды ваз с глазурью"),
  details,
  fields: { name: "Имя", phone: "Телефон", message: "Комментарий" },
  submit: "Записаться",
  consent: signup.consent,
  country: "RU",
  locale: "ru",
  labels: {
    sending: "Отправляем…",
    sent: "Спасибо, скоро перезвоним.",
    failed: "Заявка не отправилась. Попробуйте ещё раз.",
    demo: "Это демо, заявка никуда не отправляется.",
    checked: "Поля заполнены верно. В демо отправка отключена.",
  },
  phoneLabels: {
    country: "Страна",
    search: "Найти страну",
    empty: "Страна не найдена",
    incomplete: "Введите номер целиком",
    required: "Введите номер телефона",
  },
})
export const LocationListDemo = demo(LocationList, {
  title: "Где нас найти",
  places,
  labels: hours,
})
export const LocationMapDemo = demo(LocationMap, {
  title: "Где нас найти",
  places,
  labels: {
    ...hours,
    show: "Показать карту",
    source: "Карта загрузится с сайта {host}",
    map: "Карта",
  },
})
export const TeamGridDemo = demo(
  TeamGrid,
  { title: "Наши врачи", people: people.slice(0, 3) },
  false,
  { people: peopleEn.slice(0, 3) },
)
export const TeamListDemo = demo(
  TeamList,
  { title: "Наши врачи", people },
  false,
  { people: peopleEn },
)
export const TeamPortraitsDemo = demo(
  TeamPortraits,
  { title: "Наши врачи", people },
  false,
  { people: peopleEn },
)
export const ReviewSliderDemo = demo(ReviewSlider, {
  title: "Отзывы",
  reviews,
  ratingLabel: "Оценка {value} из {max}",
  labels: {
    reviews: "Отзывы",
    previous: "Предыдущий отзыв",
    next: "Следующий отзыв",
  },
})
export const ReviewColumnsDemo = demo(ReviewColumns, {
  title: "Отзывы",
  reviews,
  ratingLabel: "Оценка {value} из {max}",
})
export const StoryWideDemo = demo(StoryWide, {
  ...story,
  image: photo("coffee/machine", "Эспрессо льётся в белую чашку"),
})
export const StoryPanelDemo = demo(StoryPanel, {
  ...story,
  image: photo("coffee/filter", "Кофе заваривают через воронку"),
})
export const GalleryCaptionsDemo = demo(GalleryCaptions, {
  title: "Наши работы",
  photos: works,
  labels: viewer,
})
export const GalleryStripDemo = demo(GalleryStrip, {
  title: "Наши работы",
  photos: works,
  labels: viewer,
})
export const CtaBarDemo = demo(CtaBar, {
  title: "Не знаете, какие зёрна взять?",
  description: "Расскажите, как варите кофе, и мы подберём пачку.",
  action: contactsLink("Спросить бариста"),
})
export const CtaSignupDemo = demo(CtaSignup, {
  title: "Новые зёрна каждый месяц",
  description: "Одно письмо о том, что мы обжарили и как это заварить.",
  signup,
})
export const FooterContactsDemo = demo(
  FooterContacts,
  {
    ...footer,
    description: "Кофе своей обжарки.",
    address: "Москва, Примерная улица, 12",
    hours: "Каждый день с 8 до 22",
  },
  true,
)
export const FooterLineDemo = demo(FooterLine, footer, true)
