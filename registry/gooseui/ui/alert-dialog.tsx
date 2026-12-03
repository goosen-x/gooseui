import * as React from "react"
import { Slot } from "@/lib/slot"
import { cn } from "@/lib/utils"
import { AlertDialogController } from "@/registry/gooseui/ui/alert-dialog.client"
import { buttonVariants } from "@/registry/gooseui/ui/button"

/**
 * Confirmation dialog on a native <dialog role="alertdialog">.
 *
 * Server component. The trigger is a button with `command="show-modal"` and
 * `commandfor` (Invoker Commands), Cancel and Action are `command="close"`
 * buttons. Escape, the top layer, the backdrop, inert page content and focus
 * return come from the browser. Unlike Dialog, a click on the backdrop does not
 * close it: an alert dialog needs an explicit answer.
 *
 * A tiny client island (alert-dialog.client.tsx) moves focus to Cancel on open,
 * reports the open state and, only in browsers without Invoker Commands, wires
 * the trigger and the close buttons.
 *
 * Parts are linked without React context (so they stay server components):
 * AlertDialog walks its JSX children and hands the generated id to every part.
 */

type AlertDialogScope = {
  id: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** Filled in by AlertDialog, never passed by hand */
type ScopeProp = { __alertDialog?: AlertDialogScope }

export type AlertDialogProps = {
  children?: React.ReactNode
  /** Controlled open state. Client components only */
  open?: boolean
  /** Open after hydration */
  defaultOpen?: boolean
  /** Called when the dialog opens or closes. Client components only: functions cannot cross the server boundary */
  onOpenChange?: (open: boolean) => void
  /** id of the dialog element. Generated when omitted */
  id?: string
}

const STYLES = `@layer components {
dialog[data-slot=alert-dialog-content] {
  opacity: 0;
  scale: .95;
  transition: opacity .2s, scale .2s, display .2s allow-discrete, overlay .2s allow-discrete;
}
dialog[data-slot=alert-dialog-content][open] { opacity: 1; scale: 1; }
dialog[data-slot=alert-dialog-content]::backdrop {
  background: rgb(0 0 0 / .5);
  opacity: 0;
  transition: opacity .2s, display .2s allow-discrete, overlay .2s allow-discrete;
}
dialog[data-slot=alert-dialog-content][open]::backdrop { opacity: 1; }
@starting-style {
  dialog[data-slot=alert-dialog-content][open] { opacity: 0; scale: .95; }
  dialog[data-slot=alert-dialog-content][open]::backdrop { opacity: 0; }
}
body:has(dialog[data-slot=alert-dialog-content][open]) { overflow: hidden; }
@media (prefers-reduced-motion: reduce) {
  dialog[data-slot=alert-dialog-content], dialog[data-slot=alert-dialog-content]::backdrop { transition: none; }
}
}
`

const PARTS = new Set<unknown>()

/** Hands the scope to every part in the tree, stops at nested AlertDialogs */
function link(
  children: React.ReactNode,
  scope: AlertDialogScope,
): React.ReactNode {
  // A single child stays a single element, so asChild parts get exactly one child
  if (!Array.isArray(children)) return linkOne(children, scope)
  return React.Children.map(children, (child) => linkOne(child, scope))
}

function linkOne(
  child: React.ReactNode,
  scope: AlertDialogScope,
): React.ReactNode {
  if (!React.isValidElement(child) || child.type === AlertDialog) return child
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
      ...(isPart ? { __alertDialog: scope } : null),
      ...(inner !== undefined ? { children: inner } : null),
    },
  )
}

function AlertDialog({
  children,
  open,
  defaultOpen,
  onOpenChange,
  id,
}: AlertDialogProps) {
  const generated = `alert-dialog-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const scope: AlertDialogScope = {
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

export type AlertDialogTriggerProps = React.ComponentProps<"button"> & AsChild

function AlertDialogTrigger({
  asChild = false,
  className,
  __alertDialog: scope,
  ...props
}: AlertDialogTriggerProps & ScopeProp) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="alert-dialog-trigger"
      aria-haspopup="dialog"
      aria-controls={scope?.id}
      className={cn("cursor-pointer", className)}
      {...invoke("show-modal", scope?.id)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    />
  )
}

export type AlertDialogContentProps = React.ComponentProps<"dialog">

function AlertDialogContent({
  className,
  children,
  __alertDialog: scope,
  ...props
}: AlertDialogContentProps & ScopeProp) {
  const id = scope?.id ?? props.id
  return (
    <>
      <style href="gooseui-alert-dialog" precedence="default">
        {STYLES}
      </style>
      <dialog
        role="alertdialog"
        aria-labelledby={id ? `${id}-title` : undefined}
        aria-describedby={id ? `${id}-description` : undefined}
        {...props}
        id={id}
        data-slot="alert-dialog-content"
        className={cn(
          "fixed inset-0 m-auto w-full max-w-[calc(100%-2rem)] gap-4 rounded-lg border bg-background p-6 text-foreground shadow-lg outline-none open:grid sm:max-w-lg",
          className,
        )}
      >
        {children}
      </dialog>
      {id && (
        <AlertDialogController
          id={id}
          open={scope?.open}
          defaultOpen={scope?.defaultOpen}
          onOpenChange={scope?.onOpenChange}
        />
      )}
    </>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  __alertDialog: scope,
  ...props
}: React.ComponentProps<"h2"> & ScopeProp) {
  return (
    <h2
      data-slot="alert-dialog-title"
      id={scope ? `${scope.id}-title` : undefined}
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  __alertDialog: scope,
  ...props
}: React.ComponentProps<"p"> & ScopeProp) {
  return (
    <p
      data-slot="alert-dialog-description"
      id={scope ? `${scope.id}-description` : undefined}
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export type AlertDialogActionProps = React.ComponentProps<"button"> & AsChild

/** Confirms and closes. Put your own onClick (client components) or form attributes on it. With asChild a Button child keeps its own variant, e.g. destructive */
function AlertDialogAction({
  asChild = false,
  className,
  __alertDialog: scope,
  ...props
}: AlertDialogActionProps & ScopeProp) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="alert-dialog-action"
      className={cn(!asChild && buttonVariants(), "cursor-pointer", className)}
      {...invoke("close", scope?.id)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    />
  )
}

export type AlertDialogCancelProps = React.ComponentProps<"button"> & AsChild

/** Closes without confirming. Receives focus when the dialog opens */
function AlertDialogCancel({
  asChild = false,
  className,
  __alertDialog: scope,
  ...props
}: AlertDialogCancelProps & ScopeProp) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="alert-dialog-cancel"
      className={cn(
        !asChild && buttonVariants({ variant: "outline" }),
        "cursor-pointer",
        className,
      )}
      {...invoke("close", scope?.id)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    />
  )
}

PARTS.add(AlertDialogTrigger)
PARTS.add(AlertDialogContent)
PARTS.add(AlertDialogTitle)
PARTS.add(AlertDialogDescription)
PARTS.add(AlertDialogAction)
PARTS.add(AlertDialogCancel)

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
}
