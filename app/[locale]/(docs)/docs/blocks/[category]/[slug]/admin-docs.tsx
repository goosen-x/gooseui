import type { ReactNode } from "react"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { InstallCommand } from "@/components/docs/install-command"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  installation: "Installation",
  installText:
    "The core comes along as a dependency. The Admin Core has no React and no database, the block draws what it describes.",
  description: "1. Describe the collection",
  descriptionText:
    "One plain object is the source for the form, the columns, the filters, the checks and the access. A new field is one more line here.",
  server: "2. Let the server decide",
  usage: "3. Show the block",
  notes: "Good to know",
  provider:
    "All admin blocks sit inside one AdminProvider. It holds the roles, the language, the texts and the warning about unsaved changes. Mount one Toaster next to it.",

  listServer:
    "The state of the list lives in the address. The server reads it, picks the records and returns one page. An unreadable filter comes back in issues and is shown to the person, it is never dropped silently.",
  listNotes: [
    "Unknown is not zero: a record without a price is found by “is empty” and stays at the end when sorted.",
    "Bulk editing is all or nothing. If one record does not accept the values, none is changed.",
    "A filter by a field the person cannot read is refused, so nothing leaks through filters.",
  ],
  formServer:
    "applyChange checks the values and the access, and says which fields changed. The same function works in a server action, in an HTTP API and in a script. Compare revision with the stored one before writing and return conflict when they differ.",
  formNotes: [
    "Only changed fields are sent. The save button turns on when something differs from the stored record, Ctrl+S or ⌘S saves too.",
    "When someone else saved first, nothing is overwritten. The dialog shows what they changed and offers to take their version or to save on top.",
    "A draft may have gaps. Publishing checks the required fields.",
    "Fields a role cannot change are shown locked, and applyChange refuses them on the server as well.",
  ],
  versionsServer:
    "takeSnapshot makes what a version stores, readSnapshot reads it back. Restoring is a usual change: the old content becomes a new version, so nothing is lost.",
  versionsNotes: [
    "Changes made before you started to store full versions are shown honestly as “without content”.",
    "keepOnRestore leaves a field as it is now, for example the mark “sold”.",
    "A version written by newer code is refused instead of being misread.",
  ],

  pCollection: "Description of the collection",
  pPath: "Address of the list. Filters and pages are added to it",
  pQuery: "State of the list from parseQuery",
  pQueryIssues: "Problems of the address from parseQuery",
  pRows: "Records of the current page. id and revision are required",
  pTotal: "Numbers from pageOf",
  pRecordHref: "Address of a record",
  pCells: "Own look for some columns, by field name",
  pToolbar: "More controls next to the filters",
  pLoadSuggestions: "Values other records already use, for fields with suggest",
  pLoadTargets: "Every record that fits the filters, for “Select all”",
  pOnBulkSave: "Saves one set of values for all selected records",
  pConfirmBulkSave: "Question to ask before these values are saved",
  pBulkActions: "More buttons for the selected records",
  pRecord: "The record as it is stored",
  pRevision: "Number of the change the record was read at",
  pOnSave:
    "Saves the changed values. Return conflict when the revision moved on",
  pMode: "create allows saving before anything is typed",
  pSlots: "Your own blocks for the slot nodes of the description",
  pStatus: "Line about the state of the record",
  pMenu: "Menu on the right of the buttons",
  pFieldHelp: "Help text that depends on the values",
  pConfirmSave: "Question to ask before the record turns from one into another",
  pReadOnly: "Nothing can be saved, for example a record of a newer version",
  pVersions: "Versions, newest first: revision, time, name, fields, hasContent",
  pCurrent: "Number of the change stored now",
  pVersionsPath: "Address of the versions. The number is added to it",
  pOther: "VersionCompare: the version to compare with, and its content",
  pOnRestore:
    "VersionCompare: restores the version. Without it there is no button",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    installation: "Установка",
    installText:
      "Ядро ставится вместе с блоком. В Admin Core нет React и базы данных, а блок рисует то, что в нём описано.",
    description: "1. Опишите раздел",
    descriptionText:
      "Один обычный объект задаёт форму, столбцы, фильтры, проверки и доступ. Новое поле это ещё одна строка здесь.",
    server: "2. Решает сервер",
    usage: "3. Покажите блок",
    notes: "Полезно знать",
    provider:
      "Все блоки админки лежат внутри одного AdminProvider. В нём роли, язык, тексты и предупреждение о несохранённых правках. Рядом нужен один Toaster.",

    listServer:
      "Состояние списка лежит в адресе страницы. Сервер читает его, выбирает записи и отдаёт одну страницу. Если фильтр не читается, это видно в issues и на экране, молча он не пропадает.",
    listNotes: [
      "Неизвестное не равно нулю: запись без цены находится условием «не заполнено», а при сортировке стоит в конце.",
      "Правка нескольких записей работает по правилу «все или ни одна». Если одна запись не принимает значения, не меняется ни одна.",
      "Фильтр по полю, которое человеку не видно, отклоняется, поэтому через фильтры ничего не узнать.",
    ],
    formServer:
      "applyChange проверяет значения и доступ и сообщает, какие поля изменились. Та же функция работает в серверном действии, в HTTP API и в скрипте. Перед записью сравните revision с тем, что в базе, и верните conflict, если они разные.",
    formNotes: [
      "Отправляются только изменённые поля. Кнопка сохранения включается, когда есть отличия от сохранённой записи, работает и Ctrl+S или ⌘S.",
      "Если кто-то сохранил раньше, ничего не перезаписывается. Окно показывает чужие правки и предлагает взять их версию или сохранить свои поверх.",
      "В черновике могут быть пропуски. При публикации проверяются обязательные поля.",
      "Поля, которые роли менять нельзя, показаны закрытыми. На сервере applyChange их тоже отклонит.",
    ],
    versionsServer:
      "takeSnapshot готовит то, что хранит версия, а readSnapshot читает её обратно. Возврат это обычная правка: старое содержание становится новой версией, поэтому ничего не теряется.",
    versionsNotes: [
      "Правки, сделанные до того, как версии стали храниться целиком, честно показаны как «без содержания».",
      "keepOnRestore оставляет поле таким, как сейчас, например отметку «продано».",
      "Версия, записанная более новым кодом, отклоняется, а не читается с ошибками.",
    ],

    pCollection: "Описание раздела",
    pPath: "Адрес списка. К нему добавляются фильтры и страницы",
    pQuery: "Состояние списка из parseQuery",
    pQueryIssues: "Проблемы адреса из parseQuery",
    pRows: "Записи текущей страницы. Нужны id и revision",
    pTotal: "Числа из pageOf",
    pRecordHref: "Адрес записи",
    pCells: "Свой вид некоторых столбцов, по имени поля",
    pToolbar: "Дополнительные элементы рядом с фильтрами",
    pLoadSuggestions:
      "Значения, которые уже есть в других записях, для полей с suggest",
    pLoadTargets: "Все записи, которые подходят под фильтры, для «Выбрать все»",
    pOnBulkSave: "Сохраняет одни и те же значения для всех выбранных записей",
    pConfirmBulkSave: "Вопрос перед сохранением этих значений",
    pBulkActions: "Дополнительные кнопки для выбранных записей",
    pRecord: "Запись в том виде, в каком она хранится",
    pRevision: "Номер правки, на которой запись прочитали",
    pOnSave:
      "Сохраняет изменённые значения. Верните conflict, если номер правки ушёл вперёд",
    pMode: "create разрешает сохранить, даже если ещё ничего не введено",
    pSlots: "Ваши блоки для узлов slot из описания",
    pStatus: "Строка о состоянии записи",
    pMenu: "Меню справа от кнопок",
    pFieldHelp: "Подсказка, которая зависит от значений",
    pConfirmSave: "Вопрос перед тем, как одна запись превратится в другую",
    pReadOnly: "Сохранять нельзя, например запись более новой версии",
    pVersions: "Версии, новые сверху: revision, time, name, fields, hasContent",
    pCurrent: "Номер правки, которая хранится сейчас",
    pVersionsPath: "Адрес версий. К нему добавляется номер",
    pOther: "VersionCompare: с какой версией сравнить и её содержание",
    pOnRestore: "VersionCompare: возвращает версию. Без него кнопки нет",
  },
}

