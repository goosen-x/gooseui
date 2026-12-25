import { useLocale } from "next-intl"
import type { Locale } from "@/i18n/routing"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import { Marquee } from "@/registry/gooseui/ui/marquee"

// Products of an invented company
const products = [
  "Studio",
  "Cloud",
  "Pay",
  "Maps",
  "Care",
  "Labs",
  "Mail",
  "Notes",
]

function Product({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
      <DemoLogo className="size-6" />
      <span className="text-lg font-semibold tracking-tight whitespace-nowrap">
        {name}
      </span>
    </div>
  )
}

export function MarqueeDemo() {
  return (
    <Marquee className="w-full" pauseOnHover>
      {products.map((name) => (
        <Product key={name} name={name} />
      ))}
    </Marquee>
  )
}

export function MarqueeRowsDemo() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Marquee duration={12} repeat={4} gap={16}>
        {products.slice(0, 4).map((name) => (
          <span
            key={name}
            className="rounded-full border bg-background px-4 py-1.5 text-sm"
          >
            {name}
          </span>
        ))}
      </Marquee>
      <Marquee duration={8} repeat={4} gap={16} reverse>
        {products.slice(4).map((name) => (
          <span
            key={name}
            className="rounded-full border bg-background px-4 py-1.5 text-sm"
          >
            {name}
          </span>
        ))}
      </Marquee>
    </div>
  )
}

const updates = {
  en: [
    "Release 2.4 is out",
    "New regions in Asia",
    "Dark mode for reports",
    "Faster exports",
    "Audit log for teams",
  ],
  ru: [
    "Вышел релиз 2.4",
    "Новые регионы в Азии",
    "Тёмная тема для отчётов",
    "Экспорт стал быстрее",
    "Журнал действий для команд",
  ],
}

export function MarqueeVerticalDemo() {
  const items = updates[useLocale() as Locale]
  return (
    <Marquee vertical duration={14} gap={12} pauseOnHover className="h-56 w-64">
      {items.map((text) => (
        <div
          key={text}
          className="rounded-lg border bg-card px-4 py-3 text-sm shadow-xs"
        >
          {text}
        </div>
      ))}
    </Marquee>
  )
}

export function MarqueeShortDemo() {
  return (
    <Marquee className="w-full" duration={8} repeat={8} gap={48}>
      {products.slice(0, 2).map((name) => (
        <Product key={name} name={name} />
      ))}
    </Marquee>
  )
}
