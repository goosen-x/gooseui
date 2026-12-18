import { useLocale } from "next-intl"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { PropsTableScroll } from "./props-table-scroll"

const en = {
  title: "Props",
  prop: "Prop",
  type: "Type",
  default: "Default",
  description: "Description",
  previous: "Scroll table back",
  next: "Scroll table forward",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Пропсы",
    prop: "Проп",
    type: "Тип",
    default: "По умолчанию",
    description: "Описание",
    previous: "Прокрутить таблицу назад",
    next: "Прокрутить таблицу вперёд",
  },
}

interface PropItem {
  name: string
  type: string
  default?: string
  description: string
}

interface DocsPropsTableProps {
  /** Array of props to display */
  props: PropItem[]
}

/**
 * Props table for documentation pages
 *
 * Usage:
 * ```tsx
 * <DocsPropsTable
 *   props={[
 *     { name: "variant", type: "string", default: '"default"', description: "Style variant" },
 *     { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Button size" },
 *   ]}
 * />
 * ```
 */
export function DocsPropsTable({ props }: DocsPropsTableProps) {
  const t = content[useLocale() as Locale]

  return (
    <div className="space-y-4">
      <h2
        id="props"
        className="scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
      >
        {t.title}
      </h2>
      <PropsTableScroll label={t.title} previous={t.previous} next={t.next}>
        <table className="w-full text-sm min-w-[31.25rem]">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-3 font-medium">{t.prop}</th>
              <th className="text-left p-3 font-medium">{t.type}</th>
              <th className="text-left p-3 font-medium">{t.default}</th>
              <th className="text-left p-3 font-medium">{t.description}</th>
            </tr>
          </thead>
          <tbody>
            {props.map((prop, index) => (
              <tr key={prop.name} className={index > 0 ? "border-t" : ""}>
                <td className="p-3 font-mono text-xs">{prop.name}</td>
                <td className="p-3 font-mono text-xs">{prop.type}</td>
                <td className="p-3 font-mono text-xs">{prop.default || "-"}</td>
                <td className="p-3">{prop.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </PropsTableScroll>
    </div>
  )
}