const COLLECTION = `import { defineCollection } from "@/lib/admin-core"

export const products = defineCollection({
  slug: "products",
  version: 1,
  labels: { singular: "Product", plural: "Products" },
  useAsTitle: "title",
  defaultColumns: ["title", "price", "stock"],
  listSearchableFields: ["title"],
  draftField: "draft",
  fields: [
    { type: "text", name: "title", label: "Title", required: true },
    { type: "number", name: "price", label: "Price", unit: "$", min: 1 },
    { type: "number", name: "stock", label: "In stock", integer: true, sidebar: true },
    {
      type: "checkbox", name: "featured", label: "On the front page", sidebar: true,
      access: { update: ["owner"] },
    },
    { type: "checkbox", name: "draft", label: "Draft", hideIn: ["form", "columns", "filters", "bulk"] },
  ],
})`

function Docs({
  slug,
  locale,
  serverText,
  server,
  usage,
  notes,
  props,
  children,
}: {
  slug: string
  locale: Locale
  serverText: string
  server: string
  usage: string
  notes: readonly string[]
  props: { name: string; type: string; default?: string; description: string }[]
  children?: ReactNode
}) {
  const t = content[locale]
  return (
    <>
      <div className="space-y-4">
        <h2 id="installation" className={h2}>
          {t.installation}
        </h2>
        <InstallCommand packageName={`@gooseui/${slug}`} />
        <p className="text-muted-foreground">{t.installText}</p>
      </div>
      <div className="space-y-4">
        <h2 id="description" className={h2}>
          {t.description}
        </h2>
        <p className="text-muted-foreground">{t.descriptionText}</p>
        <CodeBlock>{COLLECTION}</CodeBlock>
      </div>
      <div className="space-y-4">
        <h2 id="server" className={h2}>
          {t.server}
        </h2>
        <p className="text-muted-foreground">{serverText}</p>
        <CodeBlock>{server}</CodeBlock>
      </div>
      <div className="space-y-4">
        <h2 id="usage" className={h2}>
          {t.usage}
        </h2>
        <p className="text-muted-foreground">{t.provider}</p>
        <CodeBlock>{usage}</CodeBlock>
      </div>
      <div className="space-y-4">
        <h2 id="notes" className={h2}>
          {t.notes}
        </h2>
        <ul className="list-disc space-y-2 pl-6">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
      <DocsPropsTable props={props} />
      {children}
    </>
  )
}

