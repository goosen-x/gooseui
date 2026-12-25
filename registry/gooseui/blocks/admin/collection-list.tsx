"use client"

import { Columns3, ListFilter, Pencil, Search, X } from "lucide-react"
import * as React from "react"
import {
  allows,
  type Collection,
  checkCondition,
  checkValue,
  cleanValue,
  columnFields,
  countOf,
  dataFields,
  filterFields,
  findField,
  type Issue,
  issueText,
  type ListQuery,
  operatorsFor,
  PAGE_SIZES,
  queryString,
  type Rec,
  type Where,
} from "@/registry/gooseui/lib/admin-core"
import { Alert, AlertDescription } from "@/registry/gooseui/ui/alert"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import {
  DataTable,
  type DataTableColumn,
} from "@/registry/gooseui/ui/data-table"
import {
  FilterBuilder,
  type FilterField,
} from "@/registry/gooseui/ui/filter-builder"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/gooseui/ui/input-group"
import { Pagination } from "@/registry/gooseui/ui/pagination"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/gooseui/ui/popover"
import { Select, SelectOption } from "@/registry/gooseui/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/registry/gooseui/ui/sheet"
import { Spinner } from "@/registry/gooseui/ui/spinner"
import { toast } from "@/registry/gooseui/ui/toast"
import { fill } from "./admin-labels"
import { useAdmin } from "./admin-provider"
import { ConfirmDialog, type Question } from "./confirm-dialog"
import { RecordField } from "./record-field"
import { RecordValue } from "./record-value"

/** Record and the number of its change: enough to notice that it moved on */
export type RecordTarget = { id: string; revision: number }

export type BulkResult =
  | { ok: true; changed: boolean; value: number }
  | { ok: false; message: string; issues?: Issue[] }

export type BulkContext = {
  targets: RecordTarget[]
  /** Runs a change, shows its result and clears the selection */
  run: (change: (targets: RecordTarget[]) => Promise<BulkResult>) => void
  pending: boolean
}

export type CollectionListProps = {
  collection: Collection
  /** Address of the list, for example "/admin/coins/" */
  path: string
  query: ListQuery
  /** Problems of the query found while reading the address */
  queryIssues?: readonly Issue[]
  /** Records of the current page only: search, filters and paging happen on the server */
  rows: Rec[]
  total: number
  page: number
  pageCount: number
  /** Address of a record. Without it rows are not links */
  recordHref?: (row: Rec) => string | undefined
  /** Own look for some columns, by field name */
  cells?: Record<string, (row: Rec) => React.ReactNode>
  /** Columns that sort by their title. Default: all but pictures and rows */
  unsortable?: readonly string[]
  /** More controls next to the filters, for example a quick filter */
  toolbar?: React.ReactNode
  /** Line between the toolbar and the table */
  summary?: React.ReactNode
  /** Content of an empty list without filters */
  emptyState?: React.ReactNode
  loadSuggestions?: (path: string) => Promise<string[]>
  /** Finds every record that fits the filters, for "Select all". Or says why it cannot */
  loadTargets?: () => Promise<RecordTarget[] | { ok: false; message: string }>
  /** Saves one set of values for all selected records. Turns on bulk editing */
  onBulkSave?: (targets: RecordTarget[], values: Rec) => Promise<BulkResult>
  /** Question to ask before these values are saved for `count` records */
  confirmBulkSave?: (values: Rec, count: number) => Question | undefined
  /** More buttons for the selected records */
  bulkActions?: (context: BulkContext) => React.ReactNode
}

const FILTER_TYPES = {
  text: "text",
  textarea: "text",
  image: "text",
  group: "text",
  array: "text",
  number: "number",
  date: "date",
  select: "select",
  checkbox: "checkbox",
} as const

const targetOf = (row: Rec): RecordTarget => ({
  id: String(row.id),
  revision: Number(row.revision ?? 0),
})

/**
 * List of records, built from the description of the collection: search,
 * filters, columns, sorting, pages and selection. All of its state lives in
 * the address, the server answers with one page of rows.
 */
