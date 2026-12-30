"use client"

import { Plus, X } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import { Combobox } from "@/registry/gooseui/ui/combobox"
import { Input } from "@/registry/gooseui/ui/input"
import { Select, SelectOption } from "@/registry/gooseui/ui/select"

export type FilterField = {
  /** Sent back in a condition as `field` */
  path: string
  label: string
  type: "text" | "number" | "date" | "select" | "checkbox"
  /** Operators this field may be compared with */
  operators: readonly string[]
  options?: readonly { value: string; label: string }[]
  /** Known values, offered while a person types */
  suggestions?: readonly string[]
}

export type FilterCondition<Op extends string = string> = {
  field: string
  op: Op
  value?: string
}

export type FilterBuilderLabels = {
  where: string
  and: string
  or: string
  field: string
  operator: string
  value: string
  addCondition: string
  addGroup: string
  remove: string
  yes: string
  no: string
  choose: string
  empty: string
  operators: Record<string, string>
  /** Words for dates: "after" reads better than "more than" */
  dateOperators: Record<string, string>
}

const defaultLabels: FilterBuilderLabels = {
  where: "Where",
  and: "and",
  or: "or",
  field: "Field",
  operator: "Condition",
  value: "Value",
  addCondition: "Condition",
  addGroup: "Or another group",
  remove: "Remove condition",
  yes: "Yes",
  no: "No",
  choose: "Choose…",
  empty: "Nothing similar yet",
  operators: {
    is: "is",
    is_not: "is not",
    contains: "contains",
    not_contains: "does not contain",
    gt: "is more than",
    gte: "is at least",
    lt: "is less than",
    lte: "is at most",
    known: "is filled in",
    unknown: "is empty",
  },
  dateOperators: {
    gt: "is after",
    gte: "is on or after",
    lt: "is before",
    lte: "is on or before",
  },
}

export type FilterBuilderProps<Op extends string = string> = Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> & {
  fields: readonly FilterField[]
  /** Groups joined by "or", conditions of a group joined by "and" */
  value: FilterCondition<Op>[][]
  onValueChange: (value: FilterCondition<Op>[][]) => void
  /** Operators that need no value. Default: "known" and "unknown" */
  operatorsWithoutValue?: readonly string[]
  /** What is wrong with a condition, by "group.condition": { "0.1": "Enter a number" } */
  errors?: Record<string, string>
  labels?: Partial<FilterBuilderLabels>
}

/**
 * Conditions of a list: field, operator and value, joined by "and" and "or".
 * Shows and edits `value`, the filtering itself happens elsewhere.
 */
export function FilterBuilder<Op extends string = string>({
  fields,
  value,
  onValueChange,
  operatorsWithoutValue = ["known", "unknown"],
  errors = {},
  labels: labelsProp,
  className,
  ...props
}: FilterBuilderProps<Op>) {
  const t = { ...defaultLabels, ...labelsProp }
  const id = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const focus = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (!focus.current) return
    const target = root.current?.querySelector<HTMLElement>(focus.current)
    focus.current = null
    target?.focus()
  })

  const groups = value.length ? value : [[]]
  const blank = (field = fields[0]): FilterCondition<Op> => ({
    field: field.path,
    op: field.operators[0] as Op,
    ...(field.type === "checkbox" ? { value: "true" } : {}),
  })
  const setGroup = (index: number, group: FilterCondition<Op>[]) =>
    onValueChange(
      groups
        .map((item, i) => (i === index ? group : item))
        .filter((item) => item.length),
    )

  const add = (index: number) => {
    const group = [...(groups[index] ?? []), blank()]
    focus.current = `[data-condition="${index}.${group.length - 1}"] select`
    onValueChange(
      index < groups.length
        ? groups.map((item, i) => (i === index ? group : item))
        : [...groups, group],
    )
  }
  const remove = (group: number, index: number) => {
    focus.current = `[data-add="${groups[group].length > 1 ? group : 0}"]`
    setGroup(
      group,
      groups[group].filter((_, i) => i !== index),
    )
  }

  return (
    <div
      ref={root}
      data-slot="filter-builder"
      className={cn("flex flex-col gap-3", className)}
      {...props}
    >
      {groups.map((group, g) => (
        <React.Fragment key={g}>
          {g > 0 ? (
            <p className="flex items-center gap-3 text-xs font-medium text-muted-foreground uppercase before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              {t.or}
            </p>
          ) : null}
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="sr-only">{g > 0 ? t.or : t.where}</legend>
            {group.map((condition, c) => {
              const at = `${g}.${c}`
              const field = fields.find((item) => item.path === condition.field)
              const error = errors[at]
              const errorId = `${id}-${at}-error`
              const change = (next: FilterCondition<Op>) =>
                setGroup(
                  g,
                  group.map((item, i) => (i === c ? next : item)),
                )
              const setValue = (text: string) =>
                change({ ...condition, value: text })
              const control = {
                "aria-label": `${t.value}: ${field?.label ?? condition.field}`,
                "aria-invalid": error ? true : undefined,
                "aria-describedby": error ? errorId : undefined,
              }
              return (
                <div
                  key={c}
                  data-condition={at}
                  className="grid grid-cols-[minmax(0,1fr)_2.25rem] gap-2 rounded-md border p-2 sm:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_2.25rem] sm:items-start sm:border-0 sm:p-0"
                >
                  <span className="hidden text-sm leading-9 text-muted-foreground sm:block sm:text-end">
                    {c > 0 ? t.and : t.where}
                  </span>
                  <Select
                    size="sm"
                    className="h-9"
                    aria-label={t.field}
                    value={condition.field}
                    onValueChange={(path) =>
                      change(blank(fields.find((item) => item.path === path)))
                    }
                  >
                    {field ? null : (
                      <SelectOption value={condition.field}>
                        {condition.field}
                      </SelectOption>
                    )}
                    {fields.map((item) => (
                      <SelectOption key={item.path} value={item.path}>
                        {item.label}
                      </SelectOption>
                    ))}
                  </Select>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`${t.remove}: ${field?.label ?? condition.field}`}
                    className="sm:order-last"
                    onClick={() => remove(g, c)}
                  >
                    <X />
                  </Button>
                  <Select
                    size="sm"
                    className="h-9"
                    wrapperClassName="col-span-2 sm:col-span-1"
                    aria-label={t.operator}
                    value={condition.op}
                    onValueChange={(op) =>
                      change({ ...condition, op: op as Op })
                    }
                  >
                    {(field?.operators ?? [condition.op]).map((op) => (
                      <SelectOption key={op} value={op}>
                        {(field?.type === "date" && t.dateOperators[op]) ||
                          t.operators[op] ||
                          op}
                      </SelectOption>
                    ))}
                  </Select>
                  <div className="col-span-2 min-w-0 sm:col-span-1">
                    {operatorsWithoutValue.includes(
                      condition.op,
                    ) ? null : field?.type === "select" ||
                      field?.type === "checkbox" ? (
                      <Select
                        {...control}
                        size="sm"
                        className="h-9"
                        placeholder={t.choose}
                        value={condition.value ?? ""}
                        onValueChange={setValue}
                      >
                        {(field.type === "checkbox"
                          ? [
                              { value: "true", label: t.yes },
                              { value: "false", label: t.no },
                            ]
                          : (field.options ?? [])
                        ).map((option) => (
                          <SelectOption key={option.value} value={option.value}>
                            {option.label}
                          </SelectOption>
                        ))}
                      </Select>
                    ) : field?.suggestions ? (
                      <Combobox
                        allowCustomValue
                        value={condition.value ?? ""}
                        inputValue={condition.value ?? ""}
                        onInputValueChange={setValue}
                        onValueChange={setValue}
                        options={field.suggestions.map((text) => ({
                          value: text,
                          label: text,
                        }))}
                        emptyMessage={t.empty}
                        addMessage={(text) => text}
                        inputProps={control}
                      />
                    ) : (
                      <Input
                        {...control}
                        type={field?.type === "date" ? "date" : "text"}
                        inputMode={
                          field?.type === "number" ? "decimal" : undefined
                        }
                        value={condition.value ?? ""}
                        onChange={(event) => setValue(event.target.value)}
                      />
                    )}
                    {error ? (
                      <p
                        id={errorId}
                        role="alert"
                        className="mt-1 text-sm text-destructive"
                      >
                        {error}
                      </p>
                    ) : null}
                  </div>
                </div>
              )
            })}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-add={g}
              className="self-start sm:ms-16"
              onClick={() => add(g)}
            >
              <Plus />
              {t.addCondition}
            </Button>
          </fieldset>
        </React.Fragment>
      ))}
      {value.length ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => add(value.length)}
        >
          <Plus />
          {t.addGroup}
        </Button>
      ) : null}
    </div>
  )
}
