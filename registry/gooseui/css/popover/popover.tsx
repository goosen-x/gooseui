import * as React from "react"
import { Slot } from "@/lib/slot"
import styles from "./popover.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { PopoverController } from "./popover.client"

/**
 * Popover on the native Popover API, positioned with CSS anchor positioning.
 *
 * Server component. Styles live in popover.module.css. Opening, closing on Escape and on a click outside (light
 * dismiss), the top layer and the Tab order come from the browser:
 * the trigger is a `popovertarget` button and the content is `popover="auto"`.
 * A tiny client island (popover.client.tsx) keeps aria-expanded in sync, moves
 * focus into the content, reports open state and positions the content in
 * browsers without anchor positioning. Without JavaScript the content still
 * opens and closes; without anchor positioning it is centred in the viewport.
 *
 * Parts are linked without React context (so they stay server components):
 * Popover walks its JSX children and hands the generated id to every part.
 */

export type PopoverSide = "top" | "right" | "bottom" | "left"
export type PopoverAlign = "start" | "center" | "end"

type PopoverScope = {
  id: string
  /** Dashed ident used as anchor-name / position-anchor */
  anchorName: string
  /** A PopoverAnchor is present, so the trigger is not the anchor */
  hasAnchor: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** Filled in by Popover, never passed by hand */
type ScopeProp = { __popover?: PopoverScope }

export type PopoverProps = {
  children?: React.ReactNode
  /** Controlled open state. Client components only */
  open?: boolean
  /** Open after hydration */
  defaultOpen?: boolean
  /** Called when the popover opens or closes. Client components only: functions cannot cross the server boundary */
  onOpenChange?: (open: boolean) => void
  /** id of the content element. Generated when omitted */
  id?: string
}

/** position-area for a side and an alignment, e.g. "bottom span-right" for bottom/start */
function area(side: PopoverSide, align: PopoverAlign) {
  if (align === "center") return side
  const vertical = side === "top" || side === "bottom"
  const span = vertical
    ? align === "start"
      ? "span-right"
      : "span-left"
    : align === "start"
      ? "span-bottom"
      : "span-top"
  return `${side} ${span}`
}

const PARTS = new Set<unknown>()

function hasType(children: React.ReactNode, type: unknown): boolean {
  let found = false
  React.Children.forEach(children, (child) => {
    if (found || !React.isValidElement(child)) return
    if (child.type === type) found = true
    else if (child.type !== Popover) {
      const inner = (child.props as { children?: React.ReactNode }).children
      if (inner != null && typeof inner !== "function")
        found = hasType(inner, type)
    }
  })
  return found
}

/** Hands the scope to every popover part in the tree, stops at nested Popovers */
function link(children: React.ReactNode, scope: PopoverScope): React.ReactNode {
  // A single child stays a single element (not a one-item array), so asChild
  // parts still receive exactly one child
  if (!Array.isArray(children)) return linkOne(children, scope)
  return React.Children.map(children, (child) => linkOne(child, scope))
}

function linkOne(child: React.ReactNode, scope: PopoverScope): React.ReactNode {
  if (!React.isValidElement(child) || child.type === Popover) return child
  const props = child.props as { children?: React.ReactNode }
  // Only element children can hold parts; text and render functions stay as is
  const inner =
    props.children != null &&
    typeof props.children === "object" &&
    typeof props.children !== "function"
      ? link(props.children, scope)
      : undefined
  const isPart = PARTS.has(child.type)
  if (!isPart && inner === undefined) return child
  return React.cloneElement(
    child as React.ReactElement<ScopeProp & { children?: React.ReactNode }>,
    {
      ...(isPart ? { __popover: scope } : null),
      ...(inner !== undefined ? { children: inner } : null),
    },
  )
}

function Popover({
  children,
  open,
  defaultOpen,
  onOpenChange,
  id,
}: PopoverProps) {
  const generated = `popover-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const contentId = id ?? generated
  const scope: PopoverScope = {
    id: contentId,
    anchorName: `--${generated}`,
    hasAnchor: hasType(children, PopoverAnchor),
    open,
    defaultOpen,
    onOpenChange,
  }
  return <>{link(children, scope)}</>
}

export type PopoverTriggerProps = React.ComponentProps<"button"> & {
  /** Merge the trigger props into the only child, e.g. a Button */
  asChild?: boolean
}

function PopoverTrigger({
  asChild = false,
  className,
  style,
  __popover: scope,
  ...props
}: PopoverTriggerProps & ScopeProp) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="popover-trigger"
      popoverTarget={scope?.id}
      aria-haspopup="dialog"
      aria-controls={scope?.id}
      className={cx(styles.action, className)}
      style={
        {
          ...(scope && !scope.hasAnchor
            ? { anchorName: scope.anchorName }
            : null),
          ...style,
        } as React.CSSProperties
      }
      {...(props as React.HTMLAttributes<HTMLElement>)}
    />
  )
}

export type PopoverAnchorProps = React.ComponentProps<"div"> & {
  /** Merge the anchor props into the only child */
  asChild?: boolean
}

/** Positions the content against this element instead of the trigger */
function PopoverAnchor({
  asChild = false,
  style,
  __popover: scope,
  ...props
}: PopoverAnchorProps & ScopeProp) {
  const Comp = asChild ? Slot : "div"
  return (
    <Comp
      data-slot="popover-anchor"
      data-popover-anchor={scope?.id}
      style={
        {
          ...(scope ? { anchorName: scope.anchorName } : null),
          ...style,
        } as React.CSSProperties
      }
      {...(props as React.HTMLAttributes<HTMLElement>)}
    />
  )
}

export type PopoverContentProps = React.ComponentProps<"div"> & {
  /** Preferred side; flips to the opposite one when there is no room */
  side?: PopoverSide
  /** Alignment against the anchor along the side */
  align?: PopoverAlign
  /** Gap between the anchor and the content, px */
  sideOffset?: number
  /** Shift along the side for align start/end, px */
  alignOffset?: number
  /** Move focus into the content on open (first focusable element, or the content itself) */
  focusOnOpen?: boolean
}

function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset = 4,
  alignOffset = 0,
  focusOnOpen = true,
  className,
  style,
  __popover: scope,
  ...props
}: PopoverContentProps & ScopeProp) {
  return (
    <>
      <div
        role="dialog"
        tabIndex={-1}
        {...props}
        id={scope?.id ?? props.id}
        popover="auto"
        data-slot="popover-content"
        data-side={side}
        data-align={align}
        className={cx(styles.content, className)}
        style={
          {
            "--popover-anchor": scope?.anchorName,
            "--popover-area": area(side, align),
            "--popover-offset": `${sideOffset / 16}rem`,
            "--popover-align-offset": `${alignOffset / 16}rem`,
            ...style,
          } as React.CSSProperties
        }
      />
      {scope && (
        <PopoverController
          id={scope.id}
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          focusOnOpen={focusOnOpen}
          open={scope.open}
          defaultOpen={scope.defaultOpen}
          onOpenChange={scope.onOpenChange}
        />
      )}
    </>
  )
}

export type PopoverCloseProps = React.ComponentProps<"button"> & {
  /** Merge the close props into the only child, e.g. a Button */
  asChild?: boolean
}

/** Closes the popover. A native popovertargetaction="hide" button, no JavaScript */
function PopoverClose({
  asChild = false,
  className,
  __popover: scope,
  ...props
}: PopoverCloseProps & ScopeProp) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="popover-close"
      popoverTarget={scope?.id}
      popoverTargetAction="hide"
      className={cx(styles.action, className)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    />
  )
}

PARTS.add(PopoverTrigger)
PARTS.add(PopoverAnchor)
PARTS.add(PopoverContent)
PARTS.add(PopoverClose)

export { Popover, PopoverTrigger, PopoverAnchor, PopoverContent, PopoverClose }