export function CollectionList({
  collection,
  path,
  query,
  queryIssues = [],
  rows,
  total,
  page,
  pageCount,
  recordHref,
  cells = {},
  unsortable = [],
  toolbar,
  summary,
  emptyState,
  loadSuggestions,
  loadTargets,
  onBulkSave,
  confirmBulkSave,
  bulkActions,
}: CollectionListProps) {
  const { roles, locale, timeZone, labels, navigate } = useAdmin()
  const hrefOf = (change: Partial<ListQuery>) =>
    path + queryString(collection, { ...query, page: 1, ...change })
  const selectable = Boolean(onBulkSave || bulkActions)

  // "All" means all records under this search and these filters. Under other
  // ones it is another list, also when the answer comes after the change
  const scope = JSON.stringify([query.search, query.where])
  const [all, setAll] = React.useState<{
    scope: string
    targets: RecordTarget[]
  } | null>(null)
  if (all && all.scope !== scope) setAll(null)
  const everything = all?.scope === scope ? all.targets : null
  const [selected, setSelected] = React.useState<string[]>([])
  const [selectionKey, setSelectionKey] = React.useState(0)
  const [pending, startTransition] = React.useTransition()
  const [editing, setEditing] = React.useState(false)
  const [question, setQuestion] = React.useState<
    (Question & { values: Rec }) | null
  >(null)
  const [asking, setAsking] = React.useState(false)
  // Closed at first: the number next to the button already tells about filters
  const [filtersOpen, setFiltersOpen] = React.useState(queryIssues.length > 0)

  const targets =
    everything ??
    rows.filter((row) => selected.includes(String(row.id))).map(targetOf)
  const clear = () => {
    setAll(null)
    setSelected([])
    // The boxes live in the table, a new key brings back the empty ones
    setSelectionKey((key) => key + 1)
  }

  const run: BulkContext["run"] = (change) =>
    startTransition(async () => {
      try {
        const result = await change(targets)
        if (!result.ok) {
          toast.error(result.message)
          // The page updates only its own rows. With the old revisions of the
          // rest every further attempt would be refused as well
          if (everything && loadTargets) {
            const ids = new Set(everything.map((target) => target.id))
            const found = await loadTargets()
            const fresh = Array.isArray(found)
              ? found.filter(({ id }) => ids.has(id))
              : []
            // Unless the person has picked something else in the meantime
            if (fresh.length)
              setAll((now) =>
                now?.targets === everything ? { scope, targets: fresh } : now,
              )
          }
          return
        }
        toast.success(
          result.changed
            ? fill(labels.bulkSaved, {
                count: countOf(collection, result.value, locale),
              })
            : labels.nothingChanged,
        )
        setEditing(false)
        clear()
      } catch {
        toast.error(labels.failed)
      }
    })

  const shown = columnFields(collection, roles)
  const columns = query.columns
    .map((name) => shown.find((field) => field.name === name))
    .filter((field) => field !== undefined)
  const linkColumn = columns.find((field) => field.type !== "image")?.name

  const tableColumns = columns.map(
    (field): DataTableColumn<Rec> => ({
      id: field.name,
      header:
        field.type === "image" ? (
          <span className="sr-only">{field.label}</span>
        ) : (
          field.label
        ),
      accessor: (row) => row[field.name],
      numeric: field.type === "number",
      width: field.type === "image" ? 64 : undefined,
      sortable:
        !["image", "array"].includes(field.type) &&
        !(field.type === "group" && !field.sortBy) &&
        !unsortable.includes(field.name),
      cell: (row) => {
        const content = cells[field.name]?.(row) ?? (
          <RecordValue
            field={field}
            value={row[field.name]}
            locale={locale}
            timeZone={timeZone}
            labels={labels}
            quiet
          />
        )
        const href = recordHref?.(row)
        const wide =
          field.type === "text" || field.type === "textarea"
            ? "block max-w-80 truncate"
            : undefined
        if (!href || (field.name !== linkColumn && field.type !== "image"))
          return <span className={wide}>{content}</span>
        return (
          <a
            href={href}
            // The title already links there, one stop with Tab is enough
            tabIndex={field.type === "image" ? -1 : undefined}
            aria-hidden={field.type === "image" ? true : undefined}
            className="block max-w-80 cursor-pointer truncate rounded-sm underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {content}
          </a>
        )
      },
    }),
  )

  const sorted = query.sort.replace(/^-/, "")
  const filtered = Boolean(query.search || query.where.length)

  return (
    <div data-slot="collection-list" className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <form
          role="search"
          className="min-w-0 flex-1 basis-60 sm:max-w-md"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            navigate(hrefOf({ search: String(data.get("search")).trim() }))
          }}
        >
          <InputGroup>
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              // Back and forward change the address, the field has to follow
              key={query.search}
              type="search"
              name="search"
              aria-label={labels.search}
              placeholder={labels.searchPlaceholder}
              defaultValue={query.search}
              // The clear button of the field empties it without a submit
              onInput={(event) => {
                if (query.search && !event.currentTarget.value)
                  event.currentTarget.form?.requestSubmit()
              }}
            />
          </InputGroup>
        </form>
        <Button
          type="button"
          variant="outline"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <ListFilter />
          {labels.filters}
          {query.where.length ? (
            <Badge size="sm">{query.where.flat().length}</Badge>
          ) : null}
        </Button>
        <ColumnPicker
          collection={collection}
          value={query.columns}
          onApply={(next) => navigate(hrefOf({ columns: next, page }))}
        />
        {toolbar}
      </div>

      {filtersOpen ? (
        <Filters
          key={JSON.stringify(query.where)}
          collection={collection}
          value={query.where}
          loadSuggestions={loadSuggestions}
          onApply={(where) => navigate(hrefOf({ where }))}
        />
      ) : null}
      {queryIssues.length ? (
        <Alert variant="destructive">
          <AlertDescription>{labels.filterProblem}</AlertDescription>
        </Alert>
      ) : null}
      {summary}

      {targets.length ? (
        <div
          role="region"
          aria-label={labels.selected}
          className="sticky top-2 z-20 flex flex-wrap items-center gap-2 rounded-lg border bg-popover p-2 pl-4 text-sm text-popover-foreground shadow-md"
        >
          <span aria-live="polite" className="mr-auto tabular-nums">
            {fill(labels.selected, {
              count: countOf(collection, targets.length, locale),
            })}
          </span>
          {loadTargets && !everything && total > rows.length ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  try {
                    const found = await loadTargets()
                    if (Array.isArray(found)) setAll({ scope, targets: found })
                    else toast.error(found.message)
                  } catch {
                    toast.error(labels.failed)
                  }
                })
              }
            >
              {fill(labels.selectEverything, {
                count: total.toLocaleString(locale),
              })}
            </Button>
          ) : null}
          {onBulkSave ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => setEditing(true)}
            >
              <Pencil />
              {labels.bulkEdit}
            </Button>
          ) : null}
          {bulkActions?.({ targets, run, pending })}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={labels.clearSelection}
            onClick={clear}
          >
            <X />
          </Button>
        </div>
      ) : null}

      <DataTable
        key={selectionKey}
        columns={tableColumns}
        data={rows}
        getRowId={(row) => String(row.id)}
        caption={collection.labels.plural}
        selectable={selectable}
        defaultSelectedIds={selected}
        onSelectionChange={(ids) => {
          setAll(null)
          setSelected(ids)
        }}
        defaultSorting={
          sorted
            ? {
                columnId: sorted,
                direction: query.sort.startsWith("-") ? "desc" : "asc",
              }
            : null
        }
        sortHref={(sorting) => {
          const plain = collection.defaultSort ?? ""
          if (sorting)
            return hrefOf({
              sort:
                (sorting.direction === "desc" ? "-" : "") + sorting.columnId,
            })
          // Third click drops the sorting, unless the list is sorted that way anyway
          return hrefOf({ sort: plain === query.sort ? sorted : plain })
        }}
        noMatchState={labels.noMatch}
        emptyState={
          filtered ? (
            <span className="flex flex-col items-center gap-3">
              {labels.noMatch}
              <Button asChild variant="outline" size="sm">
                <a href={hrefOf({ search: "", where: [] })}>
                  {labels.resetList}
                </a>
              </Button>
            </span>
          ) : (
            (emptyState ?? labels.empty)
          )
        }
        labels={{
          table: collection.labels.plural,
          selectAll: labels.selectAll,
          selectRow: labels.selectRow,
          scrollLeft: labels.scrollLeft,
          scrollRight: labels.scrollRight,
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span className="tabular-nums">
          {fill(labels.range, {
            from: total ? (page - 1) * query.limit + 1 : 0,
            to: Math.min(page * query.limit, total),
            total: total.toLocaleString(locale),
          })}
        </span>
        {pageCount > 1 ? (
          <Pagination
            page={page}
            pageCount={pageCount}
            href={(next) => hrefOf({ page: next })}
            iconOnly
            label={labels.pages}
            previousLabel={labels.previous}
            nextLabel={labels.next}
            pageLabel={(next) => fill(labels.page, { page: next })}
            className="mx-0 w-auto"
          />
        ) : null}
        <label className="flex items-center gap-2">
          {labels.perPage}
          <Select
            size="sm"
            wrapperClassName="w-20"
            value={String(query.limit)}
            onValueChange={(limit) =>
              navigate(hrefOf({ limit: Number(limit) }))
            }
          >
            {PAGE_SIZES.map((size) => (
              <SelectOption key={size} value={String(size)}>
                {size}
              </SelectOption>
            ))}
          </Select>
        </label>
      </div>

      {onBulkSave ? (
        <>
          <BulkEdit
            collection={collection}
            open={editing}
            onOpenChange={setEditing}
            count={targets.length}
            pending={pending}
            loadSuggestions={loadSuggestions}
            onSave={(values) => {
              const ask = confirmBulkSave?.(values, targets.length)
              if (ask) {
                setQuestion({ ...ask, values })
                setAsking(true)
              } else run((picked) => onBulkSave(picked, values))
            }}
          />
          <ConfirmDialog
            open={asking}
            onOpenChange={setAsking}
            question={question}
            onConfirm={() => {
              setAsking(false)
              if (question) run((picked) => onBulkSave(picked, question.values))
            }}
          />
        </>
      ) : null}
    </div>
  )
}

