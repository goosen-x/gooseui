import { GripVertical } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import { ResizableController } from "@/registry/gooseui/ui/resizable.client"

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
      <style href="gooseui-resizable" precedence="default">
        {`@layer components {
[data-slot=resizable-group][data-resizing] { user-select: none; cursor: col-resize; }
[data-slot=resizable-group][data-resizing][data-direction=vertical] { cursor: row-resize; }
[data-slot=resizable-group][data-resizing] > [data-slot=resizable-panel] { pointer-events: none; }
/* Direct-child selectors: a nested group must not inherit the outer direction */
[data-slot=resizable-group] > [data-slot=resizable-handle] { width: 1px; cursor: col-resize; }
[data-slot=resizable-group] > [data-slot=resizable-handle]::after { content: ""; position: absolute; top: 0; bottom: 0; left: 50%; width: .5rem; translate: -50% 0; }
[data-slot=resizable-group][data-direction=vertical] > [data-slot=resizable-handle] { width: auto; height: 1px; cursor: row-resize; }
[data-slot=resizable-group][data-direction=vertical] > [data-slot=resizable-handle]::after { top: 50%; bottom: auto; left: 0; right: 0; width: auto; height: .5rem; translate: 0 -50%; }
[data-slot=resizable-group][data-direction=vertical] > [data-slot=resizable-handle] > [data-slot=resizable-grip] { rotate: 90deg; }
}
`}
      </style>
      <div
        data-slot="resizable-group"
        data-direction={direction}
        {...props}
        id={groupId}
        className={cn(
          "group/resizable flex size-full data-[direction=vertical]:flex-col",
          className,
        )}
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
      className={cn("min-h-0 min-w-0 overflow-auto", className)}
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
      className={cn(
        "relative flex shrink-0 touch-none items-center justify-center bg-border outline-hidden transition-colors hover:bg-ring/60 focus-visible:bg-ring data-[dragging]:bg-ring",
        className,
      )}
      {...props}
    >
      {withHandle && (
        <div
          data-slot="resizable-grip"
          className="z-10 flex h-4 w-3 items-center justify-center rounded-xs border bg-border"
        >
          <GripVertical className="size-2.5" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }
