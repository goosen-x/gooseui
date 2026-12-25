"use client"

import { ExternalLink, Lock } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import {
  allows,
  type Collection,
  type DataField,
  type Issue,
  issueText,
  isUnknown,
  type Rec,
} from "@/registry/gooseui/lib/admin-core"
import { Button } from "@/registry/gooseui/ui/button"
import { Combobox } from "@/registry/gooseui/ui/combobox"
import { DatePicker } from "@/registry/gooseui/ui/date-picker"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSet,
} from "@/registry/gooseui/ui/field"
import { Input } from "@/registry/gooseui/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/registry/gooseui/ui/input-group"
import { Repeater } from "@/registry/gooseui/ui/repeater"
import { Select, SelectOption } from "@/registry/gooseui/ui/select"
import { Switch } from "@/registry/gooseui/ui/switch"
import { Textarea } from "@/registry/gooseui/ui/textarea"
import { useAdmin } from "./admin-provider"
import { RecordValue, valueText } from "./record-value"

export type RecordFieldProps = {
  collection: Collection
  field: DataField
  /** Path of the field in the record: `price.low`, `sources.2.url` */
  path?: string
  value: unknown
  onValueChange: (value: unknown) => void
  issues?: readonly Issue[]
  /** Loads values other records use, for fields with `suggest` */
  loadSuggestions?: (path: string) => Promise<string[]>
  disabled?: boolean
  /** Replaces the help text of the description */
  help?: React.ReactNode
  className?: string
}

const WIDTHS = {
  full: "col-span-6",
  half: "col-span-6 @md:col-span-3",
  third: "col-span-6 @md:col-span-2",
}

/** Lays out fields in rows by their `width`. Narrow containers get one column */
export function FieldGrid({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className="@container">
      <div
        className={cn("grid grid-cols-6 gap-x-4 gap-y-5", className)}
        {...props}
      />
    </div>
  )
}

const text = (value: unknown) =>
  value === undefined || value === null ? "" : String(value)

/** Values other records use, loaded when the person first enters the field */
function useSuggestions(
  path: string,
  on: boolean | undefined,
  load?: (path: string) => Promise<string[]>,
) {
  const [options, setOptions] = React.useState<string[]>()
  const started = React.useRef(false)
  const start = () => {
    if (!on || !load || started.current) return
    started.current = true
    load(path).then(setOptions, () => {
      started.current = false
    })
  }
  return { options, start }
}

/**
 * The control for one field of a collection, chosen by its type: input, list
 * of options, switch, date, group or rows. Fields the person may not change
 * are shown as text.
 */