function ColumnPicker({
  collection,
  value,
  onApply,
}: {
  collection: Collection
  value: readonly string[]
  onApply: (columns: string[]) => void
}) {
  const { roles, labels } = useAdmin()
  const fields = columnFields(collection, roles)
  // Quick clicks build on each other: the address follows with a delay
  const [sent, setSent] = React.useState<readonly string[] | null>(null)
  if (sent && sent.join() === value.join()) setSent(null)
  const chosen = sent ?? value
  const apply = (next: string[]) => {
    setSent(next)
    onApply(next)
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline">
          <Columns3 />
          {labels.columns}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={labels.columns}
        className="max-h-96 w-64 overflow-y-auto"
      >
        <ul className="flex flex-col gap-3">
          {fields.map((field) => {
            const on = chosen.includes(field.name)
            return (
              <li key={field.name}>
                <Checkbox
                  size="sm"
                  label={field.label}
                  checked={on}
                  disabled={on && chosen.length === 1}
                  onChange={() =>
                    apply(
                      // A new column takes its place in the order of the description
                      fields
                        .map((item) => item.name)
                        .filter((name) =>
                          name === field.name ? !on : chosen.includes(name),
                        ),
                    )
                  }
                />
              </li>
            )
          })}
        </ul>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-3"
          onClick={() => apply([...collection.defaultColumns])}
        >
          {labels.columnsReset}
        </Button>
      </PopoverContent>
    </Popover>
  )
}

