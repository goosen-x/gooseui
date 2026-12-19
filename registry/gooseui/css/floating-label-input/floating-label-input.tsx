import * as React from "react"
import styles from "./floating-label-input.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type FloatingLabelVariant = "outline" | "inset"

type FieldOwnProps = {
  label: React.ReactNode
  /** Helper text under the field */
  hint?: React.ReactNode
  /** Error text. Any truthy value marks the field invalid */
  error?: React.ReactNode
  /** Content before the value (icon, currency sign) */
  prefix?: React.ReactNode
  /** Content after the value (unit, button) */
  suffix?: React.ReactNode
  /** `outline`: the label sits on the border. `inset`: it moves to the top inside the frame */
  variant?: FloatingLabelVariant
  /** Classes for the outer wrapper */
  className?: string
  /** Classes for the bordered frame */
  frameClassName?: string
}

export type FloatingLabelInputProps = FieldOwnProps &
  Omit<React.ComponentProps<"input">, "prefix" | "className">

export type FloatingLabelTextareaProps = FieldOwnProps &
  Omit<React.ComponentProps<"textarea">, "prefix" | "className">

function useFieldIds(
  id: string | undefined,
  hint: React.ReactNode,
  error: React.ReactNode,
  describedBy: string | undefined,
) {
  const autoId = React.useId()
  const fieldId = id ?? autoId
  const hintId = hint ? `${fieldId}-hint` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const ariaDescribedBy =
    [describedBy, hintId, errorId].filter(Boolean).join(" ") || undefined
  return { fieldId, hintId, errorId, ariaDescribedBy }
}

type FieldShellProps = {
  variant: FloatingLabelVariant
  invalid: boolean
  multiline: boolean
  fieldId: string
  label: React.ReactNode
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  hint?: React.ReactNode
  error?: React.ReactNode
  hintId?: string
  errorId?: string
  className?: string
  frameClassName?: string
  children: React.ReactNode
}

function FieldShell({
  variant,
  invalid,
  multiline,
  fieldId,
  label,
  prefix,
  suffix,
  hint,
  error,
  hintId,
  errorId,
  className,
  frameClassName,
  children,
}: FieldShellProps) {
  return (
    <div
      data-slot="floating-label-input"
      className={cx(styles.root, className)}
    >
      <div
        data-invalid={invalid || undefined}
        data-variant={variant}
        data-multiline={multiline || undefined}
        data-suffix={suffix ? "" : undefined}
        className={cx(styles.frame, frameClassName)}
      >
        {prefix && <span className={styles.affix}>{prefix}</span>}
        <div className={styles.body}>
          {children}
          <label htmlFor={fieldId} className={styles.label}>
            {label}
          </label>
        </div>
        {suffix && <span className={styles.affix}>{suffix}</span>}
      </div>
      {hint && !error && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}

export function FloatingLabelInput({
  label,
  hint,
  error,
  prefix,
  suffix,
  variant = "outline",
  className,
  frameClassName,
  id,
  placeholder = " ",
  "aria-describedby": describedBy,
  ...props
}: FloatingLabelInputProps) {
  const { fieldId, hintId, errorId, ariaDescribedBy } = useFieldIds(
    id,
    hint && !error ? hint : null,
    error,
    describedBy,
  )
  const invalid = Boolean(error) || props["aria-invalid"] === true
  return (
    <FieldShell
      variant={variant}
      invalid={invalid}
      multiline={false}
      fieldId={fieldId}
      label={label}
      prefix={prefix}
      suffix={suffix}
      hint={hint}
      error={error}
      hintId={hintId}
      errorId={errorId}
      className={className}
      frameClassName={frameClassName}
    >
      <input
        {...props}
        id={fieldId}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={ariaDescribedBy}
        className={styles.control}
      />
    </FieldShell>
  )
}

export function FloatingLabelTextarea({
  label,
  hint,
  error,
  prefix,
  suffix,
  variant = "outline",
  className,
  frameClassName,
  id,
  placeholder = " ",
  rows = 4,
  "aria-describedby": describedBy,
  ...props
}: FloatingLabelTextareaProps) {
  const { fieldId, hintId, errorId, ariaDescribedBy } = useFieldIds(
    id,
    hint && !error ? hint : null,
    error,
    describedBy,
  )
  const invalid = Boolean(error) || props["aria-invalid"] === true
  return (
    <FieldShell
      variant={variant}
      invalid={invalid}
      multiline
      fieldId={fieldId}
      label={label}
      prefix={prefix}
      suffix={suffix}
      hint={hint}
      error={error}
      hintId={hintId}
      errorId={errorId}
      className={className}
      frameClassName={frameClassName}
    >
      <textarea
        {...props}
        id={fieldId}
        rows={rows}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={ariaDescribedBy}
        className={styles.control}
      />
    </FieldShell>
  )
}
