import type * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Joins buttons into one segmented control. Server component, no JavaScript.
 *
 * Children are regular Button (or any element) siblings. The shared corners,
 * the 1px overlap of neighbouring borders and the focus stacking are plain CSS
 * on the direct children, so nothing is cloned or measured.
 */

const STYLES = `
[data-slot=button-group]>*{position:relative}
[data-slot=button-group]>*:focus-visible,[data-slot=button-group]>*:hover{z-index:1}
[data-slot=button-group]>[data-slot=button]:hover,[data-slot=button-group]>[data-slot=button]:active{scale:1}
[data-slot=button-group][data-orientation=horizontal]>*:not(:first-child){margin-inline-start:-1px;border-start-start-radius:0;border-end-start-radius:0}
[data-slot=button-group][data-orientation=horizontal]>*:not(:last-child){border-start-end-radius:0;border-end-end-radius:0}
[data-slot=button-group][data-orientation=vertical]>*:not(:first-child){margin-block-start:-1px;border-start-start-radius:0;border-start-end-radius:0}
[data-slot=button-group][data-orientation=vertical]>*:not(:last-child){border-end-start-radius:0;border-end-end-radius:0}
[data-slot=button-group][data-orientation=vertical]>*{width:100%}
`

export type ButtonGroupProps = React.ComponentProps<"div"> & {
  /** Direction of the group. Default: horizontal */
  orientation?: "horizontal" | "vertical"
}

function ButtonGroup({
  className,
  orientation = "horizontal",
  children,
  ...props
}: ButtonGroupProps) {
  return (
    <>
      <style href="gooseui-button-group" precedence="default">
        {STYLES}
      </style>
      <div
        role="group"
        data-slot="button-group"
        data-orientation={orientation}
        className={cn(
          "flex w-fit items-stretch",
          orientation === "vertical" && "flex-col",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </>
  )
}

/** Non-interactive label inside the group, e.g. a unit or a counter. */
function ButtonGroupText({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="button-group-text"
      className={cn(
        "flex items-center gap-2 rounded-md border bg-muted px-4 text-sm font-medium shadow-xs [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
        className,
      )}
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
      className={cn(
        "relative z-[1] m-0! w-px self-stretch bg-input in-data-[orientation=vertical]:h-px in-data-[orientation=vertical]:w-auto",
        className,
      )}
      {...props}
    />
  )
}

export { ButtonGroup, ButtonGroupText, ButtonGroupSeparator }
