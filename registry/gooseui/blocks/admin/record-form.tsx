"use client"

import * as React from "react"
import {
  applyChange,
  type Collection,
  changedFields,
  dataFields,
  type FormNode,
  findField,
  type Issue,
  isLayout,
  issueText,
  type LayoutNode,
  pathLabel,
  type Rec,
  rebase,
} from "@/registry/gooseui/lib/admin-core"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/gooseui/ui/alert"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/gooseui/ui/collapsible"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/gooseui/ui/dialog"
import { Spinner } from "@/registry/gooseui/ui/spinner"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/gooseui/ui/tabs"
import { toast } from "@/registry/gooseui/ui/toast"
import { useAdmin, useUnsavedChanges } from "./admin-provider"
import { ConfirmDialog, type Question } from "./confirm-dialog"
import { RecordDiff } from "./record-diff"
import { FieldGrid, RecordField } from "./record-field"
import { fieldNames, formatDate } from "./record-value"

export type RecordConflict = {
  /** Number of the change that is stored now */
  revision: number
  record: Rec
  /** Changes the person has not seen, newest first. `fields` are field names */
  changes: readonly {
    revision: number
    name: string
    fields: string
    time: string
  }[]
}

export type SaveRequest = { values: Rec; revision: number; publish?: boolean }

export type SaveResult =
  | { ok: true; changed: boolean; value: Rec }
  | {
      ok: false
      message: string
      issues?: Issue[]
      conflict?: RecordConflict
    }

export type RecordFormProps = {
  collection: Collection
  record: Rec
  /** Number of the change this record was read at. Saving compares it */
  revision?: number
  onSave: (request: SaveRequest) => Promise<SaveResult>
  /** Values to start with, for example copied from another record. They count as unsaved */
  initialValues?: Rec
  /** `create` allows saving a record before anything is typed */
  mode?: "edit" | "create"
  /** Changes kept outside the fields, for example picked files */
  extraChanges?: boolean
  /** Nothing may be saved, for example a record of a newer version */
  readOnly?: boolean
  /** Blocks for the `slot` nodes of the collection, by name */
  slots?: Record<string, React.ReactNode>
  /** Counters next to the names of tabs, by tab id */
  tabBadges?: Record<string, React.ReactNode>
  /** Line about the state of the record, on the left of the buttons */
  status?: React.ReactNode
  /** Menu on the right of the buttons */
  menu?: React.ReactNode
  /** Content under the fields of the right column */
  aside?: React.ReactNode
  /** Help text that depends on the values, by field name. Replaces the one of the description */
  fieldHelp?: (name: string, values: Rec) => string | undefined
  /** Question to ask before the record turns from `before` into `after` */
  confirmSave?: (before: Rec, after: Rec) => Question | undefined
  loadSuggestions?: (path: string) => Promise<string[]>
}

type TabsNode = Extract<LayoutNode, { type: "tabs" }>

/** Tab that holds the field with this path */
function tabOf(nodes: readonly FormNode[], path: string) {
  const name = path.split(".")[0]
  const tabs = nodes.find((node): node is TabsNode => node.type === "tabs")
  return tabs?.tabs.find((tab) =>
    dataFields(tab.fields).some((field) => field.name === name),
  )?.id
}

/**
 * Edit form of a record, built from the description of its collection: main
 * and right columns, tabs, groups and rows. Saves only what changed, checks
 * the values before sending them, and when someone else saved first asks what
 * to do instead of overwriting their work.
 */
