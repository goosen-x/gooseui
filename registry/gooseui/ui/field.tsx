import type * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/registry/gooseui/ui/label"

/**
 * Label, control, hint and error as one block. Server component, no JavaScript.
 *
 * The error appears through CSS: the browser sets :user-invalid on the control
 * after the user touched it and left an invalid value. A server-side error is
 * shown with `invalid` on Field. Link the parts with ids and aria-describedby:
 *
 *   <Field>
 *     <FieldLabel htmlFor="email">Email</FieldLabel>
 *     <Input id="email" type="email" required aria-describedby="email-hint" />
 *     <FieldDescription id="email-hint">…</FieldDescription>
 *     <FieldError>Enter a valid email</FieldError>
 *   </Field>
 */

export type FieldProps = React.ComponentProps<"div"> & {
  /** Layout: label above the control, or control and label in a row (checkbox, switch) */
  orientation?: "vertical" | "horizontal"
  /** Force the invalid state, for example for an error returned by the server */
  invalid?: boolean
}

function Field({
  className,
  orientation = "vertical",
  invalid,
  ...props
}: FieldProps) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      data-invalid={invalid ? "true" : undefined}
      className={cn(
        "group/field flex w-full gap-2",
        "data-[orientation=vertical]:flex-col data-[orientation=horizontal]:items-start data-[orientation=horizontal]:gap-3",
        "[&_:is(input,textarea,select):user-invalid]:border-destructive [&_:is(input,textarea,select):user-invalid]:ring-destructive/30",
        className,
      )}
      {...props}
    />
  )
}

function FieldLabel({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group-has-[:user-invalid]/field:text-destructive group-data-[invalid=true]/field:text-destructive",
        "group-has-[:required]/field:after:-ml-1 group-has-[:required]/field:after:text-destructive group-has-[:required]/field:after:content-['*']",
        "group-data-[orientation=horizontal]/field:order-1 group-data-[orientation=horizontal]/field:leading-normal",
        className,
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

/**
 * Hidden until the control is :user-invalid or Field has `invalid`.
 * role="alert" makes screen readers read it when it appears.
 */
function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-error"
      role="alert"
      className={cn(
        "hidden text-sm font-medium text-destructive",
        "group-has-[:user-invalid]/field:block group-data-[invalid=true]/field:block",
        className,
      )}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn("flex w-full flex-col gap-6", className)}
      {...props}
    />
  )
}

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn("flex min-w-0 flex-col gap-4", className)}
      {...props}
    />
  )
}

function FieldLegend({ className, ...props }: React.ComponentProps<"legend">) {
  return (
    <legend
      data-slot="field-legend"
      className={cn("mb-1 text-base font-medium", className)}
      {...props}
    />
  )
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldSet,
  FieldLegend,
}
