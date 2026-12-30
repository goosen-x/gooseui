"use client"

import { useLocale } from "next-intl"
import * as React from "react"
import {
  AdminProvider,
  useAdmin,
} from "@/registry/gooseui/blocks/admin/admin-provider"
import { CollectionList } from "@/registry/gooseui/blocks/admin/collection-list"
import {
  RecordForm,
  type SaveResult,
} from "@/registry/gooseui/blocks/admin/record-form"
import {
  type RecordVersion,
  RecordVersions,
  VersionCompare,
} from "@/registry/gooseui/blocks/admin/record-versions"
import {
  applyChange,
  applyToAll,
  type Change,
  type Collection,
  defineCollection,
  findRecords,
  type Issue,
  issueText,
  pageOf,
  parseQuery,
  type Rec,
} from "@/registry/gooseui/lib/admin-core"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"
import { Select, SelectOption } from "@/registry/gooseui/ui/select"
import { ruAdminLabels } from "./admin-demo-texts"

/** One description, and the list, the form and the versions follow from it */
function productCollection(ru: boolean): Collection {
  const t = (en: string, text: string) => (ru ? text : en)
  return defineCollection({
    slug: "products",
    version: 1,
    labels: {
      singular: t("Product", "Товар"),
      plural: t("Products", "Товары"),
      count: ru
        ? { one: "товар", few: "товара", many: "товаров", other: "товара" }
        : { one: "product", other: "products" },
    },
    useAsTitle: "title",
    defaultColumns: ["title", "category", "price", "stock", "status"],
    listSearchableFields: ["title", "maker"],
    defaultSort: "title",
    draftField: "draft",
    versions: true,
    fields: [
      {
        type: "tabs",
        tabs: [
          {
            id: "about",
            label: t("Description", "Описание"),
            fields: [
              {
                type: "text",
                name: "title",
                label: t("Title", "Название"),
                required: true,
                maxLength: 80,
                hideIn: ["bulk"],
              },
              {
                type: "select",
                name: "category",
                label: t("Category", "Раздел"),
                required: true,
                width: "half",
                options: [
                  { value: "seating", label: t("Seating", "Стулья и кресла") },
                  { value: "tables", label: t("Tables", "Столы") },
                  { value: "light", label: t("Lighting", "Свет") },
                ],
              },
              {
                type: "text",
                name: "maker",
                label: t("Maker", "Мастерская"),
                suggest: true,
                width: "half",
              },
              {
                type: "textarea",
                name: "notes",
                label: t("Notes", "Заметки"),
                help: t("Only the team sees them", "Видны только команде"),
                maxLength: 1000,
              },
            ],
          },
          {
            id: "price",
            label: t("Price", "Цена"),
            fields: [
              {
                type: "group",
                name: "price",
                label: t("Price", "Цена"),
                sortBy: "low",
                ascending: [["low", "high"]],
                hideIn: ["bulk"],
                fields: [
                  {
                    type: "number",
                    name: "low",
                    label: t("From", "От"),
                    unit: ru ? "₽" : "USD",
                    min: 1,
                    width: "half",
                  },
                  {
                    type: "number",
                    name: "high",
                    label: t("To", "До"),
                    unit: ru ? "₽" : "USD",
                    min: 1,
                    width: "half",
                  },
                ],
              },
              {
                type: "array",
                name: "links",
                label: t("Where it is sold", "Где продаётся"),
                rowTitle: "title",
                rowLabel: t("Shop", "Магазин"),
                maxRows: 5,
                hideIn: ["bulk", "columns"],
                fields: [
                  {
                    type: "text",
                    name: "title",
                    label: t("Shop", "Магазин"),
                    required: true,
                    width: "half",
                  },
                  {
                    type: "text",
                    name: "url",
                    label: t("Link", "Ссылка"),
                    format: "url",
                    width: "half",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        type: "number",
        name: "stock",
        label: t("In stock", "В наличии"),
        integer: true,
        min: 0,
        sidebar: true,
      },
      {
        type: "checkbox",
        name: "featured",
        label: t("On the front page", "На главной"),
        help: t("Only the owner changes this", "Меняет только владелец"),
        sidebar: true,
        access: { update: ["owner"] },
      },
      {
        type: "select",
        name: "status",
        label: t("Status", "Состояние"),
        virtual: true,
        hideIn: ["form", "bulk"],
        options: [
          { value: "draft", label: t("Draft", "Черновик") },
          { value: "published", label: t("Published", "Опубликован") },
        ],
      },
      {
        type: "checkbox",
        name: "draft",
        label: t("Draft", "Черновик"),
        hideIn: ["form", "columns", "filters", "bulk"],
      },
    ],
  })
}

type Row = [
  en: string,
  ru: string,
  category: string,
  maker?: string,
  low?: number,
  stock?: number,
  draft?: boolean,
]

// Unknown stays unknown: a product without a price is not a free one
const PRODUCTS: Row[] = [
  ["Oak armchair", "Кресло дубовое", "seating", "Nord Wood", 320, 4],
  ["Round table", "Стол круглый", "tables", "Nord Wood", 540, 2],
  ["Paper lamp", "Лампа бумажная", "light", "Studio Ivy", 85, 0],
  ["Bar stool", "Стул барный", "seating", "Hill & Sons", 140, 12],
  ["Desk lamp", "Лампа настольная", "light", "Studio Ivy", 110],
  ["Folding chair", "Стул складной", "seating", "Hill & Sons", 60, 30],
  ["Coffee table", "Столик кофейный", "tables", undefined, 210, 3],
  ["Floor lamp", "Торшер", "light", "Studio Ivy", undefined, 1, true],
  ["Rocking chair", "Кресло-качалка", "seating", "Nord Wood", 390, 1],
  ["Dining table", "Стол обеденный", "tables", "Hill & Sons", 880, 2],
  ["Wall light", "Бра", "light", undefined, 70, 8],
  ["Garden bench", "Скамья садовая", "seating", "Nord Wood", 260, 5],
  [
    "Writing desk",
    "Стол письменный",
    "tables",
    "Studio Ivy",
    620,
    undefined,
    true,
  ],
  ["Pendant light", "Подвес", "light", "Hill & Sons", 130, 6],
]

type Stored = { id: string; revision: number; record: Rec }
type History = RecordVersion & { record: Rec }
type LastChange = Pick<RecordVersion, "time" | "name" | "fields">

const FIRST_CHANGE: LastChange = {
  time: "2026-03-02T09:12:00Z",
  name: "Anna",
  fields: "title, category, maker, price, stock",
}

const firstRecords = (ru: boolean): Stored[] =>
  PRODUCTS.map(([en, title, category, maker, low, stock, draft], index) => ({
    id: String(index + 1),
    // The first product has a history from the start
    revision: index === 0 ? 2 : 1,
    record: {
      title: ru ? title : en,
      category,
      ...(maker && { maker }),
      ...(low && {
        price: ru
          ? { low: low * 100, high: low * 120 }
          : { low, high: Math.round(low * 1.2) },
      }),
      ...(stock !== undefined && { stock }),
      ...(draft && { draft: true }),
      ...(index === 0 && {
        featured: true,
        links: [{ title: "Example Shop", url: "https://example.com/oak" }],
      }),
    },
  }))

const view = ({ id, revision, record }: Stored): Rec => ({
  ...record,
  id,
  revision,
  status: record.draft ? "draft" : "published",
})

/** The page is in the state of the demo instead of the address bar */
function Pages({
  collection,
  base,
  href,
  ru,
}: {
  collection: Collection
  base: string
  href: string
  ru: boolean
}) {
  const { roles, locale, labels } = useAdmin()
  const [stored, setStored] = React.useState(() => firstRecords(ru))
  const [history, setHistory] = React.useState<Record<string, History[]>>(
    () => {
      const [first] = firstRecords(ru)
      return {
        // The oldest change is known only by its fact, as in a real move to full versions
        "1": [
          {
            revision: 1,
            time: "2026-03-02T09:12:00Z",
            name: "Anna",
            fields: "price, stock, maker",
            hasContent: true,
            record: {
              ...first.record,
              maker: "North Wood",
              price: ru ? { low: 28000, high: 30000 } : { low: 280, high: 300 },
              stock: 7,
            },
          },
          {
            revision: 0,
            time: "2025-11-20T15:40:00Z",
            fields: "title",
            hasContent: false,
            record: {},
          },
        ],
      }
    },
  )
  /** Who made the current change, and when */
  const [changes, setChanges] = React.useState<Record<string, LastChange>>({
    "1": {
      time: "2026-04-18T11:05:00Z",
      name: "Boris",
      fields: "price, stock, maker",
    },
  })
  const message = (issues: Issue[]) =>
    issues.map((issue) => issueText(issue, labels.issues)).join(". ")

  // What a server action would do: the same core, then the storage
  const save = async (
    id: string,
    change: Change,
    revision: number,
  ): Promise<SaveResult> => {
    await new Promise((done) => setTimeout(done, 300))
    const now = stored.find((item) => item.id === id)
    if (!now) return { ok: false, message: labels.failed }
    if (now.revision !== revision)
      return { ok: false, message: labels.conflictTitle }
    const result = applyChange(collection, now.record, change, roles)
    if (!result.ok)
      return {
        ok: false,
        message: message(result.issues),
        issues: result.issues,
      }
    if (result.changed) {
      setHistory((all) => ({
        ...all,
        [id]: [
          {
            revision: now.revision,
            ...(changes[id] ?? FIRST_CHANGE),
            hasContent: true,
            record: now.record,
          },
          ...(all[id] ?? []),
        ],
      }))
      setChanges((all) => ({
        ...all,
        [id]: {
          time: new Date().toISOString(),
          name: "Anna",
          fields: result.fields.join(", "),
        },
      }))
      setStored((all) =>
        all.map((item) =>
          item.id === id
            ? { ...item, revision: item.revision + 1, record: result.value }
            : item,
        ),
      )
    }
    return { ok: true, changed: result.changed, value: result.value }
  }

  const url = new URL(href, "https://example.com")
  const [id, section, version] = url.pathname.slice(base.length).split("/")
  const current = stored.find((item) => item.id === id)

  if (!current) {
    const { query, issues } = parseQuery(collection, url.searchParams, roles)
    const found = findRecords(collection, stored.map(view), query)
    return (
      <CollectionList
        key={ru ? "ru" : "en"}
        collection={collection}
        path={base}
        query={query}
        queryIssues={issues}
        {...pageOf(found, query.page, query.limit)}
        recordHref={(row) => `${base}${row.id}/`}
        cells={{
          price: (row) => {
            const price = row.price as { low: number; high: number } | undefined
            if (!price) return undefined
            const money = new Intl.NumberFormat(locale, {
              style: "currency",
              currency: ru ? "RUB" : "USD",
              maximumFractionDigits: 0,
            })
            return money.formatRange(price.low, price.high)
          },
          status: (row) => <Status draft={row.status === "draft"} ru={ru} />,
        }}
        loadSuggestions={async (path) => [
          ...new Set(
            stored.flatMap(({ record }) =>
              typeof record[path] === "string" ? [record[path]] : [],
            ),
          ),
        ]}
        loadTargets={async () =>
          found.map((row) => ({
            id: String(row.id),
            revision: Number(row.revision),
          }))
        }
        onBulkSave={async (targets, values) => {
          await new Promise((done) => setTimeout(done, 300))
          const chosen = stored.filter((item) =>
            targets.some((target) => target.id === item.id),
          )
          const result = applyToAll(
            collection,
            chosen,
            { type: "set", values },
            roles,
          )
          if (!result.ok)
            return {
              ok: false,
              message: message(result.issues),
              issues: result.issues,
            }
          setStored((all) =>
            all.map((item) => {
              const next = result.value.find((entry) => entry.id === item.id)
              return next?.fields.length
                ? {
                    ...item,
                    revision: item.revision + 1,
                    record: next.record,
                  }
                : item
            }),
          )
          return {
            ok: true,
            changed: result.changed,
            value: result.value.filter((item) => item.fields.length).length,
          }
        }}
      />
    )
  }

  const versions: History[] = [
    {
      revision: current.revision,
      ...(changes[current.id] ?? FIRST_CHANGE),
      hasContent: true,
      record: current.record,
    },
    ...(history[current.id] ?? []),
  ]
  const opened = versions.find((item) => String(item.revision) === version)
  const other = versions.find(
    (item) =>
      item.hasContent &&
      (url.searchParams.has("with")
        ? String(item.revision) === url.searchParams.get("with")
        : item !== opened),
  )
  const path = `${base}${id}/versions/`
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="min-w-0 text-xl font-semibold break-words">
          {String(current.record.title)}
        </h3>
        <nav
          aria-label={ru ? "Разделы товара" : "Sections of the product"}
          className="flex flex-wrap gap-1"
        >
          {[
            [base, collection.labels.plural, false],
            [`${base}${id}/`, ru ? "Правка" : "Edit", !section],
            [path, ru ? "Версии" : "Versions", Boolean(section)],
          ].map(([to, label, active]) => (
            <Button
              key={String(to)}
              asChild
              size="sm"
              variant={active ? "secondary" : "ghost"}
            >
              <a href={String(to)} aria-current={active ? "page" : undefined}>
                {label}
              </a>
            </Button>
          ))}
        </nav>
      </div>
      {opened ? (
        <VersionCompare
          key={href}
          collection={collection}
          versions={versions}
          current={current.revision}
          path={path}
          version={opened}
          record={opened.record}
          other={other}
          otherRecord={other?.record}
          onRestore={() =>
            save(
              current.id,
              { type: "restore", from: { version: 1, record: opened.record } },
              current.revision,
            )
          }
          restoredHref={`${base}${id}/`}
        />
      ) : section ? (
        <RecordVersions
          collection={collection}
          versions={versions}
          current={current.revision}
          path={path}
        />
      ) : (
        <RecordForm
          key={current.id}
          collection={collection}
          record={current.record}
          revision={current.revision}
          status={<Status draft={current.record.draft === true} ru={ru} />}
          onSave={({ values, revision, publish }) =>
            save(current.id, { type: "set", values, publish }, revision)
          }
          loadSuggestions={async () => [
            "Hill & Sons",
            "Nord Wood",
            "Studio Ivy",
          ]}
        />
      )}
    </div>
  )
}

function Status({ draft, ru }: { draft: boolean; ru: boolean }) {
  const text = draft
    ? ru
      ? "Черновик"
      : "Draft"
    : ru
      ? "Опубликован"
      : "Published"
  return (
    <Badge variant="status" dot tone={draft ? "warning" : "success"}>
      {text}
    </Badge>
  )
}

/**
 * The docs cancel clicks on links inside demos. Links of this demo open its own
 * pages, so they go through the admin instead of the browser.
 */
function DemoLinks({
  base,
  children,
}: {
  base: string
  children: React.ReactNode
}) {
  const { navigate } = useAdmin()
  return (
    <div
      onClick={(event) => {
        const link = (event.target as Element).closest("a")
        const href = link?.getAttribute("href")
        if (!href?.startsWith(base)) return
        event.preventDefault()
        navigate(href)
      }}
    >
      {children}
    </div>
  )
}

function AdminDemo({ start = "", base }: { start?: string; base: string }) {
  const ru = useLocale() === "ru"
  const collection = React.useMemo(() => productCollection(ru), [ru])
  const [href, setHref] = React.useState(base + start)
  const [role, setRole] = React.useState("owner")
  const roles = React.useMemo(() => [role], [role])
  return (
    <AdminProvider
      roles={roles}
      locale={ru ? "ru-RU" : "en-US"}
      timeZone="UTC"
      labels={ru ? ruAdminLabels : undefined}
      basePath={base}
      onNavigate={setHref}
    >
      <DemoLinks base={base}>
        <div className="flex flex-col gap-6 p-4 sm:p-6">
          <label className="flex items-center gap-2 self-end text-sm text-muted-foreground">
            {ru ? "Вы вошли как" : "Signed in as"}
            <Select
              size="sm"
              wrapperClassName="w-auto"
              value={role}
              onValueChange={setRole}
            >
              <SelectOption value="owner">
                {ru ? "владелец" : "owner"}
              </SelectOption>
              <SelectOption value="editor">
                {ru ? "редактор" : "editor"}
              </SelectOption>
            </Select>
          </label>
          <Pages collection={collection} base={base} href={href} ru={ru} />
        </div>
      </DemoLinks>
    </AdminProvider>
  )
}

export const CollectionListDemo = () => <AdminDemo base="/demo-list/" />
export const RecordFormDemo = () => <AdminDemo base="/demo-form/" start="1/" />
export const RecordVersionsDemo = () => (
  <AdminDemo base="/demo-versions/" start="1/versions/1/?with=2" />
)