function Filters({
  collection,
  value,
  loadSuggestions,
  onApply,
}: {
  collection: Collection
  value: Where
  loadSuggestions?: (path: string) => Promise<string[]>
  onApply: (where: Where) => void
}) {
  const { roles, labels } = useAdmin()
  const paths = React.useMemo(
    () => filterFields(collection, roles),
    [collection, roles],
  )
  const [draft, setDraft] = React.useState<Where>(value)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [known, setKnown] = React.useState<Record<string, string[]>>({})

  // Known values are loaded for the fields that are in use
  const wanted = draft
    .flat()
    .map((condition) => condition.field)
    .filter((path) => {
      const field = paths.find((item) => item.path === path)?.field
      return field?.type === "text" && field.suggest && !known[path]
    })[0]
  React.useEffect(() => {
    if (!wanted || !loadSuggestions) return
    let current = true
    loadSuggestions(wanted).then(
      (list) => current && setKnown((all) => ({ ...all, [wanted]: list })),
      () => {},
    )
    return () => {
      current = false
    }
  }, [wanted, loadSuggestions])

  const fields = paths.map(
    ({ path, label, field }): FilterField => ({
      path,
      label,
      type: FILTER_TYPES[field.type],
      operators: operatorsFor(field),
      options: field.type === "select" ? field.options : undefined,
      suggestions:
        field.type === "text" && field.suggest
          ? (known[path] ?? [])
          : undefined,
    }),
  )

  return (
    <form
      className="rounded-lg border bg-card p-3 sm:p-4"
      onSubmit={(event) => {
        event.preventDefault()
        const problems = draft.flatMap((group, g) =>
          group.flatMap((condition, c) =>
            checkCondition(paths, condition, `${g}.${c}`),
          ),
        )
        setErrors(
          Object.fromEntries(
            problems.map((issue) => [
              issue.path,
              issueText(issue, labels.issues),
            ]),
          ),
        )
        if (!problems.length) onApply(draft)
      }}
    >
      <FilterBuilder
        fields={fields}
        value={draft}
        onValueChange={(next) => {
          setDraft(next as Where)
          setErrors({})
        }}
        errors={errors}
        labels={labels.filterBuilder}
      />
      <div className="mt-4 flex gap-2">
        <Button type="submit" size="sm">
          {labels.filtersApply}
        </Button>
        {value.length ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onApply([])}
          >
            {labels.filtersReset}
          </Button>
        ) : null}
      </div>
    </form>
  )
}