export function RecordForm({
  collection,
  record,
  revision = 0,
  onSave,
  initialValues,
  mode = "edit",
  extraChanges = false,
  readOnly = false,
  slots = {},
  tabBadges = {},
  status,
  menu,
  aside,
  fieldHelp,
  confirmSave,
  loadSuggestions,
}: RecordFormProps) {
  const { roles, locale, timeZone, labels } = useAdmin()
  const [base, setBase] = React.useState({ record, revision })
  const [values, setValues] = React.useState<Rec>({
    ...record,
    ...initialValues,
  })
  const [issues, setIssues] = React.useState<Issue[]>([])
  const [conflict, setConflict] = React.useState<
    (RecordConflict & { publish?: boolean }) | null
  >(null)
  const [question, setQuestion] = React.useState<
    (Question & { go: () => void }) | null
  >(null)
  const [asking, setAsking] = React.useState(false)
  const [saving, setSaving] = React.useState<"save" | "publish" | null>(null)
  const firstTab = collection.fields.find(
    (node): node is TabsNode => node.type === "tabs",
  )?.tabs[0]?.id
  const [tab, setTab] = React.useState(firstTab ?? "")
  const root = React.useRef<HTMLDivElement>(null)
  const focusPath = React.useRef<string | null>(null)
  const summaryId = React.useId()

  // The page brought a newer record: a photo was replaced, a version restored
  const [seen, setSeen] = React.useState(revision)
  if (seen !== revision) {
    setSeen(revision)
    if (revision !== base.revision) {
      const moved = rebase(collection, base.record, values, record)
      // With clashes the old revision stays, so saving asks what to do
      if (!moved.clashes.length) {
        setBase({ record, revision })
        setValues(moved.values)
      }
    }
  }

  const changed = changedFields(collection, base.record, values)
  const isDraft =
    collection.draftField !== undefined &&
    base.record[collection.draftField] === true
  const dirty = changed.length > 0 || extraChanges
  const canSave = !readOnly && saving === null && (dirty || mode === "create")
  useUnsavedChanges(dirty && !readOnly)

  React.useEffect(() => {
    const path = focusPath.current
    if (!path) return
    focusPath.current = null
    // One frame lets a folded row open before it takes the focus
    requestAnimationFrame(() => {
      const holder =
        root.current?.querySelector(`[data-field-path="${path}"]`) ??
        root.current?.querySelector(`[data-field-path="${path.split(".")[0]}"]`)
      holder?.scrollIntoView({ block: "center" })
      holder
        ?.querySelector<HTMLElement>("input, select, textarea, button")
        ?.focus({ preventScroll: true })
    })
  })

  const goTo = (path: string) => {
    const next = tabOf(collection.fields, path)
    if (next) setTab(next)
    focusPath.current = path
    // The same tab renders nothing new, so the effect needs a push
    setIssues((current) => [...current])
  }
  const showIssues = (next: Issue[]) => {
    setIssues(next)
    if (next[0]) goTo(next[0].path)
    setIssues(next)
  }

  const save = async (
    publish: boolean,
    from: { record: Rec; revision: number } = base,
    current: Rec = values,
    confirmed = false,
  ) => {
    const names = changedFields(collection, from.record, current)
    // An unknown value travels as null: a missing key would mean "not changed"
    const patch = Object.fromEntries(
      names.map((name) => [name, current[name] ?? null]),
    )
    const check = applyChange(
      collection,
      from.record,
      { type: "set", values: patch, publish },
      roles,
    )
    if (!check.ok) {
      // Saving from the conflict dialog ends here too, it would cover the list
      setConflict(null)
      showIssues(check.issues)
      return
    }
    setIssues([])
    const ask = confirmed ? undefined : confirmSave?.(from.record, check.value)
    if (ask) {
      setQuestion({ ...ask, go: () => save(publish, from, current, true) })
      setAsking(true)
      return
    }
    setSaving(publish ? "publish" : "save")
    try {
      const result = await onSave({
        values: patch,
        revision: from.revision,
        publish: publish || undefined,
      })
      if (result.ok) {
        const stored = result.value
        // What was typed while the answer was on its way stays unsaved
        setValues(
          (latest) => rebase(collection, current, latest, stored).values,
        )
        setBase({ record: stored, revision: Number(stored.revision ?? 0) })
        setConflict(null)
        toast.success(result.changed ? labels.saved : labels.nothingChanged)
      } else if (result.conflict) {
        setConflict({ ...result.conflict, publish })
      } else {
        setConflict(null)
        if (result.issues?.length) showIssues(result.issues)
        toast.error(result.message)
      }
    } catch {
      toast.error(labels.failed)
    } finally {
      setSaving(null)
    }
  }

  const latest = React.useRef({ save, canSave })
  React.useEffect(() => {
    latest.current = { save, canSave }
  })
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // By the key's place too: `key` is another letter on a non-Latin layout
      const isS = event.key.toLowerCase() === "s" || event.code === "KeyS"
      if (!isS || !(event.metaKey || event.ctrlKey)) return
      if (event.shiftKey || event.altKey) return
      event.preventDefault()
      if (document.querySelector("dialog[open]")) return
      if (latest.current.canSave) void latest.current.save(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const setField = (name: string, value: unknown) => {
    setValues((current) => ({ ...current, [name]: value }))
    if (issues.some((issue) => issue.path.split(".")[0] === name))
      setIssues(issues.filter((issue) => issue.path.split(".")[0] !== name))
  }

  const renderNodes = (nodes: readonly FormNode[]) => (
    <FieldGrid>
      {nodes.map((node, index) => {
        if (node.type === "slot")
          return slots[node.name] ? (
            <div key={node.name} className="col-span-6 min-w-0">
              {slots[node.name]}
            </div>
          ) : null
        if (isLayout(node))
          return (
            <div key={`${node.type}-${index}`} className="col-span-6 min-w-0">
              {node.type === "tabs" ? renderTabs(node) : renderSection(node)}
            </div>
          )
        if (node.sidebar || node.hideIn?.includes("form")) return null
        return renderField(node.name)
      })}
    </FieldGrid>
  )

  const renderField = (name: string) => {
    const field = findField(collection, name)
    return field ? (
      <RecordField
        key={name}
        collection={collection}
        field={field}
        value={values[name]}
        onValueChange={(value) => setField(name, value)}
        issues={issues}
        loadSuggestions={loadSuggestions}
        disabled={readOnly}
        help={fieldHelp?.(name, values) ?? field.help}
      />
    ) : null
  }

  const renderTabs = (node: TabsNode) => {
    // A tab that only waits for a block nobody passed has nothing to show
    const tabs = node.tabs.filter((item) =>
      item.fields.some((inner) => inner.type !== "slot" || slots[inner.name]),
    )
    return (
      <Tabs value={tab} onValueChange={setTab} className="gap-5">
        <div className="overflow-x-auto [scrollbar-width:thin]">
          <TabsList variant="underline" className="min-w-max">
            {tabs.map((item) => {
              const wrong = issues.filter(
                (issue) => tabOf(collection.fields, issue.path) === item.id,
              ).length
              const badge = tabBadges[item.id]
              return (
                <TabsTrigger key={item.id} value={item.id}>
                  {item.label}
                  {badge ? (
                    <span className="text-muted-foreground tabular-nums">
                      {badge}
                    </span>
                  ) : null}
                  {wrong ? (
                    <span className="text-destructive">
                      <span aria-hidden="true">●</span>
                      <span className="sr-only">{labels.rowInvalid}</span>
                    </span>
                  ) : null}
                </TabsTrigger>
              )
            })}
          </TabsList>
        </div>
        {tabs.map((item) => (
          <TabsContent key={item.id} value={item.id}>
            {renderNodes(item.fields)}
          </TabsContent>
        ))}
      </Tabs>
    )
  }

  const renderSection = (node: Extract<LayoutNode, { type: "section" }>) => (
    <Collapsible defaultOpen={!node.collapsed} className="rounded-lg border">
      <CollapsibleTrigger className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-left font-medium outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50">
        {node.label}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="border-t p-4">
          {node.help ? (
            <p className="mb-4 text-sm text-muted-foreground">{node.help}</p>
          ) : null}
          {renderNodes(node.fields)}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )

  const side = dataFields(collection.fields).filter(
    (field) =>
      field.sidebar &&
      !field.hideIn?.includes("form") &&
      // The system writes these when the record is saved
      !(mode === "create" && (field.readOnly || field.virtual)),
  )

  return (
    <div ref={root} data-slot="record-form">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-background px-4 py-2.5 md:-mx-6 md:px-6">
        <div className="flex min-w-0 flex-1 basis-60 flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {status}
          {dirty && !readOnly ? (
            <span className="text-primary">{labels.unsaved}</span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={isDraft ? "outline" : "default"}
            disabled={!canSave}
            aria-keyshortcuts="Control+S Meta+S"
            onClick={() => save(false)}
          >
            {saving === "save" ? <Spinner aria-hidden="true" /> : null}
            {saving === "save"
              ? labels.saving
              : mode === "create"
                ? isDraft
                  ? labels.createDraft
                  : labels.create
                : labels.save}
          </Button>
          {isDraft ? (
            <Button
              type="button"
              disabled={readOnly || saving !== null}
              onClick={() => save(true)}
            >
              {saving === "publish" ? <Spinner aria-hidden="true" /> : null}
              {saving === "publish" ? labels.saving : labels.publish}
            </Button>
          ) : null}
          {menu}
        </div>
      </div>

      {issues.length ? (
        <Alert
          variant="destructive"
          className="mt-4"
          aria-labelledby={summaryId}
        >
          <AlertTitle id={summaryId}>{labels.notSaved}</AlertTitle>
          <AlertDescription>
            <p>{labels.notSavedText}</p>
            <ul className="mt-1 flex flex-col items-start gap-1">
              {issues.map((issue) => (
                <li key={`${issue.path}-${issue.code}`}>
                  <button
                    type="button"
                    className="cursor-pointer text-left underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    onClick={() => goTo(issue.path)}
                  >
                    {pathLabel(collection, issue.path)}
                  </button>
                  : {issueText(issue, labels.issues)}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">{renderNodes(collection.fields)}</div>
        {side.length || aside ? (
          <aside
            aria-label={labels.sidebar}
            className="flex min-w-0 flex-col gap-6 border-t pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6"
          >
            <FieldGrid>
              {side.map((field) => renderField(field.name))}
            </FieldGrid>
            {aside}
          </aside>
        ) : null}
      </div>

      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        question={question}
        onConfirm={() => {
          setAsking(false)
          question?.go()
        }}
      />

      <ConflictDialog
        collection={collection}
        conflict={conflict}
        base={base.record}
        values={values}
        saving={saving !== null}
        locale={locale}
        timeZone={timeZone}
        onTake={() => {
          if (!conflict) return
          setBase({ record: conflict.record, revision: conflict.revision })
          setValues(conflict.record)
          setIssues([])
          setConflict(null)
        }}
        onKeep={() => {
          if (!conflict) return
          const fresh = { record: conflict.record, revision: conflict.revision }
          const merged = rebase(
            collection,
            base.record,
            values,
            conflict.record,
          )
          setBase(fresh)
          setValues(merged.values)
          // The new revision goes along: a third change brings this dialog back
          void save(conflict.publish === true, fresh, merged.values)
        }}
        onBack={() => setConflict(null)}
      />
    </div>
  )
}

function ConflictDialog({
  collection,
  conflict,
  base,
  values,
  saving,
  locale,
  timeZone,
  onTake,
  onKeep,
  onBack,
}: {
  collection: Collection
  conflict: RecordConflict | null
  base: Rec
  values: Rec
  saving: boolean
  locale: string
  timeZone?: string
  onTake: () => void
  onKeep: () => void
  onBack: () => void
}) {
  const { labels } = useAdmin()
  const clashes = conflict
    ? rebase(collection, base, values, conflict.record).clashes
    : []
  return (
    <Dialog open={conflict !== null} onOpenChange={(open) => !open && onBack()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-3xl"
      >
        <DialogHeader>
          <DialogTitle>{labels.conflictTitle}</DialogTitle>
          <DialogDescription>{labels.conflictText}</DialogDescription>
        </DialogHeader>
        {conflict ? (
          <>
            {conflict.changes.length ? (
              <div className="text-sm">
                <p className="font-medium">{labels.conflictChanges}</p>
                <ul className="mt-1 flex flex-col gap-1 text-muted-foreground">
                  {conflict.changes.map((change) => (
                    <li key={change.revision}>
                      <span className="text-foreground">{change.name}</span>,{" "}
                      {formatDate(change.time, locale, {
                        time: true,
                        timeZone,
                      })}
                      : {fieldNames(collection, change.fields)}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {clashes.length ? (
              <div className="text-sm">
                <p className="mb-2 font-medium">{labels.conflictClashes}</p>
                <RecordDiff
                  collection={collection}
                  before={conflict.record}
                  after={values}
                  only={clashes}
                  beforeTitle={labels.conflictTheirs}
                  afterTitle={labels.conflictMine}
                />
              </div>
            ) : (
              <p className="text-sm">{labels.conflictNoClashes}</p>
            )}
          </>
        ) : null}
        <DialogFooter className="flex-wrap">
          <Button type="button" variant="ghost" onClick={onBack}>
            {labels.conflictBack}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={onTake}
          >
            {labels.conflictTake}
          </Button>
          <Button type="button" disabled={saving} onClick={onKeep}>
            {labels.conflictKeep}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
