import * as React from "react"

import { Radio } from "../radio/radio"
import styles from "./option-picker.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type OptionPickerOption = {
  value: string
  label: string
  description?: string
  icon?: React.ReactNode
  disabled?: boolean
}

export type OptionPickerVariant =
  | "segment"
  | "rows"
  | "tiles"
  | "slider"
  | "bars"

export type OptionPickerProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "dir"
> & {
  options: OptionPickerOption[]
  /** Controlled value, used together with onValueChange */
  value?: string
  /** Initial value in uncontrolled mode */
  defaultValue?: string
  /** Called with the picked value. Works inside client components */
  onValueChange?: (value: string) => void
  variant?: OptionPickerVariant
  /** Name of the radio group, so the value is sent with a form */
  name?: string
  disabled?: boolean
  required?: boolean
  /** Text shown by the slider variant before anything is picked */
  emptyLabel?: string
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

/**
 * Radio group on native inputs in five looks. Selection, the moving
 * highlight and keyboard support come from the browser and CSS, so it renders
 * in Server Components and sends its value with a form without JavaScript.
 */
function OptionPicker({
  options,
  value,
  defaultValue,
  onValueChange,
  variant = "segment",
  name,
  disabled = false,
  required,
  emptyLabel = "Not selected",
  className,
  style,
  ...props
}: OptionPickerProps) {
  const id = React.useId()
  const controlled = value !== undefined && onValueChange !== undefined
  const initial = value ?? defaultValue

  const radio = (o: OptionPickerOption, i: number, visible = false) => {
    const Input = visible ? Radio : "input"
    return (
      <Input
        type="radio"
        id={`${id}-${i}`}
        name={name ?? `gooseui-option-picker${id}`}
        // Without a name the group stays out of any surrounding form
        form={name ? undefined : `${id}-none`}
        value={o.value}
        disabled={disabled || o.disabled}
        required={required}
        onChange={onValueChange ? () => onValueChange(o.value) : undefined}
        {...(controlled
          ? { checked: value === o.value }
          : { defaultChecked: initial === o.value })}
        className={visible ? undefined : styles.srOnly}
      />
    )
  }

  let body: React.ReactNode

  if (variant === "segment") {
    body = (
      <div className={styles.segment}>
        <span aria-hidden="true" className={styles.pill} />
        {options.map((o, i) => (
          <label
            key={o.value}
            data-i={i}
            className={cx(styles.option, styles.segmentOption)}
          >
            {radio(o, i)}
            {o.icon}
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    )
  } else if (variant === "rows") {
    body = (
      <div className={styles.rows}>
        {options.map((o, i) => (
          <label
            key={o.value}
            data-i={i}
            className={cx(styles.option, styles.row)}
          >
            {radio(o, i, true)}
            {o.icon && <span className={styles.icon}>{o.icon}</span>}
            <span className={styles.rowLabel}>{o.label}</span>
            {o.description && (
              <span className={styles.description}>{o.description}</span>
            )}
          </label>
        ))}
      </div>
    )
  } else if (variant === "tiles") {
    body = (
      <div className={styles.tiles}>
        {options.map((o, i) => (
          <label
            key={o.value}
            data-i={i}
            className={cx(styles.option, styles.tile)}
          >
            {radio(o, i)}
            <CheckIcon className={styles.check} />
            {o.icon && (
              <span className={cx(styles.icon, styles.tileIcon)}>{o.icon}</span>
            )}
            <span className={styles.tileLabel}>{o.label}</span>
            {o.description && (
              <span className={styles.description}>{o.description}</span>
            )}
          </label>
        ))}
      </div>
    )
  } else if (variant === "slider") {
    const last = Math.max(options.length - 1, 1)
    body = (
      <div style={{ "--op-last": last } as React.CSSProperties}>
        <div aria-hidden="true" className={styles.caption}>
          <span data-c="empty" className={styles.empty}>
            {emptyLabel}
          </span>
          {options.map((o, i) => (
            <span key={o.value} data-c={i}>
              {o.label}
            </span>
          ))}
        </div>
        <div className={styles.track}>
          <div className={styles.rail} />
          <div className={styles.fill} />
          {options.map((o, i) => (
            <label
              key={o.value}
              data-i={i}
              className={cx(styles.option, styles.stop)}
              style={{ insetInlineStart: `${(i / last) * 100}%` }}
            >
              {radio(o, i)}
              <span aria-hidden="true" className={styles.dot} />
            </label>
          ))}
        </div>
        <div aria-hidden="true" className={styles.ticks}>
          {options.map((o, i) => (
            <label
              key={o.value}
              htmlFor={`${id}-${i}`}
              data-t={i}
              className={styles.tick}
            >
              {o.label}
            </label>
          ))}
        </div>
      </div>
    )
  } else {
    body = (
      <div className={styles.bars}>
        {options.map((o, i) => (
          <label
            key={o.value}
            data-i={i}
            className={cx(styles.option, styles.col)}
          >
            {radio(o, i)}
            <span className={styles.barBox}>
              <span
                className={styles.bar}
                style={{ blockSize: `${((i + 1) / options.length) * 100}%` }}
              />
            </span>
            <span className={styles.colLabel}>{o.label}</span>
            {o.description && (
              <span className={styles.colDescription}>{o.description}</span>
            )}
          </label>
        ))}
      </div>
    )
  }

  return (
    <div
      role="radiogroup"
      aria-disabled={disabled || undefined}
      aria-required={required || undefined}
      data-slot="option-picker"
      data-variant={variant}
      className={cx(styles.root, className)}
      style={
        {
          "--op-n": Math.max(options.length, 1),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {body}
    </div>
  )
}

export { OptionPicker }
