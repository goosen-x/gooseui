"use client"

import * as React from "react"
import styles from "./form.module.css"

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

type FormProps = React.ComponentProps<"form"> & {
  /** Return true for a valid control, or undefined to use its HTML constraints. */
  validate?: (control: Control) => boolean | undefined
}

function controls(form: HTMLFormElement) {
  return Array.from(form.elements).filter(
    (el): el is Control =>
      el instanceof HTMLInputElement ||
      el instanceof HTMLSelectElement ||
      el instanceof HTMLTextAreaElement,
  )
}

// Only clear errors owned by Form. Field can also show a server error.
function clearErrors(form: HTMLFormElement) {
  for (const el of form.querySelectorAll("[data-form-error]")) {
    el.removeAttribute("data-form-error")
    el.removeAttribute(
      el.matches('[data-slot="field"]') ? "data-invalid" : "aria-invalid",
    )
  }
}

function validateFields(
  form: HTMLFormElement,
  validate: FormProps["validate"],
) {
  clearErrors(form)
  let first: Control | undefined
  for (const control of controls(form)) {
    if (!control.willValidate) continue
    const valid = validate?.(control) ?? control.validity.valid
    if (valid) continue
    first ??= control
    const field = control.closest('[data-slot="field"]')
    if (field && !field.hasAttribute("data-invalid")) {
      field.setAttribute("data-form-error", "")
      field.setAttribute("data-invalid", "true")
    }
    if (!control.hasAttribute("aria-invalid")) {
      control.setAttribute("data-form-error", "")
      control.setAttribute("aria-invalid", "true")
    }
  }
  return first
}

/** Show FieldError inline. Pass noValidate to handle all checks in onSubmit. */
function Form({
  className,
  noValidate,
  validate,
  onSubmit,
  onChange,
  onReset,
  ...props
}: FormProps) {
  const attempted = React.useRef<HTMLFormElement | null>(null)

  // Controlled inputs may update their formatted value or rules after onChange.
  React.useLayoutEffect(() => {
    if (attempted.current) validateFields(attempted.current, validate)
  }, [validate])

  return (
    <form
      data-slot="form"
      className={[styles.form, className].filter(Boolean).join(" ")}
      {...props}
      noValidate
      onSubmit={(event) => {
        const form = event.currentTarget
        const { submitter } = event.nativeEvent as SubmitEvent
        if (!noValidate && !submitter?.hasAttribute("formnovalidate")) {
          const first = validateFields(form, validate)
          if (first) {
            event.preventDefault()
            attempted.current = form
            first.focus()
            return
          }
        }
        onSubmit?.(event)
      }}
      onChange={(event) => {
        const form = event.currentTarget
        if (attempted.current) validateFields(form, validate)
        onChange?.(event)
      }}
      onReset={(event) => {
        onReset?.(event)
        if (!event.defaultPrevented) {
          attempted.current = null
          clearErrors(event.currentTarget)
        }
      }}
    />
  )
}

function FormActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="form-actions"
      className={[styles.actions, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

export { Form, FormActions }