export function CollectionListDocs({ locale }: { locale: Locale }) {
  const t = content[locale]
  return (
    <Docs
      slug="collection-list"
      locale={locale}
      serverText={t.listServer}
      server={`import { findRecords, pageOf, parseQuery } from "@/lib/admin-core"

const { query, issues } = parseQuery(products, searchParams, user.roles)
const found = findRecords(products, await readProducts(), query)
const list = pageOf(found, query.page, query.limit) // rows, total, page, pageCount`}
      usage={`<AdminProvider roles={user.roles} basePath="/admin/" onNavigate={router.push}>
  <CollectionList
    collection={products}
    path="/admin/products/"
    query={query}
    queryIssues={issues}
    {...list}
    recordHref={(row) => \`/admin/products/\${row.id}/\`}
    onBulkSave={saveProducts}
  />
</AdminProvider>`}
      notes={t.listNotes}
      props={[
        { name: "collection", type: "Collection", description: t.pCollection },
        { name: "path", type: "string", description: t.pPath },
        { name: "query", type: "ListQuery", description: t.pQuery },
        {
          name: "queryIssues",
          type: "Issue[]",
          default: "[]",
          description: t.pQueryIssues,
        },
        { name: "rows", type: "Rec[]", description: t.pRows },
        {
          name: "total / page / pageCount",
          type: "number",
          description: t.pTotal,
        },
        {
          name: "recordHref",
          type: "(row: Rec) => string | undefined",
          description: t.pRecordHref,
        },
        {
          name: "cells",
          type: "Record<string, (row: Rec) => ReactNode>",
          description: t.pCells,
        },
        { name: "toolbar", type: "ReactNode", description: t.pToolbar },
        {
          name: "loadSuggestions",
          type: "(path: string) => Promise<string[]>",
          description: t.pLoadSuggestions,
        },
        {
          name: "loadTargets",
          type: "() => Promise<RecordTarget[]>",
          description: t.pLoadTargets,
        },
        {
          name: "onBulkSave",
          type: "(targets, values) => Promise<BulkResult>",
          description: t.pOnBulkSave,
        },
        {
          name: "confirmBulkSave",
          type: "(values, count) => Question | undefined",
          description: t.pConfirmBulkSave,
        },
        {
          name: "bulkActions",
          type: "(context: BulkContext) => ReactNode",
          description: t.pBulkActions,
        },
      ]}
    />
  )
}

