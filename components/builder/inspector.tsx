"use client"

import { ArrowDown, ArrowUp, Copy, Plus, Trash2, X } from "lucide-react"
import { useId, useState } from "react"
import type { SiteDocument, SiteSection } from "@/lib/builder/document"
import type { Change } from "@/lib/builder/operations"
import { Button } from "@/registry/gooseui/ui/button"
import { DetailsAccordionItem } from "@/registry/gooseui/ui/details-accordion"
import { Field, FieldLabel } from "@/registry/gooseui/ui/field"
import { Input } from "@/registry/gooseui/ui/input"
import { Select, SelectOption } from "@/registry/gooseui/ui/select"
import { Textarea } from "@/registry/gooseui/ui/textarea"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/gooseui/ui/toggle-group"
import s from "./editor.module.css"
import {
  core,
  kind,
  layoutName,
  localId,
  nextId,
  reasonText,
  sectionName,
} from "./model"

const names: Record<string, string> = {
  title: "Заголовок",
  name: "Название",
  description: "Описание",
  brand: "Бренд",
  label: "Подпись",
  text: "Текст",
  note: "Примечание",
  price: "Цена",
  value: "Значение",
  images: "Фотографии",
  image: "Фото",
  eyebrow: "Надзаголовок",
  href: "Адрес ссылки",
  address: "Адрес",
  src: "Адрес изображения",
  alt: "Описание изображения",
  items: "Пункты",
  facts: "Детали",
  action: "Основная кнопка",
  secondary: "Вторая кнопка",
  target: "Переход",
  answer: "Ответ",
  question: "Вопрос",
  caption: "Подпись",
  links: "Ссылки",
  phone: "Телефон",
  hours: "Время работы",
  days: "Дни недели",
  open: "Открытие",
  close: "Закрытие",
  mapHref: "Ссылка на карту",
  mapEmbed: "Встроенная карта",
  timeZone: "Часовой пояс",
  searchAction: "Адрес поиска",
  cta: "Кнопка",
  role: "Должность",
  people: "Команда",
  time: "Время",
  priceUnit: "Единица",
  features: "Условия",
  groups: "Группы",
  prices: "Цены",
  unit: "Единица",
  paragraphs: "Абзацы",
  message: "Сообщение",
  submit: "Подтверждение",
  legal: "Документы",
  places: "Адреса",
  details: "Детали",
  consent: "Согласие",
  topic: "Тема",
  attributes: "Характеристики",
  values: "Значения",
  badge: "Метка",
  link: "Ссылка",
  app: "Приложение",
  services: "Услуги",
  reviews: "Отзывы",
  author: "Автор",
  source: "Источник",
  date: "Дата",
  email: "Электронная почта",
  tag: "Метка",
  logo: "Логотип",
  signup: "Подписка",
  buttons: "Кнопки",
}
const reserved = new Set([
  "id",
  "version",
  "icon",
  "kind",
  "state",
  "intent",
  "priorityId",
  "delivery",
  "skipped",
])
type ObjectValue = Record<string, unknown>
type Edit = (value: unknown, group?: string) => boolean
type Options = {
  ru: boolean
  doc: SiteDocument
  update: Edit
  value: unknown
  path: string
  name: string
}

function TextValue({
  value,
  label,
  path,
  update,
  long,
  ru,
}: {
  value: string
  label: string
  path: string
  update: Edit
  long: boolean
  ru: boolean
}) {
  const [pending, setPending] = useState<string>()
  const id = useId()
  const Control = long ? Textarea : Input
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Control
        id={id}
        data-field={path}
        value={pending ?? value}
        aria-invalid={pending !== undefined}
        onChange={(e) => {
          const text = e.currentTarget.value
          setPending(update(text, path) ? undefined : text)
        }}
        onBlur={() => setPending(undefined)}
      />
      {pending !== undefined && (
        <small role="alert" className={s.invalid}>
          {ru
            ? "Проверьте значение. Пока сохранён предыдущий текст."
            : "Check this value. The previous text is still saved."}
        </small>
      )}
    </Field>
  )
}

