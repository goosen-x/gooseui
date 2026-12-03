import type * as React from "react"
import { cn } from "@/lib/utils"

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
      className={cn("flex w-full flex-col gap-6", className)}
      {...props}
    />
  )
}

function FormActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="form-actions"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  )
}

export { Form, FormActions }
