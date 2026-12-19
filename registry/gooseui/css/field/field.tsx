import type * as React from "react"
import { Label } from "../label/label"
import styles from "./field.module.css"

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

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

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
      className={cx(styles.field, className)}
      {...props}
    />
  )
}

function FieldLabel({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <Label
      data-slot="field-label"
      className={cx(styles.label, className)}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cx(styles.description, className)}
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
      className={cx(styles.error, className)}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cx(styles.group, className)}
      {...props}
    />
  )
}

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cx(styles.set, className)}
      {...props}
    />
  )
}

function FieldLegend({ className, ...props }: React.ComponentProps<"legend">) {
  return (
    <legend
      data-slot="field-legend"
      className={cx(styles.legend, className)}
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
