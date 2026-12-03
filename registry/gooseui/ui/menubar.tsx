import { Check, Circle } from "lucide-react"
import * as React from "react"
import { Slot } from "@/lib/slot"
import { cn } from "@/lib/utils"
import { MenubarController } from "@/registry/gooseui/ui/menubar.client"

/**
 * Horizontal application menu bar (File, Edit, View) on the native Popover API.
 *
 * Server component. Every menu is a popover="auto" box opened by a
 * popovertarget button, so opening, closing on Escape or a click outside and
 * the top layer come from the browser; CSS anchor positioning places the box
 * under its trigger and flips it when there is no room. A tiny client island
 * (menubar.client.tsx) adds the keyboard model of a menubar: Left/Right move
 * between menus, Up/Down between items, Home/End, typeahead, hover switching
 * while a menu is open, checkbox and radio state.
 *
 * Trigger and content are linked without React context: MenubarMenu hands one
 * generated id to its direct MenubarTrigger and MenubarContent children.
 */

type MenuScope = { id: string; anchorName: string }
type ScopeProp = { __menu?: MenuScope }

const STYLES = `@layer components {
[data-slot=menubar-content] {
  opacity: 0;
  scale: .96;
  translate: 0 -4px;
  transition: opacity .15s, scale .15s, translate .15s, display .15s allow-discrete, overlay .15s allow-discrete;
}
[data-slot=menubar-content]:popover-open { opacity: 1; scale: 1; translate: 0 0; }
@starting-style {
  [data-slot=menubar-content]:popover-open { opacity: 0; scale: .96; translate: 0 -4px; }
}
[data-slot=menubar-indicator] { opacity: 0; }
[aria-checked=true] > [data-slot=menubar-indicator] { opacity: 1; }
@media (prefers-reduced-motion: reduce) {
  [data-slot=menubar-content] { transition: none; }
}
}
/* Placement is not layered: the content sits in the bar's DOM position, so
   parent utilities must not override its margins */
@supports (anchor-name: --a) {
  [data-slot=menubar-content] {
    position: fixed;
    inset: auto;
    margin: 4px 0 0;
    position-anchor: var(--menubar-anchor);
    position-area: bottom span-right;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
    max-width: calc(100vw - 16px);
  }
}
`

export type MenubarProps = React.ComponentProps<"div">

function Menubar({ className, id, ...props }: MenubarProps) {
  const generated = `menubar-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const barId = id ?? generated
  return (
    <>
      <style href="gooseui-menubar" precedence="default">
        {STYLES}
      </style>
      <div
        role="menubar"
        data-slot="menubar"
        {...props}
        id={barId}
        className={cn(
          "flex h-9 items-center gap-1 rounded-md border bg-background p-1 shadow-xs",
          className,
        )}
      />
      <MenubarController id={barId} />
    </>
  )
}

const PARTS = new Set<unknown>()

export type MenubarMenuProps = {
  /** One MenubarTrigger and one MenubarContent, as direct children */
  children?: React.ReactNode
  /** id of the content element. Generated when omitted */
  id?: string
}

/** Links its direct MenubarTrigger and MenubarContent children by one id */
function MenubarMenu({ children, id }: MenubarMenuProps) {
  const generated = `menubar-menu-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const scope: MenuScope = {
    id: id ?? generated,
    anchorName: `--${generated}`,
  }
  return (
    <>
      {React.Children.map(children, (child) =>
        React.isValidElement(child) && PARTS.has(child.type)
          ? React.cloneElement(child as React.ReactElement<ScopeProp>, {
              __menu: scope,
            })
          : child,
      )}
    </>
  )
}

export type MenubarTriggerProps = React.ComponentProps<"button">

