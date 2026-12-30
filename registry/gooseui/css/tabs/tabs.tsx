"use client"
import * as React from "react"
import styles from "./tabs.module.css"

const cx = (...names: (string | false | undefined)[]) =>
  names.filter(Boolean).join(" ")

type Orientation = "horizontal" | "vertical"
type Variant = "default" | "navigation" | "underline"

const Context = React.createContext<{
  name: string
  value: string
  setValue: (value: string) => void
  orientation: Orientation
} | null>(null)
function useTabs() {
  const value = React.useContext(Context)
  if (!value) throw new Error("Tabs components require Tabs")
  return value
}

/**
 * The active tab is marked with a CSS anchor and a single indicator element
 * glides to it: left, top, width and height are transitioned, so the pill (or
 * the underline) follows the tab and takes its width. No JavaScript measures
 * anything. Where anchor positioning is missing the indicator stays hidden and
 * the active tab paints its own background, the switch is instant there.
 */
function Tabs({
  value,
  defaultValue = "",
  onValueChange,
  orientation = "horizontal",
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  orientation?: Orientation
}) {
  const name = React.useId()
  const [internal, setInternal] = React.useState(defaultValue)
  const setValue = (next: string) => {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }
  return (
    <Context.Provider
      value={{ name, value: value ?? internal, setValue, orientation }}
    >
      <div
        data-slot="tabs"
        data-orientation={orientation}
        className={cx(styles.tabs, className)}
        {...props}
      >
        {children}
      </div>
    </Context.Provider>
  )
}
function TabsList({
  variant = "default",
  indicatorClassName,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  variant?: Variant
  indicatorClassName?: string
}) {
  const { orientation } = useTabs()
  return (
    <div
      role="radiogroup"
      aria-orientation={orientation}
      data-slot="tabs-list"
      data-variant={variant}
      data-orientation={orientation}
      className={cx(styles.list, className)}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="tabs-indicator"
        className={cx(styles.indicator, indicatorClassName)}
      />
      {children}
    </div>
  )
}
function TabsTrigger({
  value,
  className,
  children,
  disabled,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "size" | "type"> & {
  value: string
}) {
  const context = useTabs()
  const active = context.value === value
  return (
    <label
      data-state={active ? "active" : "inactive"}
      data-slot="tabs-trigger"
      className={cx(styles.trigger, className)}
    >
      <input
        {...props}
        type="radio"
        className={styles.input}
        name={context.name}
        value={value}
        checked={active}
        onChange={() => context.setValue(value)}
        disabled={disabled}
      />
      {children}
    </label>
  )
}
function TabsContent({
  value,
  className,
  ...props
}: React.ComponentProps<"div"> & { value: string }) {
  const context = useTabs()
  if (context.value !== value) return null
  return (
    <div
      data-slot="tabs-content"
      className={cx(styles.content, className)}
      {...props}
    />
  )
}
export { Tabs, TabsList, TabsTrigger, TabsContent }
