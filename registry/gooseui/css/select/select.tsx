import type * as React from "react"
import styles from "./select.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { SelectOptionContent, SelectTrigger } from "./select.client"

// A native <select>, rendered on the server. Browsers with customizable select
// (appearance: base-select) get a fully styled picker; everything for it sits
// behind @supports, so other browsers keep the native picker styled like Input.
/* classes: sm md lg */
const sizes = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
} as const

export type SelectProps = Omit<
  React.ComponentProps<"select">,
  "value" | "defaultValue" | "size" | "multiple"
> & {
  /** Selected option value (controlled, needs onChange or onValueChange) */
  value?: string
  /** Initial value when uncontrolled */
  defaultValue?: string
  /** Called with the new value. Works only when Select is rendered from a client component */
  onValueChange?: (value: string) => void
  /** Text shown while nothing is selected. Adds an empty, hidden option */
  placeholder?: string
  size?: keyof typeof sizes
  /** Class for the wrapper element (width, margins) */
  wrapperClassName?: string
}

function Select({
  value,
  defaultValue,
  onValueChange,
  onChange,
  placeholder,
  size = "md",
  className,
  wrapperClassName,
  children,
  ...props
}: SelectProps) {
  const initial = defaultValue ?? (placeholder !== undefined ? "" : undefined)
  return (
    <span
      data-slot="select-wrapper"
      className={cx(styles.wrapper, wrapperClassName)}
    >
      <select
        {...props}
        data-slot="select"
        data-size={size}
        {...(value !== undefined ? { value } : { defaultValue: initial })}
        onChange={
          onChange || onValueChange
            ? (event) => {
                onChange?.(event)
                onValueChange?.(event.target.value)
              }
            : undefined
        }
        className={cx(styles.select, sizes[size], className)}
      >
        <SelectTrigger />
        {placeholder !== undefined && (
          <option
            value=""
            disabled
            hidden
            data-slot="select-placeholder"
            className={styles.placeholder}
          >
            {placeholder}
          </option>
        )}
        {children}
      </select>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        data-slot="select-chevron"
        className={styles.chevron}
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  )
}

export type SelectOptionProps = Omit<
  React.ComponentProps<"option">,
  "value" | "label"
> & {
  value: string
  /** Leading icon. Shown only in browsers with customizable select */
  icon?: React.ReactNode
  /** Secondary line under the label. Shown only in the open picker of customizable select */
  description?: React.ReactNode
}

function SelectOption({
  value,
  icon,
  description,
  children,
  ...props
}: SelectOptionProps) {
  return (
    <option {...props} value={value} data-slot="select-option">
      {icon || description ? (
        <SelectOptionContent icon={icon} description={description}>
          {children}
        </SelectOptionContent>
      ) : (
        children
      )}
    </option>
  )
}

export type SelectGroupProps = Omit<
  React.ComponentProps<"optgroup">,
  "label"
> & {
  /** Group heading */
  label: string
}

function SelectGroup(props: SelectGroupProps) {
  return <optgroup data-slot="select-group" {...props} />
}

export { Select, SelectGroup, SelectOption }
