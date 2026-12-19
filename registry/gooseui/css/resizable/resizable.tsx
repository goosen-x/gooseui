import { GripVertical } from "lucide-react"
import * as React from "react"
import styles from "./resizable.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { ResizableController } from "./resizable.client"

/**
 * Split panes with draggable separators. Server component plus a tiny client
 * island (resizable.client.tsx) that handles pointer events and the keyboard.
 *
 * Panels are flex children: a panel's size is its `flex-grow` (`defaultSize` is
 * only a ratio, usually written as percent). The layout and the initial sizes
 * are plain CSS, so the panes are correct before hydration; only dragging needs
 * the script. Separators follow the ARIA window splitter pattern:
 * `role="separator"`, `aria-valuenow` (size of the panel before it, percent),
 * focusable, arrow keys resize, Home and End jump to the limits.
 *
 * Give the group a size along its direction (`h-64`, `h-full`, a fixed width).
 */

export type ResizablePanelGroupProps = React.ComponentProps<"div"> & {
  /** `horizontal` puts panels side by side, `vertical` stacks them */
  direction?: "horizontal" | "vertical"
}

function ResizablePanelGroup({
  direction = "horizontal",
  className,
  id,
  ...props
}: ResizablePanelGroupProps) {
  const generated = `resizable-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const groupId = id ?? generated
  return (
    <>
      <div
        data-slot="resizable-group"
        data-direction={direction}
        {...props}
        id={groupId}
        className={cx(styles.group, className)}
      />
      <ResizableController id={groupId} />
    </>
  )
}

export type ResizablePanelProps = React.ComponentProps<"div"> & {
  /** Initial size as a ratio, usually percent (30 and 70). Set it on all panels or on none */
  defaultSize?: number
  /** Smallest size, percent of the group */
  minSize?: number
  /** Largest size, percent of the group */
  maxSize?: number
}

function ResizablePanel({
  defaultSize,
  minSize,
  maxSize,
  className,
  style,
  ...props
}: ResizablePanelProps) {
  return (
    <div
      data-slot="resizable-panel"
      data-min-size={minSize}
      data-max-size={maxSize}
      className={cx(styles.panel, className)}
      style={{ flex: `${defaultSize ?? 1} 1 0%`, ...style }}
      {...props}
    />
  )
}

export type ResizableHandleProps = React.ComponentProps<"div"> & {
  /** Show a grip in the middle of the separator */
  withHandle?: boolean
}

/** Goes between two ResizablePanel elements, as a direct child of the group */
function ResizableHandle({
  withHandle = false,
  className,
  "aria-label": ariaLabel = "Resize",
  ...props
}: ResizableHandleProps) {
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={ariaLabel}
      data-slot="resizable-handle"
      className={cx(styles.handle, className)}
      {...props}
    >
      {withHandle && (
        <div data-slot="resizable-grip" className={styles.grip}>
          <GripVertical className={styles.gripIcon} aria-hidden="true" />
        </div>
      )}
    </div>
  )
}

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }
