import { Check, Minus } from "lucide-react"
import {
  type Collection,
  type DataField,
  findField,
  isUnknown,
  type Rec,
} from "@/registry/gooseui/lib/admin-core"

export type RecordValueProps = {
  field: DataField
  value: unknown
  locale: string
  timeZone?: string
  labels: { yes: string; no: string; unknown: string }
  /** Show the unknown as an empty cell instead of a word */
  quiet?: boolean
}

/** Date as people read it. A partial one stays partial: "2019", "May 2019" */
export function formatDate(
  text: string,
  locale: string,
  options: { time?: boolean; timeZone?: string } = {},
) {
  const [, year, month, day] =
    /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(text) ?? []
  if (!year) return text
  if (options.time && text.length > 10)
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: options.timeZone,
    }).format(new Date(text))
  if (!month) return year
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: day ? "short" : "long",
    day: day ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(
    new Date(Date.UTC(Number(year), Number(month) - 1, Number(day ?? 1))),
  )
}

/** "price, notes" to "Price, Notes". A word that is not a field stays as it is */
export const fieldNames = (collection: Collection, names: string) =>
  names
    .split(", ")
    .filter(Boolean)
    .map((name) => findField(collection, name)?.label ?? name)
    .join(", ")

/** One line of text for a value: list cells, titles of rows, comparison */
export function valueText(
  field: DataField,
  value: unknown,
  {
    locale,
    timeZone,
    labels,
  }: Omit<RecordValueProps, "field" | "value" | "quiet">,
): string {
  if (field.type === "checkbox") return value ? labels.yes : labels.no
  if (isUnknown(value)) return ""
  switch (field.type) {
    case "number": {
      const number =
        typeof value === "number" ? value.toLocaleString(locale) : String(value)
      return field.unit ? `${number}\u00a0${field.unit}` : number
    }
    case "select":
      return (
        field.options.find((option) => option.value === value)?.label ??
        String(value)
      )
    case "date":
      return formatDate(String(value), locale, { time: field.time, timeZone })
    case "group":
      return field.fields
        .map((inner) =>
          valueText(inner, (value as Rec)[inner.name], {
            locale,
            timeZone,
            labels,
          }),
        )
        .filter(Boolean)
        .join(", ")
    case "array":
      return String((value as unknown[]).length)
    default:
      return String(value)
  }
}

/** Value of a field for reading */
export function RecordValue({
  field,
  value,
  quiet = false,
  ...options
}: RecordValueProps) {
  const { labels } = options
  if (field.type === "checkbox") {
    const Icon = value ? Check : Minus
    return (
      <span className="inline-flex items-center">
        <Icon
          aria-hidden="true"
          className={
            value ? "size-4 text-primary" : "size-4 text-muted-foreground"
          }
        />
        <span className="sr-only">{value ? labels.yes : labels.no}</span>
      </span>
    )
  }
  if (isUnknown(value))
    return quiet ? (
      <span className="sr-only">{labels.unknown}</span>
    ) : (
      <span className="text-muted-foreground">{labels.unknown}</span>
    )
  if (field.type === "image")
    // The address comes from the site, its size is set by the parent
    return (
      <img
        src={String(value)}
        alt=""
        loading="lazy"
        className="size-10 rounded-sm bg-muted object-cover"
      />
    )
  return <>{valueText(field, value, options)}</>
}
