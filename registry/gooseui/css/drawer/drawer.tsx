import * as React from "react"
import { Slot } from "@/lib/slot"
import styles from "./drawer.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { DrawerController } from "./drawer.client"

/**
 * Bottom drawer on a native <dialog>.
 *
 * Server component. The trigger is a button with `command="show-modal"` and
 * `commandfor` (Invoker Commands), DrawerClose is a `command="close"` button,
 * and the dialog has `closedby="any"`, so Escape and a click on the backdrop
 * close it natively. The top layer, the backdrop, inert page content and focus
 * return come from the browser.
 *
 * A small client island (drawer.client.tsx) adds the swipe down on the handle
 * and the header, reports the open state and, only in browsers without Invoker
 * Commands or `closedby`, wires the trigger, the close buttons and the backdrop.
 *
 * Parts are linked without React context (so they stay server components):
 * Drawer walks its JSX children and hands the generated id to every part.
 */

type DrawerScope = {
  id: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** Filled in by Drawer, never passed by hand */
type ScopeProp = { __drawer?: DrawerScope }

export type DrawerProps = {
  children?: React.ReactNode
  /** Controlled open state. Client components only */
  open?: boolean
  /** Open after hydration */
  defaultOpen?: boolean
  /** Called when the drawer opens or closes. Client components only: functions cannot cross the server boundary */
  onOpenChange?: (open: boolean) => void
  /** id of the dialog element. Generated when omitted */
  id?: string
}

const PARTS = new Set<unknown>()

/** Hands the scope to every part in the tree, stops at nested Drawers */
function link(children: React.ReactNode, scope: DrawerScope): React.ReactNode {
  // A single child stays a single element, so asChild parts get exactly one child
  if (!Array.isArray(children)) return linkOne(children, scope)
  return React.Children.map(children, (child) => linkOne(child, scope))
}

function linkOne(child: React.ReactNode, scope: DrawerScope): React.ReactNode {
  if (!React.isValidElement(child) || child.type === Drawer) return child
  const props = child.props as { children?: React.ReactNode }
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
      ...(isPart ? { __drawer: scope } : null),
      ...(inner !== undefined ? { children: inner } : null),
    },
  )
}

function Drawer({
  children,
  open,
  defaultOpen,
  onOpenChange,
  id,
}: DrawerProps) {
  const generated = `drawer-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const scope: DrawerScope = {
    id: id ?? generated,
    open,
    defaultOpen,
    onOpenChange,
  }
  return <>{link(children, scope)}</>
}

type AsChild = {
  /** Merge the props into the only child, e.g. a Button */
  asChild?: boolean
}

/** Invoker Commands attributes. React's types do not know them yet */
function invoke(command: "show-modal" | "close", id: string | undefined) {
  return { command, commandfor: id } as Record<string, string | undefined>
}

export type DrawerTriggerProps = React.ComponentProps<"button"> & AsChild

function DrawerTrigger({
  asChild = false,
  className,
  __drawer: scope,
  ...props
}: DrawerTriggerProps & ScopeProp) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="drawer-trigger"
      aria-haspopup="dialog"
      aria-controls={scope?.id}
      className={cx(styles.action, className)}
      {...invoke("show-modal", scope?.id)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    />
  )
}

export type DrawerContentProps = React.ComponentProps<"dialog"> & {
  /** Show the grab handle at the top. The swipe works on the handle and on DrawerHeader */
  showHandle?: boolean
}

function DrawerContent({
  className,
  children,
  showHandle = true,
  __drawer: scope,
  ...props
}: DrawerContentProps & ScopeProp) {
  const id = scope?.id ?? props.id
  return (
    <>
      <dialog
        aria-labelledby={id ? `${id}-title` : undefined}
        aria-describedby={id ? `${id}-description` : undefined}
        closedby="any"
        {...props}
        id={id}
        data-slot="drawer-content"
        className={cx(styles.content, className)}
      >
        {showHandle && (
          <div
            data-slot="drawer-handle"
            data-drawer-drag=""
            aria-hidden="true"
            className={styles.handle}
          >
            <div className={styles.grip} />
          </div>
        )}
        {children}
      </dialog>
      {id && (
        <DrawerController
          id={id}
          open={scope?.open}
          defaultOpen={scope?.defaultOpen}
          onOpenChange={scope?.onOpenChange}
        />
      )}
    </>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      data-drawer-drag=""
      className={cx(styles.header, className)}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cx(styles.footer, className)}
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  __drawer: scope,
  ...props
}: React.ComponentProps<"h2"> & ScopeProp) {
  return (
    <h2
      data-slot="drawer-title"
      id={scope ? `${scope.id}-title` : undefined}
      className={cx(styles.title, className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  __drawer: scope,
  ...props
}: React.ComponentProps<"p"> & ScopeProp) {
  return (
    <p
      data-slot="drawer-description"
      id={scope ? `${scope.id}-description` : undefined}
      className={cx(styles.description, className)}
      {...props}
    />
  )
}

export type DrawerCloseProps = React.ComponentProps<"button"> & AsChild

/** Closes the drawer. A native command="close" button */
function DrawerClose({
  asChild = false,
  className,
  __drawer: scope,
  ...props
}: DrawerCloseProps & ScopeProp) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="drawer-close"
      className={cx(styles.action, className)}
      {...invoke("close", scope?.id)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    />
  )
}

PARTS.add(DrawerTrigger)
PARTS.add(DrawerContent)
PARTS.add(DrawerTitle)
PARTS.add(DrawerDescription)
PARTS.add(DrawerClose)

export {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
}
