"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import {
  CONTACT_PHONE,
  CONTACT_TRAP,
  type ContactConsent,
  type ContactField,
  type ContactPopoverLabels,
  contactFields,
  contactLabels,
  useContactForm,
} from "@/registry/gooseui/lib/use-contact-form"
import { Button } from "@/registry/gooseui/ui/button"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import { Field, FieldLabel } from "@/registry/gooseui/ui/field"
import { Input } from "@/registry/gooseui/ui/input"
import { Spinner } from "@/registry/gooseui/ui/spinner"
import { Textarea } from "@/registry/gooseui/ui/textarea"

export type ContactPopoverFormProps = {
  /** id of the popover, the close buttons point at it */
  id: string
  title?: ReactNode
  description?: ReactNode
  fields?: ContactField[]
  /** Checkboxes under the fields, never checked in advance */
  consents?: ContactConsent[]
  /** Receives the form by POST */
  endpoint?: string
  /** Sends the form instead of `endpoint`. A rejected promise shows the error */
  onSubmit?: (data: FormData) => Promise<void> | void
  labels?: Partial<ContactPopoverLabels>
}

/** Unfolds under a control, so the rest of the form moves smoothly. */
function Note({
  shown,
  className,
  children,
}: {
  shown: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      data-shown={shown || undefined}
      className={cn(
        "invisible grid grid-rows-[0fr] text-sm opacity-0 transition-[grid-template-rows,opacity,visibility] duration-200 ease-out",
        "data-shown:visible data-shown:grid-rows-[1fr] data-shown:opacity-100 motion-reduce:transition-none",
        className,
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

export function ContactPopoverForm({
  id,
  title = "Leave a request",
  description = "We will call you back and answer your questions.",
  fields = contactFields,
  consents = [],
  endpoint,
  onSubmit,
  labels,
}: ContactPopoverFormProps) {
  const t = { ...contactLabels, ...labels }
  const { form, done, status, failures, errors, handlers } = useContactForm({
    endpoint,
    onSubmit,
    labels: t,
  })
  const sending = status === "sending"
  const sent = status === "sent"
  const failed = failures > 0

  const control = (name: string) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": errors[name]?.shown || undefined,
    "aria-describedby": errors[name]?.shown ? `${id}-${name}-error` : undefined,
  })
  const error = (name: string, className?: string) => (
    <Note
      shown={!!errors[name]?.shown}
      className={cn("text-destructive", className)}
    >
      <p id={`${id}-${name}-error`} className="pt-1.5">
        {errors[name]?.text}
      </p>
    </Note>
  )

  return (
    <>
      {/* The form and the thank-you message share one grid cell: the panel keeps its size. */}
      <div className="grid">
        <form
          ref={form}
          action={endpoint}
          method="post"
          encType="multipart/form-data"
          inert={sent}
          data-slot="contact-popover-form"
          className="col-start-1 row-start-1 min-w-0 transition-opacity duration-200 inert:opacity-0 motion-reduce:transition-none"
          {...handlers}
        >
          <div className="grid gap-1.5 pe-8">
            <h2
              id={`${id}-title`}
              className="text-base leading-6 font-semibold"
            >
              {title}
            </h2>
            {description && (
              <p
                id={`${id}-description`}
                className="text-sm text-pretty text-muted-foreground"
              >
                {description}
              </p>
            )}
          </div>

          <div className="mt-5 grid gap-4">
            {fields.map((field) => {
              const { name, label, type = "text", ...rest } = field
              const props = {
                ...rest,
                ...control(name),
                autoComplete:
                  field.autoComplete ??
                  (type === "email" || type === "tel"
                    ? type
                    : name === "name"
                      ? "name"
                      : undefined),
              }
              return (
                <div key={name}>
                  <Field>
                    <FieldLabel htmlFor={props.id}>{label}</FieldLabel>
                    {type === "textarea" ? (
                      <Textarea
                        rows={3}
                        className="field-sizing-fixed resize-none sm:pointer-fine:text-sm"
                        {...props}
                      />
                    ) : (
                      <Input
                        type={type}
                        pattern={type === "tel" ? CONTACT_PHONE : undefined}
                        className="max-sm:h-11 sm:pointer-fine:text-sm"
                        {...props}
                      />
                    )}
                  </Field>
                  {error(name)}
                </div>
              )
            })}

            {consents.map(({ name, label, required }) => (
              <div key={name}>
                <div className="flex items-start gap-2.5">
                  <Checkbox
                    size="sm"
                    required={required}
                    aria-labelledby={`${id}-${name}-label`}
                    className="mt-0.5 [--checkbox-unchecked:color-mix(in_oklab,var(--muted-foreground)_55%,transparent)] has-[[aria-invalid=true]]:[--checkbox-unchecked:var(--destructive)]"
                    {...control(name)}
                  />
                  <label
                    id={`${id}-${name}-label`}
                    htmlFor={`${id}-${name}`}
                    className="cursor-pointer text-sm leading-5 text-pretty text-muted-foreground [&_a]:rounded-xs [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:outline-none [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-ring"
                  >
                    {label}
                    {required && (
                      <span aria-hidden="true" className="text-destructive">
                        {"\u00a0*"}
                      </span>
                    )}
                  </label>
                </div>
                {error(name, "ps-6.5")}
              </div>
            ))}
          </div>

          <Note
            shown={failed || status === "checked"}
            className={cn(
              failed ? "text-destructive" : "text-muted-foreground",
              sending && "data-shown:opacity-50",
            )}
          >
            <p
              // A new element makes screen readers announce the next failure.
              key={failures}
              role={failed ? "alert" : "status"}
              className="pt-4 text-pretty"
            >
              {failed ? t.failed : !endpoint && !onSubmit && t.checked}
            </p>
          </Note>
          <Button
            type="submit"
            aria-disabled={sending || undefined}
            className="mt-5 h-auto min-h-9 w-full whitespace-normal aria-disabled:pointer-events-none aria-disabled:opacity-70 max-sm:min-h-11"
          >
            {sending && <Spinner aria-hidden="true" />}
            {sending ? t.sending : failed ? t.retry : t.submit}
          </Button>

          {/* Bots fill it in, people and autofill cannot reach it. */}
          <div inert aria-hidden="true" className="sr-only">
            <input name={CONTACT_TRAP} tabIndex={-1} autoComplete="off" />
          </div>
        </form>

        <div
          inert={!sent}
          data-slot="contact-popover-sent"
          className="group col-start-1 row-start-1 grid place-content-center justify-items-center text-center transition-opacity duration-200 inert:opacity-0 motion-reduce:transition-none"
        >
          <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6"
            >
              <path
                pathLength={1}
                d="m5 12.5 4.5 4.5L19 7.5"
                className="[stroke-dasharray:1.1] [stroke-dashoffset:0] transition-[stroke-dashoffset] delay-150 duration-300 ease-out group-inert:[stroke-dashoffset:1.1] motion-reduce:transition-none"
              />
            </svg>
          </span>
          <p className="mt-4 font-semibold">{t.sentTitle}</p>
          <p
            id={`${id}-sent`}
            className="mt-1 max-w-[30ch] text-sm text-pretty text-muted-foreground"
          >
            {t.sent}
          </p>
          <Button
            ref={done}
            type="button"
            variant="outline"
            popoverTarget={id}
            popoverTargetAction="hide"
            aria-describedby={`${id}-sent`}
            className="mt-5 max-sm:h-11 max-sm:px-6"
          >
            {t.close}
          </Button>
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        popoverTarget={id}
        popoverTargetAction="hide"
        aria-label={t.close}
        className="absolute end-3 top-4 size-8 text-muted-foreground max-sm:end-2 max-sm:top-3 max-sm:size-10"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </Button>
    </>
  )
}
