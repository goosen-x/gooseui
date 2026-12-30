"use client"

import type { ReactNode } from "react"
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
import { Button } from "../button/button"
import { Checkbox } from "../checkbox/checkbox"
import { Field, FieldLabel } from "../field/field"
import { Input } from "../input/input"
import { Spinner } from "../spinner/spinner"
import styles from "./contact-popover.module.css"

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
  tone,
  pending,
  children,
}: {
  shown: boolean
  tone: "error" | "info"
  pending?: boolean
  children: ReactNode
}) {
  return (
    <div
      data-shown={shown || undefined}
      data-tone={tone}
      data-pending={pending || undefined}
      className={styles.note}
    >
      <div className={styles.fold}>{children}</div>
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
  const error = (name: string) => (
    <Note shown={!!errors[name]?.shown} tone="error">
      <p id={`${id}-${name}-error`} className={styles.error}>
        {errors[name]?.text}
      </p>
    </Note>
  )

  return (
    <>
      {/* The form and the thank-you message share one grid cell: the panel keeps its size. */}
      <div className={styles.body}>
        <form
          ref={form}
          action={endpoint}
          method="post"
          encType="multipart/form-data"
          inert={sent}
          data-slot="contact-popover-form"
          className={styles.form}
          {...handlers}
        >
          <div className={styles.header}>
            <h2 id={`${id}-title`} className={styles.title}>
              {title}
            </h2>
            {description && (
              <p id={`${id}-description`} className={styles.text}>
                {description}
              </p>
            )}
          </div>

          <div className={styles.fields}>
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
                      <textarea
                        rows={3}
                        className={styles.textarea}
                        {...props}
                      />
                    ) : (
                      <Input
                        type={type}
                        pattern={type === "tel" ? CONTACT_PHONE : undefined}
                        className={styles.control}
                        {...props}
                      />
                    )}
                  </Field>
                  {error(name)}
                </div>
              )
            })}

            {consents.map(({ name, label, required }) => (
              <div key={name} className={styles.consent}>
                <div className={styles.row}>
                  <Checkbox
                    size="sm"
                    required={required}
                    aria-labelledby={`${id}-${name}-label`}
                    className={styles.checkbox}
                    {...control(name)}
                  />
                  <label
                    id={`${id}-${name}-label`}
                    htmlFor={`${id}-${name}`}
                    className={styles.label}
                  >
                    {label}
                    {required && (
                      <span aria-hidden="true" className={styles.star}>
                        {"\u00a0*"}
                      </span>
                    )}
                  </label>
                </div>
                {error(name)}
              </div>
            ))}
          </div>

          <Note
            shown={failed || status === "checked"}
            tone={failed ? "error" : "info"}
            pending={sending}
          >
            <p
              // A new element makes screen readers announce the next failure.
              key={failures}
              role={failed ? "alert" : "status"}
              className={styles.message}
            >
              {failed ? t.failed : !endpoint && !onSubmit && t.checked}
            </p>
          </Note>
          <Button
            type="submit"
            aria-disabled={sending || undefined}
            className={styles.submit}
          >
            {sending && <Spinner aria-hidden="true" />}
            {sending ? t.sending : failed ? t.retry : t.submit}
          </Button>

          {/* Bots fill it in, people and autofill cannot reach it. */}
          <div inert aria-hidden="true" className={styles.trap}>
            <input name={CONTACT_TRAP} tabIndex={-1} autoComplete="off" />
          </div>
        </form>

        <div
          inert={!sent}
          data-slot="contact-popover-sent"
          className={styles.sent}
        >
          <span className={styles.badge}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                pathLength={1}
                d="m5 12.5 4.5 4.5L19 7.5"
                className={styles.tick}
              />
            </svg>
          </span>
          <p className={styles.sentTitle}>{t.sentTitle}</p>
          <p id={`${id}-sent`} className={styles.text}>
            {t.sent}
          </p>
          <Button
            ref={done}
            type="button"
            variant="outline"
            popoverTarget={id}
            popoverTargetAction="hide"
            aria-describedby={`${id}-sent`}
            className={styles.done}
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
        className={styles.close}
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
