import type * as React from "react"
import styles from "./form.module.css"

/**
 * Form on native validation: required, minLength, pattern, type="email".
 * Server component, no JavaScript, no form library. The browser blocks the
 * submit and points at the first invalid control; Field shows the error text
 * through :user-invalid. Compose it with Field:
 *
 *   <Form action={…}>
 *     <Field>…</Field>
 *     <FormActions><Button type="submit">Send</Button></FormActions>
 *   </Form>
 *
 * Pass `onSubmit` from a client component when the submit is handled in the
 * browser; native validation runs before it fires.
 */
function Form({ className, ...props }: React.ComponentProps<"form">) {
  return (
    <form
      data-slot="form"
      className={[styles.form, className].filter(Boolean).join(" ")}
      {...props}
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
