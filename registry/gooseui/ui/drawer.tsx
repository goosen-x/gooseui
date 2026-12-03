import * as React from "react"
import { Slot } from "@/lib/slot"
import { cn } from "@/lib/utils"
import { DrawerController } from "@/registry/gooseui/ui/drawer.client"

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

const STYLES = `@layer components {
dialog[data-slot=drawer-content] {
  translate: 0 100%;
  transition: translate .3s ease-out, display .3s allow-discrete, overlay .3s allow-discrete;
}
dialog[data-slot=drawer-content][open] { translate: 0 0; }
dialog[data-slot=drawer-content]::backdrop {
  background: rgb(0 0 0 / .5);
  opacity: 0;
  transition: opacity .3s, display .3s allow-discrete, overlay .3s allow-discrete;
}
dialog[data-slot=drawer-content][open]::backdrop { opacity: 1; }
@starting-style {
  dialog[data-slot=drawer-content][open] { translate: 0 100%; }
  dialog[data-slot=drawer-content][open]::backdrop { opacity: 0; }
}
dialog[data-slot=drawer-content] { overscroll-behavior: contain; }
[data-drawer-drag] { touch-action: none; }
body:has(dialog[data-slot=drawer-content][open]) { overflow: hidden; }
@media (prefers-reduced-motion: reduce) {
  dialog[data-slot=drawer-content], dialog[data-slot=drawer-content]::backdrop { transition: none; }
}
}
`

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
      className={cn("cursor-pointer", className)}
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
      <style href="gooseui-drawer" precedence="default">
        {STYLES}
      </style>
      <dialog
        aria-labelledby={id ? `${id}-title` : undefined}
        aria-describedby={id ? `${id}-description` : undefined}
        closedby="any"
        {...props}
        id={id}
        data-slot="drawer-content"
        className={cn(
          "fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none flex-col overflow-y-auto rounded-t-xl border-t bg-background p-0 text-foreground shadow-lg outline-none open:flex",
          className,
        )}
      >
        {showHandle && (
          <div
            data-slot="drawer-handle"
            data-drawer-drag=""
            aria-hidden="true"
            className="flex shrink-0 cursor-grab justify-center pt-3 pb-1 active:cursor-grabbing"
          >
            <div className="h-1.5 w-12 rounded-full bg-muted" />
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
      className={cn(
        "flex flex-col gap-1.5 p-4 text-center sm:text-left",
        className,
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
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
      className={cn("font-semibold leading-none", className)}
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
      className={cn("text-muted-foreground text-sm", className)}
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
      className={cn("cursor-pointer", className)}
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
