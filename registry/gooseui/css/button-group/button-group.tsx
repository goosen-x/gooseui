import type * as React from "react"
import styles from "./button-group.module.css"

/**
 * Joins buttons into one segmented control. Server component, no JavaScript.
 *
 * Children are regular Button (or any element) siblings. The shared corners,
 * the overlap of neighbouring borders and the focus stacking are plain CSS on
 * the direct children, so nothing is cloned or measured.
 */

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

export type ButtonGroupProps = React.ComponentProps<"div"> & {
  /** Direction of the group. Default: horizontal */
  orientation?: "horizontal" | "vertical"
}

function ButtonGroup({
  className,
  orientation = "horizontal",
  ...props
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cx(styles.group, className)}
      {...props}
    />
  )
}

/** Non-interactive label inside the group, e.g. a unit or a counter. */
function ButtonGroupText({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="button-group-text"
      className={cx(styles.text, className)}
      {...props}
    />
  )
}

/** Thin divider between buttons that have no border of their own. */
function ButtonGroupSeparator({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="button-group-separator"
      className={cx(styles.separator, className)}
      {...props}
    />
  )
}

export { ButtonGroup, ButtonGroupText, ButtonGroupSeparator }