function Value({
  ru,
  doc,
  name,
  value,
  update,
  path,
}: Options): React.ReactNode {
  const label = ru
    ? (names[name] ?? name)
    : name.charAt(0).toUpperCase() + name.slice(1)
  const field = useId()
  if (typeof value === "string")
    return (
      <TextValue
        ru={ru}
        label={label}
        path={path}
        value={value}
        update={update}
        long={["description", "answer", "text", "paragraphs"].includes(name)}
      />
    )
  if (Array.isArray(value)) {
    if (name === "days" && value.every((day) => typeof day === "number")) {
      const labels = ru
        ? [
            "Понедельник",
            "Вторник",
            "Среда",
            "Четверг",
            "Пятница",
            "Суббота",
            "Воскресенье",
          ]
        : [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ]
      const short = ru
        ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
        : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      return (
        <fieldset>
          <legend>{ru ? "Дни недели" : "Days of the week"}</legend>
          <ToggleGroup
            type="multiple"
            size="icon"
            spacing={1}
            className="mt-2 flex-wrap"
            aria-label={label}
            value={value.map(String)}
            onValueChange={(selected) => {
              if (selected.length)
                update(selected.map(Number).sort((a, b) => a - b))
            }}
          >
            {labels.map((name, i) => (
              <ToggleGroupItem
                key={name}
                value={String(i + 1)}
                aria-label={name}
                disabled={
                  value.includes(i + 1) && !value.some((d) => d !== i + 1)
                }
              >
                {short[i]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </fieldset>
      )
    }
    const canLink =
      name === "links" &&
      value.every((item) => typeof item?.label === "string" && item?.target)
    const addLink = () => {
      const id = "link-" + localId()
      update([
        ...value,
        {
          id,
          label: ru ? "Новая ссылка" : "New link",
          target: { sectionId: doc.pages[0].sections[1].id },
        },
      ])
    }
    return (
      <DetailsAccordionItem
        variant={name === "places" || name === "hours" ? "card" : "line"}
        title={label + " · " + value.length}
        defaultOpen={canLink || name === "items"}
      >
        <div className={s.fields}>
          {value.map((v, i) => {
            const title =
              v?.label ?? v?.title ?? v?.question ?? v?.name ?? label
            const move = (delta: number) => {
              const next = value.slice()
              next.splice(i, 1)
              next.splice(i + delta, 0, v)
              update(next)
            }
            return (
              <div className={s.entry} key={v?.id ?? path + i}>
                <div className={s.row}>
                  <strong>
                    {i + 1}. {title}
                  </strong>
                  <div className={s.tools}>
                    {value.length > 1 && (
                      <>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={(ru ? "Выше" : "Move up") + " · " + title}
                          disabled={i === 0}
                          onClick={() => move(-1)}
                        >
                          <ArrowUp aria-hidden />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={
                            (ru ? "Ниже" : "Move down") + " · " + title
                          }
                          disabled={i === value.length - 1}
                          onClick={() => move(1)}
                        >
                          <ArrowDown aria-hidden />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={
                            (ru ? "Удалить" : "Remove") + " · " + title
                          }
                          onClick={() =>
                            update(value.filter((_, j) => i !== j))
                          }
                        >
                          <X aria-hidden />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                <Value
                  ru={ru}
                  doc={doc}
                  name={name}
                  path={path + "." + i}
                  value={v}
                  update={(item, key) =>
                    update(
                      value.map((item0, j) => (i === j ? item : item0)),
                      key,
                    )
                  }
                />
              </div>
            )
          })}
          {canLink && (
            <Button size="sm" variant="outline" onClick={addLink}>
              <Plus aria-hidden />
              {ru ? "Добавить ссылку" : "Add link"}
            </Button>
          )}
          {["items", "paragraphs", "features"].includes(name) &&
            value.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const last = structuredClone(value.at(-1))
                  if (last?.id) last.id = "item-" + localId()
                  update([...value, last])
                }}
              >
                <Copy aria-hidden />
                {ru ? "Повторить пункт" : "Duplicate item"}
              </Button>
            )}
        </div>
      </DetailsAccordionItem>
    )
  }
  if (!value || typeof value !== "object") return null
  const data = value as ObjectValue
  if (name === "target") {
    const outside = typeof data.href === "string"
    return (
      <>
        <Field>
          <FieldLabel htmlFor={field}>{label}</FieldLabel>
          <Select
            id={field}
            value={outside ? "" : String(data.sectionId)}
            onValueChange={(v) => update(v ? { sectionId: v } : { href: "/" })}
          >
            {doc.pages[0].sections.map((sec, i) => (
              <SelectOption key={sec.id} value={sec.id}>
                {i + 1}. {sectionName(sec, ru)}
              </SelectOption>
            ))}
            <SelectOption value="">
              {ru ? "Ссылка по адресу" : "URL"}
            </SelectOption>
          </Select>
        </Field>
        {outside && (
          <TextValue
            ru={ru}
            label={ru ? "Адрес ссылки" : "URL"}
            path={path + ".href"}
            value={String(data.href)}
            update={(href, k) => update({ href }, k)}
            long={false}
          />
        )}
      </>
    )
  }
  const fields = Object.entries(data).filter(
    ([k, v]) => !reserved.has(k) && ["object", "string"].includes(typeof v),
  )
  const children = (
    <div className={s.fields}>
      {fields.map(([k, v]) => (
        <Value
          key={k}
          name={k}
          doc={doc}
          value={v}
          path={path ? path + "." + k : k}
          ru={ru}
          update={(next, group) => update({ ...data, [k]: next }, group)}
        />
      ))}
    </div>
  )
  if ("delivery" in data)
    return (
      <div className={s.fields}>
        {children}
        <TextValue
          ru={ru}
          label={ru ? "Обработчик формы (HTTPS)" : "Form endpoint (HTTPS)"}
          path={path ? path + ".delivery" : "delivery"}
          long={false}
          value={
            data.delivery === "demo"
              ? ""
              : String((data.delivery as ObjectValue).endpoint)
          }
          update={(endpoint, group) =>
            update(
              { ...data, delivery: endpoint ? { endpoint } : "demo" },
              group,
            )
          }
        />
        <p className="text-xs text-muted-foreground">
          {data.delivery === "demo"
            ? ru
              ? "Деморежим. Заявки не отправляются."
              : "Demo mode. No data is sent."
            : ru
              ? "После экспорта заявки уйдут по этому адресу. Не указывайте секреты."
              : "After export, submissions go here. Do not include secrets."}
        </p>
      </div>
    )
  if (!path || /\.\d+$/.test(path)) return children
  return (
    <DetailsAccordionItem title={label} defaultOpen={name === "brand"}>
      {children}
    </DetailsAccordionItem>
  )
}

type Props = {
  ru: boolean
  doc: SiteDocument
  section: SiteSection
  change: (change: Change, id: string, group?: string) => boolean
  suggestion: ReturnType<typeof core.recommend>[number]
  candidate?: string
  tryLayout: (id?: string) => void
}
export function Inspector({
  doc,
  section,
  ru,
  change,
  candidate,
  suggestion,
  tryLayout,
}: Props) {
  const { id, contentId, variant } = section
  const category = kind(section)
  const content = doc.content[contentId]
  const options = core
    .listVariants(category)
    .filter((v) => !core.checkVariant(v.id, content).length)
  const shared =
    doc.pages[0].sections.filter((s) => s.contentId === contentId).length > 1
  return (
    <div className={s.inspector} key={id}>
      <div className={s.row}>
        <h2 id="inspector-title" tabIndex={-1}>
          {sectionName(section, ru)}
        </h2>
        <div className={s.tools}>
          {!["header", "footer", "hero"].includes(category) && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={ru ? "Дублировать секцию" : "Duplicate section"}
              onClick={() => {
                const newId = nextId(doc, category)
                change({ type: "duplicate", id, newId }, newId)
              }}
            >
              <Copy aria-hidden />
            </Button>
          )}
          {!["header", "footer"].includes(category) && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={ru ? "Удалить секцию" : "Remove section"}
              onClick={() =>
                change({ type: "remove", id }, doc.pages[0].sections[0].id)
              }
            >
              <Trash2 aria-hidden />
            </Button>
          )}
        </div>
      </div>
      <Field>
        <FieldLabel htmlFor="layout">
          {ru ? "Макет секции" : "Section layout"}
        </FieldLabel>
        <Select
          id="layout"
          value={candidate ?? variant}
          disabled={options.length < 2}
          onValueChange={(v) => tryLayout(v === variant ? undefined : v)}
        >
          {options.map((v) => (
            <SelectOption key={v.id} value={v.id}>
              {layoutName(v.id, ru)}
            </SelectOption>
          ))}
        </Select>
      </Field>
      {!candidate && suggestion.variant !== variant && (
        <div className="grid gap-1">
          <p className="text-sm text-muted-foreground">
            {reasonText[suggestion.reason][ru ? 0 : 1]}
          </p>
          <Button
            size="sm"
            variant="outline"
            className="h-auto min-h-8 whitespace-normal"
            onClick={() => tryLayout(suggestion.variant)}
          >
            {ru
              ? "Примерить «" + layoutName(suggestion.variant, ru) + "»"
              : "Try " + layoutName(suggestion.variant, ru)}
          </Button>
        </div>
      )}
      {candidate && (
        <div className={s.tools}>
          <Button
            size="sm"
            onClick={() =>
              change({ type: "replace", id, variant: candidate }, id)
            }
          >
            {ru ? "Применить макет" : "Apply layout"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => tryLayout()}>
            {ru ? "Отмена" : "Cancel"}
          </Button>
        </div>
      )}
      <div className={s.divider}>{ru ? "Содержание" : "Content"}</div>
      {shared && (
        <p>
          {ru
            ? "Этот текст общий для нескольких секций."
            : "This content is shared by several sections."}
        </p>
      )}
      {category === "header" && !!(content as ObjectValue).cta && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const next = { ...(content as ObjectValue) }
            delete next.cta
            change({ type: "content", id, content: next }, id)
          }}
        >
          <Trash2 aria-hidden />
          {ru ? "Удалить кнопку из шапки" : "Remove header button"}
        </Button>
      )}
      <Value
        ru={ru}
        doc={doc}
        name=""
        value={content}
        path=""
        update={(value, group) =>
          change({ type: "content", id, content: value }, id, group)
        }
      />
    </div>
  )
}