export function RecordFormDocs({ locale }: { locale: Locale }) {
  const t = content[locale]
  return (
    <Docs
      slug="record-form"
      locale={locale}
      serverText={t.formServer}
      server={`"use server"

import { applyChange } from "@/lib/admin-core"

export async function saveProduct(id: string, { values, revision, publish }: SaveRequest) {
  const user = await requireUser() // actions can be called directly
  const stored = await readProduct(id)
  if (stored.revision !== revision)
    return { ok: false, message: "Someone saved first", conflict: await conflictOf(id, revision) }

  const result = applyChange(products, stored.record, { type: "set", values, publish }, user.roles)
  if (!result.ok) return { ok: false, message: "Check the fields", issues: result.issues }
  if (result.changed) await writeProduct(id, result.value, result.fields, user)
  return { ok: true, changed: result.changed, value: result.value }
}`}
      usage={`<AdminProvider roles={user.roles} basePath="/admin/" onNavigate={router.push}>
  <RecordForm
    collection={products}
    record={record}
    revision={revision}
    onSave={(request) => saveProduct(record.id, request)}
  />
</AdminProvider>`}
      notes={t.formNotes}
      props={[
        { name: "collection", type: "Collection", description: t.pCollection },
        { name: "record", type: "Rec", description: t.pRecord },
        {
          name: "revision",
          type: "number",
          default: "0",
          description: t.pRevision,
        },
        {
          name: "onSave",
          type: "(request: SaveRequest) => Promise<SaveResult>",
          description: t.pOnSave,
        },
        {
          name: "mode",
          type: '"edit" | "create"',
          default: '"edit"',
          description: t.pMode,
        },
        {
          name: "slots",
          type: "Record<string, ReactNode>",
          description: t.pSlots,
        },
        { name: "status", type: "ReactNode", description: t.pStatus },
        { name: "menu", type: "ReactNode", description: t.pMenu },
        {
          name: "fieldHelp",
          type: "(name, values) => string | undefined",
          description: t.pFieldHelp,
        },
        {
          name: "confirmSave",
          type: "(before, after) => Question | undefined",
          description: t.pConfirmSave,
        },
        {
          name: "loadSuggestions",
          type: "(path: string) => Promise<string[]>",
          description: t.pLoadSuggestions,
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description: t.pReadOnly,
        },
      ]}
    />
  )
}

export function RecordVersionsDocs({ locale }: { locale: Locale }) {
  const t = content[locale]
  return (
    <Docs
      slug="record-versions"
      locale={locale}
      serverText={t.versionsServer}
      server={`import { applyChange, readSnapshot, takeSnapshot } from "@/lib/admin-core"

// Next to every write
await addVersion(id, revision, JSON.stringify(takeSnapshot(record)))

// Restore
const old = readSnapshot(products, JSON.parse(row.snapshot))
if (!old.ok) return { ok: false, message: "This version cannot be read", issues: old.issues }
const result = applyChange(
  products,
  stored.record,
  { type: "restore", from: { version: row.version, record: old.value } },
  user.roles,
)`}
      usage={`<RecordVersions
  collection={products}
  versions={versions}
  current={revision}
  path="/admin/products/1/versions/"
/>

<VersionCompare
  collection={products}
  versions={versions}
  current={revision}
  path="/admin/products/1/versions/"
  version={versions[1]}
  record={oldRecord}
  other={versions[0]}
  otherRecord={record}
  onRestore={() => restoreProduct(id, versions[1].revision)}
/>`}
      notes={t.versionsNotes}
      props={[
        { name: "collection", type: "Collection", description: t.pCollection },
        { name: "versions", type: "RecordVersion[]", description: t.pVersions },
        { name: "current", type: "number", description: t.pCurrent },
        { name: "path", type: "string", description: t.pVersionsPath },
        {
          name: "other / otherRecord",
          type: "RecordVersion / Rec",
          description: t.pOther,
        },
        {
          name: "onRestore",
          type: "() => Promise<SaveResult>",
          description: t.pOnRestore,
        },
      ]}
    />
  )
}
