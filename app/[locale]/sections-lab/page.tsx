import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { getBlockById, getBlockComponent } from "@/lib/blocks"
import { BLOCKS_ENABLED } from "@/lib/config/features"

export const metadata = {
  title: { absolute: "Варианты секций" },
  robots: { index: false },
}

const hyper = (group: string, name: string) => ({
  name: `HyperUI: ${name}`,
  href: `https://www.hyperui.dev/components/${group}`,
})
const meraki = (path: string) => ({
  name: `Meraki UI: ${path}`,
  href: `https://github.com/merakiui/merakiui/blob/HEAD/components/${path}.html`,
})
const tailark = (path: string) => ({
  name: `Tailark: ${path}`,
  href: `https://github.com/tailark/blocks/tree/HEAD/registry/bases/radix/${path.replace("/", "/blocks/")}`,
})
const flowbite = (page: string, name: string) => ({
  name: `Flowbite: ${name}`,
  href: `https://flowbite.com/docs/components/${page}/`,
})

/** Section types. The second part names the layout that gave the idea. */
const groups: [
  string,
  string[],
  Record<string, { name: string; href: string }>,
][] = [
  [
    "Первый экран",
    ["hero-01", "hero-02", "hero-15", "hero-16"],
    {
      "hero-17": meraki("heros/ImageWithNewsletter"),
      "hero-18": tailark("mist/hero-section"),
    },
  ],
  [
    "Преимущества",
    ["benefits-01", "benefits-02"],
    {
      "benefits-03": hyper("marketing/feature-grids", "List with content"),
      "benefits-04": meraki("features/GridListWithImage"),
      "benefits-05": hyper("marketing/feature-grids", "Grid with list items"),
    },
  ],
  [
    "Шаги",
    ["steps-01"],
    {
      "steps-02": hyper("marketing/feature-grids", "Numbered steps"),
      "steps-03": hyper("application/timelines", "Vertical"),
    },
  ],
  [
    "Цифры",
    ["numbers-01"],
    {
      "numbers-02": tailark("mist/stats"),
      "numbers-03": tailark("mist/stats"),
    },
  ],
  [
    "Логотипы",
    ["logos-01"],
    {
      "logos-02": hyper("marketing/logo-clouds", "Grid"),
      "logos-03": tailark("dusk/logo-cloud"),
    },
  ],
  [
    "Тарифы",
    ["plans-01"],
    {
      "plans-02": meraki("pricing/CheckboxWithDetails"),
      "plans-03": hyper(
        "marketing/pricing",
        "Tier, description, price and features",
      ),
    },
  ],
  [
    "Прайс и меню",
    ["prices-01"],
    {
      "prices-02": hyper("marketing/product-cards", "Basic"),
      "prices-03": flowbite("tables", "Table caption"),
    },
  ],
  [
    "Вопросы",
    ["faq-01", "faq-02"],
    {
      "faq-03": meraki("faq/Grid"),
      "faq-04": hyper("marketing/faqs", "Base with chevrons"),
    },
  ],
  [
    "Контакты",
    ["contact-01"],
    {
      "contact-02": meraki("contact/Grid"),
      "contact-03": meraki("contact/BGImage"),
    },
  ],
  [
    "Адреса",
    ["locations-01"],
    {
      "locations-02": meraki("contact/TwoColumn"),
      "locations-03": meraki("contact/Map"),
    },
  ],
  [
    "Команда",
    ["team-01"],
    {
      "team-02": hyper("marketing/team-sections", "Grouped by department"),
      "team-03": meraki("teams/Cards2x2"),
    },
  ],
  [
    "Отзывы",
    ["reviews-01"],
    {
      "reviews-02": meraki("testimonials/Slider"),
      "reviews-03": tailark("mist/testimonials"),
    },
  ],
  [
    "Рассказ",
    ["story-01"],
    {
      "story-02": hyper(
        "marketing/sections",
        "Content with image, vertical split",
      ),
      "story-03": hyper("marketing/sections", "Content with image, 1/2 grid"),
    },
  ],
  [
    "Фото",
    ["gallery-01"],
    {
      "gallery-02": meraki("portfolio/Cards"),
      "gallery-03": flowbite("gallery", "Gallery with slider"),
    },
  ],
  [
    "Призыв",
    ["cta-01"],
    {
      "cta-02": hyper("marketing/ctas", "Banner"),
      "cta-03": meraki("cta/Form"),
    },
  ],
  [
    "Подвал",
    ["footer-01", "footer-02", "footer-03"],
    {
      "footer-04": hyper("marketing/footers", "Company info"),
      "footer-05": hyper("marketing/footers", "Row"),
    },
  ],
]

function Item({
  id,
  source,
}: {
  id: string
  source?: { name: string; href: string }
}) {
  const block = getBlockById(id)
  const Block = getBlockComponent(id)
  if (!block || !Block) return null
  return (
    <article id={id} className="scroll-mt-16 border-b" aria-label={block.name}>
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 bg-muted px-5 py-3 text-sm">
        <a href={`/blocks/preview/${id}?locale=ru`} className="font-semibold">
          {block.name}
        </a>
        <span>{id}</span>
        {source ? (
          <a
            href={source.href}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4"
          >
            идея: {source.name}
          </a>
        ) : (
          <span>было раньше</span>
        )}
      </p>
      <Block />
    </article>
  )
}

/** Every layout of every section on one page, to compare them side by side. */
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  if (!BLOCKS_ENABLED) notFound()
  setRequestLocale((await params).locale)
  return (
    <main>
      <nav
        aria-label="Типы секций"
        className="sticky top-0 z-40 flex gap-x-5 overflow-x-auto border-b bg-background px-5 py-3 text-sm whitespace-nowrap"
      >
        {groups.map(([title], index) => (
          <a key={title} href={`#type-${index}`} className="py-1">
            {title}
          </a>
        ))}
      </nav>
      {groups.map(([title, old, added], index) => (
        <section
          key={title}
          id={`type-${index}`}
          aria-label={title}
          className="scroll-mt-14"
        >
          <h2 className="px-5 pt-14 pb-5 text-4xl font-semibold">{title}</h2>
          {old.map((id) => (
            <Item key={id} id={id} />
          ))}
          {Object.entries(added).map(([id, source]) => (
            <Item key={id} id={id} source={source} />
          ))}
        </section>
      ))}
    </main>
  )
}
