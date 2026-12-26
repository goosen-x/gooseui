import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { Sparkline } from "@/registry/gooseui/ui/sparkline"
import { StatCard } from "@/registry/gooseui/ui/stat-card"
import { LoadingDemo } from "./loading-demo"

type DemoProps = { locale: Locale }

const en = {
  orders: "Orders this week",
  refunds: "Refunds",
  visits: "Visits",
  seats: "Seats taken",
  seatsValue: "31 of 40",
  seatsChange: "+4 seats",
  than: "vs last week",
  since: "since Monday",
  loading: {
    orders: "Orders this week",
    than: "vs last week",
    bank: "Bank payments",
    bankText: "The report comes at 18:00",
    refunds: "Refunds today",
    refundsText: "there were 2 yesterday",
    again: "Load again",
  },
}

const content: Dict<typeof en> = {
  en,
  ru: {
    orders: "Заказы за неделю",
    refunds: "Возвраты",
    visits: "Посещения",
    seats: "Занято мест",
    seatsValue: "31 из 40",
    seatsChange: "+4 места",
    than: "к прошлой неделе",
    since: "с понедельника",
    loading: {
      orders: "Заказы за неделю",
      than: "к прошлой неделе",
      bank: "Платежи через банк",
      bankText: "Отчёт придёт в 18:00",
      refunds: "Возвраты сегодня",
      refundsText: "вчера было 2",
      again: "Загрузить снова",
    },
  },
}

/** Seven days from Monday, 14 December 2026 */
function week(locale: Locale, values: number[]) {
  const day = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
  return values.map((value, i) => ({
    label: day.format(Date.UTC(2026, 11, 14 + i)),
    value,
  }))
}

function OrdersChart({ locale }: DemoProps) {
  return (
    <Sparkline
      label={content[locale].orders}
      points={week(locale, [148, 171, 163, 189, 204, 196, 213])}
      locale={locale}
      labels={
        locale === "ru"
          ? { first: "в начале", last: "в конце", empty: "Нет данных" }
          : undefined
      }
    />
  )
}

export function StatPreview({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <StatCard
      className="w-full max-w-64"
      label={t.orders}
      value={1284}
      change={12}
      description={t.than}
      locale={locale}
      chart={<OrdersChart locale={locale} />}
    />
  )
}

export function GoodWhenDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
      <StatCard
        label={t.orders}
        value={1284}
        change={12}
        description={t.than}
        locale={locale}
      />
      <StatCard
        label={t.refunds}
        value={9}
        change={50}
        goodWhen="down"
        description={t.than}
        locale={locale}
      />
      <StatCard
        label={t.visits}
        value={8420}
        change={-3.4}
        description={t.than}
        locale={locale}
      />
      <StatCard
        label={t.seats}
        value={t.seatsValue}
        change={t.seatsChange}
        description={t.since}
      />
    </div>
  )
}

export function StatesDemo({ locale }: DemoProps) {
  return (
    <LoadingDemo
      text={content[locale].loading}
      locale={locale}
      labels={
        locale === "ru"
          ? { loading: "Загружается", missing: "Нет данных" }
          : undefined
      }
    />
  )
}

export function LinkDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
      <StatCard
        label={t.orders}
        value={1284}
        change={12}
        description={t.than}
        href="#examples"
        locale={locale}
        chart={<OrdersChart locale={locale} />}
      />
      <StatCard
        value={t.seatsValue}
        change={t.seatsChange}
        description={t.since}
        asChild
      >
        <Link href="/docs/components/stat-card#examples">{t.seats}</Link>
      </StatCard>
    </div>
  )
}