export function RecordField({
  collection,
  field,
  path = field.name,
  value,
  onValueChange,
  issues = [],
  loadSuggestions,
  disabled = false,
  help = field.help,
  className,
}: RecordFieldProps) {
  const { roles, locale, timeZone, labels } = useAdmin()
  const id = React.useId()
  const suggest = field.type === "text" && field.suggest
  const suggestions = useSuggestions(path, suggest, loadSuggestions)
  const locked = !allows(field.access?.update, roles)
  const width = cn(
    field.sidebar ? "col-span-6" : WIDTHS[field.width ?? "full"],
    className,
  )

  const own = issues.filter((issue) => issue.path === path)
  const error = own.map((issue) => issueText(issue, labels.issues)).join(". ")
  const helpId = help ? `${id}-help` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined

  const label = (
    <>
      {field.label}
      {field.required ? (
        <span aria-hidden="true" className="-ml-1 text-primary">
          *
        </span>
      ) : null}
    </>
  )
  const notes = (
    <>
      {help ? <FieldDescription id={helpId}>{help}</FieldDescription> : null}
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </>
  )

  if (field.readOnly || field.virtual || field.type === "image")
    return (
      <div data-field-path={path} className={cn("min-w-0 text-sm", width)}>
        <p className="text-muted-foreground">{field.label}</p>
        <p className="mt-0.5 break-words">
          <RecordValue
            field={field}
            value={value}
            locale={locale}
            timeZone={timeZone}
            labels={labels}
          />
        </p>
      </div>
    )

  if (field.type === "checkbox")
    return (
      <Field
        orientation="horizontal"
        invalid={Boolean(error)}
        data-field-path={path}
        className={cn("items-center justify-between", width)}
      >
        <div className="order-1 min-w-0">
          <FieldLabel htmlFor={id} className="flex items-center gap-1.5">
            {label}
            {locked ? (
              <Lock
                aria-hidden="true"
                className="size-3.5 text-muted-foreground"
              />
            ) : null}
          </FieldLabel>
          {locked ? <span className="sr-only">{labels.locked}</span> : null}
          {notes}
        </div>
        <span className="order-2 shrink-0">
          <Switch
            id={id}
            checked={value === true}
            disabled={disabled || locked}
            aria-describedby={describedBy}
            onChange={(event) => onValueChange(event.target.checked)}
          />
        </span>
      </Field>
    )

  const off = disabled || locked
  if (field.type === "group") {
    const group = (value ?? {}) as Rec
    return (
      <FieldSet
        data-field-path={path}
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        className={cn(
          "rounded-lg border p-4",
          error && "border-destructive",
          width,
        )}
      >
        <div className="flex min-h-8 items-center justify-between gap-2">
          <span id={`${id}-label`} className="flex gap-2 font-medium">
            {label}
          </span>
          {off || isUnknown(value) ? null : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`${labels.clear}: ${field.label}`}
              onClick={() => onValueChange(undefined)}
            >
              {labels.clear}
            </Button>
          )}
        </div>
        {notes}
        <FieldGrid>
          {field.fields.map((inner) => (
            <RecordField
              key={inner.name}
              collection={collection}
              field={inner}
              path={`${path}.${inner.name}`}
              value={group[inner.name]}
              onValueChange={(next) =>
                onValueChange({ ...group, [inner.name]: next })
              }
              issues={issues}
              loadSuggestions={loadSuggestions}
              disabled={off}
            />
          ))}
        </FieldGrid>
      </FieldSet>
    )
  }

  if (field.type === "array") {
    const rows = (Array.isArray(value) ? value : []) as Rec[]
    const title = field.fields.find((inner) => inner.name === field.rowTitle)
    const invalidRows = [
      ...new Set(
        issues
          .filter((issue) => issue.path.startsWith(`${path}.`))
          .map((issue) =>
            Number(issue.path.slice(path.length + 1).split(".")[0]),
          ),
      ),
    ].filter(Number.isInteger)
    return (
      <FieldSet
        data-field-path={path}
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        className={cn("gap-3", width)}
      >
        <span id={`${id}-label`} className="flex gap-2 font-medium">
          {label}
        </span>
        {notes}
        <Repeater
          rows={rows}
          onRowsChange={onValueChange}
          newRow={(): Rec => ({})}
          disabled={off}
          maxRows={field.maxRows}
          invalidRows={invalidRows}
          rowTitle={(row) =>
            title &&
            valueText(title, row[title.name], { locale, timeZone, labels })
          }
          labels={{
            add: labels.addRow,
            empty: labels.noRows,
            row: field.rowLabel ? `${field.rowLabel} {index}` : labels.row,
            moveUp: labels.moveUp,
            moveDown: labels.moveDown,
            remove: labels.removeRow,
            moved: labels.rowMoved,
            added: labels.rowAdded,
            removed: labels.rowRemoved,
            invalid: labels.rowInvalid,
          }}
        >
          {(row, index) => (
            <FieldGrid>
              {field.fields.map((inner) => (
                <RecordField
                  key={inner.name}
                  collection={collection}
                  field={inner}
                  path={`${path}.${index}.${inner.name}`}
                  value={row[inner.name]}
                  onValueChange={(next) =>
                    onValueChange(
                      rows.map((item, i) =>
                        i === index ? { ...item, [inner.name]: next } : item,
                      ),
                    )
                  }
                  issues={issues}
                  loadSuggestions={loadSuggestions}
                  disabled={off}
                />
              ))}
            </FieldGrid>
          )}
        </Repeater>
      </FieldSet>
    )
  }

  const control = {
    id,
    disabled: off,
    "aria-invalid": error ? true : undefined,
    "aria-required": field.required || undefined,
    "aria-describedby": describedBy,
  }
  const onText = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => onValueChange(event.target.value)

  const renderControl = () => {
    switch (field.type) {
      case "textarea":
        return (
          <Textarea
            {...control}
            rows={3}
            value={text(value)}
            onChange={onText}
          />
        )
      case "number":
        return field.unit ? (
          <InputGroup>
            <InputGroupInput
              {...control}
              inputMode="decimal"
              autoComplete="off"
              value={text(value)}
              onChange={onText}
            />
            <InputGroupAddon>
              <InputGroupText>{field.unit}</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        ) : (
          <Input
            {...control}
            inputMode="decimal"
            autoComplete="off"
            value={text(value)}
            onChange={onText}
          />
        )
      case "select":
        return (
          <Select
            {...control}
            value={text(value)}
            onValueChange={onValueChange}
          >
            <SelectOption value="">{labels.unknown}</SelectOption>
            {field.options.map((option) => (
              <SelectOption
                key={option.value}
                value={option.value}
                description={option.help}
              >
                {option.label}
              </SelectOption>
            ))}
          </Select>
        )
      case "date":
        return field.partial || field.time ? (
          <Input
            {...control}
            autoComplete="off"
            placeholder={labels.partialDate}
            value={text(value)}
            onChange={onText}
          />
        ) : (
          <DatePicker
            {...control}
            locale={locale}
            clearable
            value={text(value) || null}
            onValueChange={(next: string | null) => onValueChange(next ?? "")}
            className="w-full"
            labels={{
              placeholder: labels.pickDate,
              clear: labels.clear,
              calendar: labels.calendar,
              previousMonth: labels.previousMonth,
              nextMonth: labels.nextMonth,
            }}
          />
        )
      default: {
        const current = text(value)
        if (suggest)
          return (
            <Combobox
              allowCustomValue
              disabled={off}
              value={current}
              inputValue={current}
              onInputValueChange={onValueChange}
              onValueChange={onValueChange}
              options={suggestions.options?.map((item) => ({
                value: item,
                label: item,
              }))}
              loading={Boolean(loadSuggestions) && !suggestions.options}
              loadingMessage="…"
              emptyMessage={labels.suggestionsEmpty}
              addMessage={(typed) => typed}
              inputProps={{ ...control, onFocus: suggestions.start }}
            />
          )
        const isLink = field.type === "text" && field.format === "url"
        if (!isLink)
          return (
            <Input
              {...control}
              autoComplete="off"
              value={current}
              onChange={onText}
            />
          )
        return (
          <InputGroup>
            <InputGroupInput
              {...control}
              type="url"
              autoComplete="off"
              value={current}
              onChange={onText}
            />
            {/^https?:\/\/\S+$/.test(current) ? (
              <InputGroupAddon>
                <Button asChild variant="ghost" size="icon" className="size-7">
                  <a
                    href={current}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${labels.open}: ${current}`}
                  >
                    <ExternalLink />
                  </a>
                </Button>
              </InputGroupAddon>
            ) : null}
          </InputGroup>
        )
      }
    }
  }

  return (
    <Field
      invalid={Boolean(error)}
      data-field-path={path}
      className={cn("min-w-0", width)}
    >
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {renderControl()}
      {notes}
    </Field>
  )
}