function BulkEdit({
  collection,
  open,
  onOpenChange,
  count,
  pending,
  loadSuggestions,
  onSave,
}: {
  collection: Collection
  open: boolean
  onOpenChange: (open: boolean) => void
  count: number
  pending: boolean
  loadSuggestions?: (path: string) => Promise<string[]>
  onSave: (values: Rec) => void
}) {
  const { roles, locale, labels } = useAdmin()
  const fields = dataFields(collection.fields).filter(
    (field) =>
      !field.readOnly &&
      !field.virtual &&
      !field.hideIn?.includes("bulk") &&
      allows(field.access?.update, roles),
  )
  const [values, setValues] = React.useState<Rec>({})
  const [issues, setIssues] = React.useState<Issue[]>([])
  const names = Object.keys(values)
  const amount = countOf(collection, count, locale)

  // A closed panel forgets its values: the next selection is another matter
  const [wasOpen, setWasOpen] = React.useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) {
      setValues({})
      setIssues([])
    }
  }

  const save = () => {
    const problems = names.flatMap((name) => {
      const field = findField(collection, name)
      return field ? checkValue(field, cleanValue(field, values[name])) : []
    })
    setIssues(problems)
    if (!problems.length)
      onSave(
        Object.fromEntries(names.map((name) => [name, values[name] ?? null])),
      )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent showCloseButton={false} className="w-full sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>{fill(labels.bulkTitle, { count: amount })}</SheetTitle>
          <SheetDescription>{labels.bulkText}</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-1">
          {names.map((name) => {
            const field = findField(collection, name)
            if (!field) return null
            return (
              <div key={name} className="flex items-end gap-2">
                <RecordField
                  collection={collection}
                  field={field}
                  value={values[name]}
                  onValueChange={(value) =>
                    setValues((current) => ({ ...current, [name]: value }))
                  }
                  issues={issues}
                  loadSuggestions={loadSuggestions}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`${labels.bulkRemove}: ${field.label}`}
                  onClick={() =>
                    setValues((current) =>
                      Object.fromEntries(
                        Object.entries(current).filter(([key]) => key !== name),
                      ),
                    )
                  }
                >
                  <X />
                </Button>
              </div>
            )
          })}
          {names.length < fields.length ? (
            <Select
              aria-label={labels.bulkAdd}
              placeholder={labels.bulkAdd}
              // Goes back to the placeholder after every pick
              key={names.join()}
              onValueChange={(name) =>
                setValues((current) => ({
                  ...current,
                  [name]:
                    findField(collection, name)?.type === "checkbox"
                      ? false
                      : undefined,
                }))
              }
            >
              {fields
                .filter((field) => !names.includes(field.name))
                .map((field) => (
                  <SelectOption key={field.name} value={field.name}>
                    {field.label}
                  </SelectOption>
                ))}
            </Select>
          ) : null}
          {names.length ? (
            <p className="text-sm text-muted-foreground">{labels.bulkClear}</p>
          ) : null}
        </div>
        <SheetFooter className="border-t">
          <Button
            type="button"
            disabled={!names.length || pending}
            onClick={save}
          >
            {pending ? <Spinner aria-hidden="true" /> : null}
            {fill(labels.bulkApply, { count: amount })}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {labels.cancel}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