function MenubarTrigger({
  className,
  style,
  __menu: scope,
  ...props
}: MenubarTriggerProps & ScopeProp) {
  return (
    <button
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded="false"
      data-slot="menubar-trigger"
      popoverTarget={scope?.id}
      className={cn(
        "flex cursor-pointer select-none items-center rounded-sm px-2 py-1 text-sm font-medium outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        className,
      )}
      style={
        {
          ...(scope ? { anchorName: scope.anchorName } : null),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export type MenubarContentProps = React.ComponentProps<"div">

function MenubarContent({
  className,
  style,
  __menu: scope,
  ...props
}: MenubarContentProps & ScopeProp) {
  return (
    <div
      role="menu"
      tabIndex={-1}
      {...props}
      id={scope?.id ?? props.id}
      popover="auto"
      data-slot="menubar-content"
      className={cn(
        "z-50 min-w-48 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-hidden",
        className,
      )}
      style={
        {
          "--menubar-anchor": scope?.anchorName,
          ...style,
        } as React.CSSProperties
      }
    />
  )
}

const itemClass =
  "relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-hidden focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"

export type MenubarItemProps = React.ComponentProps<"button"> & {
  /** Render the only child (for example a link) instead of a button */
  asChild?: boolean
  /** Indent the label to line up with items that have an indicator */
  inset?: boolean
  variant?: "default" | "destructive"
  /** Keep the menu open after the item is chosen */
  keepOpen?: boolean
}

function MenubarItem({
  asChild = false,
  inset,
  variant = "default",
  keepOpen,
  className,
  ...props
}: MenubarItemProps) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      type={asChild ? undefined : "button"}
      role="menuitem"
      tabIndex={-1}
      data-slot="menubar-item"
      data-inset={inset ? "" : undefined}
      data-variant={variant}
      data-keep-open={keepOpen ? "" : undefined}
      className={cn(itemClass, className)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    />
  )
}

export type MenubarCheckboxItemProps = Omit<MenubarItemProps, "inset"> & {
  /** Initial state. The island toggles it on click */
  checked?: boolean
}

function MenubarCheckboxItem({
  checked = false,
  keepOpen,
  className,
  children,
  ...props
}: MenubarCheckboxItemProps) {
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      tabIndex={-1}
      data-slot="menubar-checkbox-item"
      data-keep-open={keepOpen ? "" : undefined}
      className={cn(itemClass, "pl-8", className)}
      {...props}
    >
      <span
        data-slot="menubar-indicator"
        className="absolute left-2 flex size-4 items-center justify-center"
      >
        <Check />
      </span>
      {children}
    </button>
  )
}

/** Wraps radio items so that choosing one clears the others */
function MenubarRadioGroup(props: React.ComponentProps<"div">) {
  return <div role="group" data-slot="menubar-radio-group" {...props} />
}

export type MenubarRadioItemProps = MenubarCheckboxItemProps

function MenubarRadioItem({
  checked = false,
  keepOpen,
  className,
  children,
  ...props
}: MenubarRadioItemProps) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      tabIndex={-1}
      data-slot="menubar-radio-item"
      data-keep-open={keepOpen ? "" : undefined}
      className={cn(itemClass, "pl-8", className)}
      {...props}
    >
      <span
        data-slot="menubar-indicator"
        className="absolute left-2 flex size-4 items-center justify-center"
      >
        <Circle className="size-2! fill-current" />
      </span>
      {children}
    </button>
  )
}

function MenubarLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<"div"> & { inset?: boolean }) {
  return (
    <div
      role="presentation"
      data-slot="menubar-label"
      data-inset={inset ? "" : undefined}
      className={cn(
        "px-2 py-1.5 text-sm font-medium data-[inset]:pl-8",
        className,
      )}
      {...props}
    />
  )
}

function MenubarSeparator({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="menubar-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function MenubarShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menubar-shortcut"
      className={cn(
        "ml-auto pl-4 text-xs tracking-widest text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

PARTS.add(MenubarTrigger)
PARTS.add(MenubarContent)

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarLabel,
  MenubarSeparator,
  MenubarShortcut,
}
