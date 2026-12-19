import * as React from "react"
import { Slot } from "@/lib/slot"
import { MenubarController } from "./menubar.client"
import styles from "./menubar.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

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

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function DotIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
    </svg>
  )
}

export type MenubarProps = React.ComponentProps<"div">

function Menubar({ className, id, ...props }: MenubarProps) {
  const generated = `menubar-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const barId = id ?? generated
  return (
    <>
      <div
        role="menubar"
        data-slot="menubar"
        {...props}
        id={barId}
        className={cx(styles.menubar, className)}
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
      className={cx(styles.trigger, className)}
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
      className={cx(styles.content, className)}
      style={
        {
          "--menubar-anchor": scope?.anchorName,
          ...style,
        } as React.CSSProperties
      }
    />
  )
}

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
      className={cx(styles.item, className)}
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
      className={cx(styles.item, styles.checkable, className)}
      {...props}
    >
      <span data-slot="menubar-indicator" className={styles.indicator}>
        <CheckIcon />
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
      className={cx(styles.item, styles.checkable, className)}
      {...props}
    >
      <span data-slot="menubar-indicator" className={styles.indicator}>
        <DotIcon />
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
      className={cx(styles.label, className)}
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
      className={cx(styles.separator, className)}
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
      className={cx(styles.shortcut, className)}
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
