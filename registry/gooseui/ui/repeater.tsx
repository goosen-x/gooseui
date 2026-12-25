"use client"

import { ArrowDown, ArrowUp, ChevronRight, Plus, Trash2 } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/gooseui/ui/collapsible"

export type RepeaterLabels = {
  add: string
  empty: string
  /** `{index}` is the number of the row */
  row: string
  /** `{row}` is the title of the row */
  moveUp: string
  moveDown: string
  remove: string
  /** Announced to screen readers. `{index}` is the new number */
  moved: string
  added: string
  removed: string
  invalid: string
}

const defaultLabels: RepeaterLabels = {
  add: "Add row",
  empty: "No rows yet",
  row: "Row {index}",
  moveUp: "Move up: {row}",
  moveDown: "Move down: {row}",
  remove: "Remove: {row}",
  moved: "Row moved to position {index}",
  added: "Row {index} added",
  removed: "Row {index} removed",
  invalid: "has errors",
}

export type RepeaterProps<T> = Omit<
  React.ComponentProps<"div">,
  "children" | "onChange"
> & {
  rows: readonly T[]
  onRowsChange: (rows: T[]) => void
  /** Value of a new row */
  newRow: () => T
  /** Fields of one row */
  children: (row: T, index: number) => React.ReactNode
  /** Title of a row. Falls back to "Row N" */
  rowTitle?: (row: T, index: number) => string | undefined
  /** Short text on the right of the title */
  rowSummary?: (row: T, index: number) => React.ReactNode
  /** Rows with errors: they are marked and unfolded */
  invalidRows?: readonly number[]
  /** Unfold the rows that exist from the start */
  defaultOpen?: boolean
  /** Hides the add button when there are this many rows */
  maxRows?: number
  disabled?: boolean
  labels?: Partial<RepeaterLabels>
}

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )

/**
 * List of equal groups of fields: rows are added, removed, folded and put in
 * order with buttons, so everything works from the keyboard and on a phone.
 * The rows themselves live outside, in `rows`.
 */
export function Repeater<T>({
  rows,
  onRowsChange,
  newRow,
  children,
  rowTitle,
  rowSummary,
  invalidRows = [],
  defaultOpen = false,
  maxRows,
  disabled = false,
  labels: labelsProp,
  className,
  ...props
}: RepeaterProps<T>) {
  const t = { ...defaultLabels, ...labelsProp }
  const root = React.useRef<HTMLDivElement>(null)
  // Rows have no id of their own, so each gets a key that travels with it
  const id = React.useId()
  const [{ keys, next }, setList] = React.useState(() => ({
    keys: rows.map((_, index) => `${id}${index}`),
    next: rows.length,
  }))
  const [open, setOpen] = React.useState<ReadonlySet<string>>(
    () => new Set(defaultOpen ? keys : []),
  )
  const [message, setMessage] = React.useState("")
  const focus = React.useRef<string | null>(null)

  // The list was replaced from outside: rows added or removed elsewhere
  if (keys.length !== rows.length)
    setList({
      keys: rows.map((_, index) => keys[index] ?? `${id}${next + index}`),
      next: next + rows.length,
    })

  const invalid = invalidRows.join()
  React.useEffect(() => {
    if (!invalid) return
    const wanted = invalid.split(",").map((index) => keys[Number(index)])
    setOpen((current) => new Set([...current, ...wanted.filter(Boolean)]))
    // Only a new set of errors unfolds rows, folding one by hand stays possible
  }, [invalid])

  React.useEffect(() => {
    if (!focus.current) return
    const target = root.current?.querySelector<HTMLElement>(focus.current)
    focus.current = null
    target?.focus()
  })

  const toggle = (key: string, unfold: boolean) =>
    setOpen((current) => {
      const all = new Set(current)
      if (unfold) all.add(key)
      else all.delete(key)
      return all
    })

  const move = (index: number, step: -1 | 1) => {
    const to = index + step
    const order = rows.map((_, i) => i)
    order.splice(to, 0, ...order.splice(index, 1))
    setList({ keys: order.map((i) => keys[i]), next })
    onRowsChange(order.map((i) => rows[i]))
    setMessage(fill(t.moved, { index: to + 1 }))
    // At the edge the pressed button turns off, the opposite one takes the focus
    const side =
      to === 0
        ? "down"
        : to === rows.length - 1
          ? "up"
          : step < 0
            ? "up"
            : "down"
    focus.current = `[data-row="${keys[index]}"] [data-move="${side}"]`
  }

  const add = () => {
    const key = `${id}${next}`
    setList({ keys: [...keys, key], next: next + 1 })
    toggle(key, true)
    onRowsChange([...rows, newRow()])
    setMessage(fill(t.added, { index: rows.length + 1 }))
    focus.current = `[data-row="${key}"] [data-slot="repeater-row-content"] :is(input, select, textarea)`
  }

  const remove = (index: number) => {
    const near = keys[index + 1] ?? keys[index - 1]
    setList({ keys: keys.filter((_, i) => i !== index), next })
    onRowsChange(rows.filter((_, i) => i !== index))
    setMessage(fill(t.removed, { index: index + 1 }))
    focus.current = near
      ? `[data-row="${near}"] [aria-expanded]`
      : '[data-slot="repeater-add"]'
  }

  return (
    <div
      ref={root}
      data-slot="repeater"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      {rows.length ? (
        <ol className="flex flex-col gap-2">
          {rows.map((row, index) => {
            const key = keys[index] ?? String(index)
            const title =
              rowTitle?.(row, index) || fill(t.row, { index: index + 1 })
            const wrong = invalidRows.includes(index)
            return (
              <li
                key={key}
                data-row={key}
                data-slot="repeater-row"
                className={cn(
                  "min-w-0 rounded-md border bg-card text-card-foreground",
                  wrong && "border-destructive",
                )}
              >
                <Collapsible
                  open={open.has(key)}
                  onOpenChange={(unfold) => toggle(key, unfold)}
                >
                  <div className="flex items-center gap-1 p-1">
                    <CollapsibleTrigger className="group/row flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50">
                      <ChevronRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded/row:rotate-90 motion-reduce:transition-none"
                      />
                      <span className="text-muted-foreground tabular-nums">
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {title}
                        {wrong ? (
                          <span className="text-destructive">
                            , {t.invalid}
                          </span>
                        ) : null}
                      </span>
                      {rowSummary ? (
                        <span className="shrink-0 text-muted-foreground tabular-nums">
                          {rowSummary(row, index)}
                        </span>
                      ) : null}
                    </CollapsibleTrigger>
                    {disabled ? null : (
                      <div className="flex shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          data-move="up"
                          disabled={index === 0}
                          aria-label={fill(t.moveUp, { row: title })}
                          className="size-8"
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          data-move="down"
                          disabled={index === rows.length - 1}
                          aria-label={fill(t.moveDown, { row: title })}
                          className="size-8"
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={fill(t.remove, { row: title })}
                          className="size-8 hover:text-destructive"
                          onClick={() => remove(index)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    )}
                  </div>
                  <CollapsibleContent>
                    <div
                      data-slot="repeater-row-content"
                      className="border-t p-3 sm:p-4"
                    >
                      {children(row, index)}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">{t.empty}</p>
      )}
      {disabled || (maxRows !== undefined && rows.length >= maxRows) ? null : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-slot="repeater-add"
          className="self-start"
          onClick={add}
        >
          <Plus />
          {t.add}
        </Button>
      )}
      <span role="status" className="sr-only">
        {message}
      </span>
    </div>
  )
}
