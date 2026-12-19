"use client"

import * as React from "react"
import { type ToggleSize, toggleVariants } from "../toggle/toggle"
import styles from "./toggle-group.module.css"

type GroupVariant = "default" | "outline" | "ghost"
type Variants = { variant?: GroupVariant; size?: ToggleSize | null }
const Context = React.createContext<{
  name: string
  multiple: boolean
  value: string[]
  setValue: (value: string, checked: boolean) => void
  variant?: Variants["variant"]
  size?: Variants["size"]
  spacing: number
} | null>(null)

type ToggleGroupProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange"
> &
  Variants & { spacing?: number } & (
    | {
        type: "single"
        value?: string
        defaultValue?: string
        onValueChange?: (value: string) => void
      }
    | {
        type: "multiple"
        value?: string[]
        defaultValue?: string[]
        onValueChange?: (value: string[]) => void
      }
  )

/* classes: default outline ghost */
function ToggleGroup({
  type,
  value,
  defaultValue,
  onValueChange,
  variant,
  size,
  spacing = 0,
  children,
  className,
  style,
  ...props
}: ToggleGroupProps) {
  const name = React.useId()
  const multiple = type === "multiple"
  const toArray = (v?: string | string[]) =>
    v === undefined ? undefined : Array.isArray(v) ? v : v ? [v] : []
  const [internal, setInternal] = React.useState<string[]>(
    toArray(defaultValue) ?? [],
  )
  const current = toArray(value) ?? internal
  const setValue = (item: string, checked: boolean) => {
    const next = multiple
      ? checked
        ? [...current, item]
        : current.filter((v) => v !== item)
      : [item]
    if (value === undefined) setInternal(next)
    if (multiple) (onValueChange as ((v: string[]) => void) | undefined)?.(next)
    else (onValueChange as ((v: string) => void) | undefined)?.(item)
  }
  const look = variant ?? "default"
  return (
    <Context.Provider
      value={{
        name,
        multiple,
        value: current,
        setValue,
        variant,
        size,
        spacing,
      }}
    >
      <div
        role={multiple ? "group" : "radiogroup"}
        data-slot="toggle-group"
        data-variant={look}
        data-spacing={spacing}
        className={[styles.group, styles[look], className]
          .filter(Boolean)
          .join(" ")}
        style={{ gap: `${spacing * 0.25}rem`, ...style }}
        {...props}
      >
        {children}
      </div>
    </Context.Provider>
  )
}

function ToggleGroupItem({
  value,
  variant,
  size,
  className,
  children,
  disabled,
  ...props
}: Omit<React.ComponentProps<"input">, "size" | "type" | "value"> &
  Variants & { value: string }) {
  const context = React.useContext(Context)
  if (!context) throw new Error("ToggleGroupItem requires ToggleGroup")
  const itemSize = size ?? context.size
  return (
    <label
      data-slot="toggle-group-item"
      data-variant={variant ?? context.variant ?? "default"}
      data-size={itemSize ?? "default"}
      className={toggleVariants({
        size: itemSize,
        className: [styles.item, className].filter(Boolean).join(" "),
      })}
    >
      <input
        {...props}
        className={styles.input}
        type={context.multiple ? "checkbox" : "radio"}
        name={context.name}
        value={value}
        checked={context.value.includes(value)}
        onChange={(event) => context.setValue(value, event.target.checked)}
        disabled={disabled}
      />
      {children}
    </label>
  )
}

export { ToggleGroup, ToggleGroupItem }
