import type { ReactNode } from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { Sparkline } from "@/registry/gooseui/ui/sparkline"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/gooseui/ui/table"

type DemoProps = { locale: Locale }

const en = {
  labels: { first: "first", last: "last", empty: "No data" },
  visits: "Visits",
  course: "Course",
  orders: "Orders",
  week: "Week",
  courses: ["Web development", "Photography", "Ceramics"],
  gap: "Readings of the thermostat",
  rating: "Rating of the course",
  plain: "Without minSpan",
  calm: "minSpan={0.5}",
  one: "One point",
  none: "Empty list",
  tones: {
    success: "Paid orders",
    warning: "Free seats",
    danger: "Refunds",
    info: "Questions",
  },
}

const content: Dict<typeof en> = {
  en,
  ru: {
    labels: { first: "в начале", last: "в конце", empty: "Нет данных" },
    visits: "Посещения",
    course: "Курс",
    orders: "Заказы",
    week: "Неделя",
    courses: ["Веб-разработка", "Фотография", "Керамика"],
    gap: "Показания термостата",
    rating: "Оценка курса",
    plain: "Без minSpan",
    calm: "minSpan={0.5}",
    one: "Одна точка",
    none: "Пустой список",
    tones: {
      success: "Оплаченные заказы",
      warning: "Свободные места",
      danger: "Возвраты",
      info: "Вопросы",
    },
  },
}

/** Days from Monday, 14 December 2026 */
function days(locale: Locale, values: (number | null)[]) {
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

const VISITS = [820, 910, 870, 990, 1040, 760, 700, 960, 1080, 1120, 1190, 1240]
const RATING = [4.82, 4.81, 4.83, 4.82, 4.81, 4.82, 4.83]

export function SparklinePreview({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <Sparkline
      className="max-w-72"
      label={t.visits}
      points={days(locale, VISITS)}
      locale={locale}
      labels={t.labels}
    />
  )
}

export function SparklineTableDemo({ locale }: DemoProps) {
  const t = content[locale]
  const rows = [
    [148, 171, 163, 189, 204, 196, 213],
    [96, 92, 95, 88, 90, 84, 81],
    [12, 14, 11, 15, 13, 14, 16],
  ]
  return (
    <Table className="bg-card">
      <TableHeader>
        <TableRow>
          <TableHead>{t.course}</TableHead>
          <TableHead className="text-end">{t.orders}</TableHead>
          <TableHead className="w-32">{t.week}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((values, i) => (
          <TableRow key={t.courses[i]}>
            <TableCell className="font-medium">{t.courses[i]}</TableCell>
            <TableCell className="text-end tabular-nums">
              {new Intl.NumberFormat(locale).format(
                values.reduce((sum, value) => sum + value),
              )}
            </TableCell>
            <TableCell>
              <Sparkline
                className="h-8 w-28"
                label={t.courses[i]}
                points={days(locale, values)}
                locale={locale}
                labels={t.labels}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function Named({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border bg-card p-4">
      <p className="mb-2 text-sm text-muted-foreground">{name}</p>
      {children}
    </div>
  )
}

export function SparklineGapDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <div className="mx-auto max-w-80">
      <Named name={t.gap}>
        <Sparkline
          label={t.gap}
          points={days(locale, [
            19.5,
            20.1,
            20.4,
            null,
            21,
            null,
            null,
            20.6,
            20.2,
            20.9,
            21.3,
          ])}
          formatValue={
            new Intl.NumberFormat(locale, { style: "unit", unit: "celsius" })
              .format
          }
          labels={t.labels}
        />
      </Named>
    </div>
  )
}

export function SparklineSpanDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
      {[0, 0.5].map((minSpan) => (
        <Named key={minSpan} name={minSpan ? t.calm : t.plain}>
          <Sparkline
            label={t.rating}
            points={days(locale, RATING)}
            minSpan={minSpan}
            locale={locale}
            labels={t.labels}
          />
        </Named>
      ))}
    </div>
  )
}

export function SparklineEmptyDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
      {[[12], []].map((values) => (
        <Named key={values.length} name={values.length ? t.one : t.none}>
          <Sparkline
            label={t.orders}
            points={days(locale, values)}
            locale={locale}
            labels={t.labels}
          />
        </Named>
      ))}
    </div>
  )
}

export function SparklineToneDemo({ locale }: DemoProps) {
  const t = content[locale]
  const values = {
    success: [31, 34, 33, 38, 42, 40, 47],
    warning: [22, 19, 17, 12, 9, 6, 3],
    danger: [2, 3, 2, 4, 6, 5, 8],
    info: [14, 11, 16, 12, 15, 13, 14],
  }
  const tones = Object.keys(values) as (keyof typeof values)[]
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
      {tones.map((tone, i) => (
        <Named key={tone} name={t.tones[tone]}>
          <Sparkline
            label={t.tones[tone]}
            points={days(locale, values[tone])}
            tone={tone}
            fill={i < 2}
            locale={locale}
            labels={t.labels}
          />
        </Named>
      ))}
    </div>
  )
}
