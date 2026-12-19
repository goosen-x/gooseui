import type * as React from "react"
import { Slot } from "@/lib/slot"
import styles from "./sidebar.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

function PanelIcon() {
  return (
    <svg {...iconProps}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18" />
    </svg>
  )
}

/**
 * Collapsible application sidebar. Server component, no JavaScript.
 *
 * State lives in two native checkboxes inside SidebarTrigger: one collapses the
 * sidebar on wide containers, one opens it as an off-canvas panel on narrow
 * ones. The provider reads them with `:has()`, so toggling needs no script and
 * works before hydration. Groups are `<details>` elements. The layout reacts to
 * the width of the provider itself (container query), so a sidebar in a framed
 * demo behaves like one on a phone-sized page.
 *
 * The provider is `position: relative` and the narrow panel is
 * `position: absolute` inside it: give the provider a height (100svh, a
 * min-block-size, or a fixed one for a framed demo).
 */

export type SidebarProviderProps = React.ComponentProps<"div"> & {
  /** Must match `sidebarId` of the SidebarTrigger (the backdrop closes the panel through it) */
  id?: string
}

/** Wrapper of the whole layout: sidebar, backdrop and content */
function SidebarProvider({
  id = "sidebar",
  className,
  children,
  ...props
}: SidebarProviderProps) {
  return (
    <div
      data-slot="gooseui-sidebar-wrapper"
      className={cx(styles.wrapper, className)}
      {...props}
    >
      {children}
      <label
        htmlFor={`${id}-open`}
        data-slot="gooseui-sidebar-backdrop"
        aria-hidden="true"
        className={styles.backdrop}
      />
    </div>
  )
}

export type SidebarProps = React.ComponentProps<"aside"> & {
  side?: "left" | "right"
  /**
   * What the collapse button does on wide containers: `offcanvas` hides the
   * sidebar, `icon` shrinks it to an icon rail, `none` keeps it open
   */
  collapsible?: "offcanvas" | "icon" | "none"
}

function Sidebar({
  side = "left",
  collapsible = "offcanvas",
  className,
  children,
  ...props
}: SidebarProps) {
  return (
    <aside
      data-slot="gooseui-sidebar"
      data-side={side}
      data-collapsible={collapsible === "none" ? undefined : collapsible}
      className={cx(styles.sidebar, className)}
      {...props}
    >
      <div data-slot="gooseui-sidebar-panel" className={styles.panel}>
        {children}
      </div>
    </aside>
  )
}

export type SidebarTriggerProps = Omit<
  React.ComponentProps<"label">,
  "children"
> & {
  /** Same value as `id` of the SidebarProvider */
  sidebarId?: string
  /** Accessible names of the two checkboxes */
  labels?: { collapse?: string; open?: string }
  /** Icon. A panel icon by default */
  children?: React.ReactNode
}

/**
 * Button that toggles the sidebar. Renders two labelled checkboxes, one for
 * wide and one for narrow containers; CSS shows the right one.
 */
function SidebarTrigger({
  sidebarId = "sidebar",
  labels,
  className,
  children,
  ...props
}: SidebarTriggerProps) {
  const cls = cx(styles.trigger, className)
  const icon = children ?? <PanelIcon />
  return (
    <>
      <label
        data-slot="gooseui-sidebar-trigger"
        data-for="collapse"
        className={cls}
        {...props}
      >
        <input
          type="checkbox"
          data-sidebar-toggle="collapse"
          aria-label={labels?.collapse ?? "Collapse sidebar"}
          className={styles.toggle}
        />
        {icon}
      </label>
      <label
        data-slot="gooseui-sidebar-trigger"
        data-for="open"
        className={cls}
        {...props}
      >
        <input
          type="checkbox"
          id={`${sidebarId}-open`}
          data-sidebar-toggle="open"
          aria-label={labels?.open ?? "Open sidebar"}
          className={styles.toggle}
        />
        {icon}
      </label>
    </>
  )
}

/** Main content next to the sidebar. Scrolls on its own */
function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="gooseui-sidebar-inset"
      className={cx(styles.inset, className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="gooseui-sidebar-header"
      className={cx(styles.section, className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="gooseui-sidebar-footer"
      className={cx(styles.section, className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="gooseui-sidebar-content"
      className={cx(styles.content, className)}
      {...props}
    />
  )
}

function SidebarSeparator({ className, ...props }: React.ComponentProps<"hr">) {
  return (
    <hr
      data-slot="gooseui-sidebar-separator"
      className={cx(styles.separator, className)}
      {...props}
    />
  )
}

export type SidebarGroupProps = Omit<
  React.ComponentProps<"details">,
  "open"
> & {
  /** Start expanded. Groups are native `<details>`, so they fold without JavaScript */
  defaultOpen?: boolean
}

function SidebarGroup({
  defaultOpen = true,
  className,
  ...props
}: SidebarGroupProps) {
  return (
    <details
      data-slot="gooseui-sidebar-group"
      open={defaultOpen}
      className={cx(styles.group, className)}
      {...props}
    />
  )
}

/** The `<summary>` of a group: click, Enter or Space folds it */
function SidebarGroupLabel({
  className,
  children,
  ...props
}: React.ComponentProps<"summary">) {
  return (
    <summary
      data-slot="gooseui-sidebar-group-label"
      className={cx(styles.groupLabel, className)}
      {...props}
    >
      <span className={styles.groupLabelText}>{children}</span>
      <svg
        {...iconProps}
        data-slot="gooseui-sidebar-chevron"
        className={styles.chevron}
      >
        <path d="m9 18 6-6-6-6" />
      </svg>
    </summary>
  )
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="gooseui-sidebar-group-content"
      className={cx(styles.groupContent, className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="gooseui-sidebar-menu"
      className={cx(styles.menu, className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="gooseui-sidebar-menu-item"
      className={cx(styles.menuItem, className)}
      {...props}
    />
  )
}

export type SidebarMenuButtonProps = React.ComponentProps<"a"> & {
  /** Render the only child (for example a framework Link) instead of an `<a>` / `<button>` */
  asChild?: boolean
  /** Marks the current page (aria-current="page") and highlights the item */
  isActive?: boolean
  /** Leading icon. Stays visible in the icon rail */
  icon?: React.ReactNode
}

/** A link (with `href`) or a button. The label hides in the icon rail */
function SidebarMenuButton({
  asChild = false,
  isActive = false,
  icon,
  className,
  children,
  href,
  ...props
}: SidebarMenuButtonProps) {
  const Comp = asChild ? Slot : href === undefined ? "button" : "a"
  const title =
    typeof children === "string" && !props.title ? children : props.title
  return (
    <Comp
      data-slot="gooseui-sidebar-menu-button"
      data-active={isActive ? "" : undefined}
      aria-current={isActive ? "page" : undefined}
      href={href}
      type={Comp === "button" ? "button" : undefined}
      title={title}
      className={cx(styles.menuButton, className)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    >
      {asChild ? (
        children
      ) : (
        <>
          {icon}
          <span
            data-slot="gooseui-sidebar-menu-label"
            className={styles.menuLabel}
          >
            {children}
          </span>
        </>
      )}
    </Comp>
  )
}

/** Nested list under a menu item */
function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="gooseui-sidebar-menu-sub"
      className={cx(styles.menuSub, className)}
      {...props}
    />
  )
}

/** Count or status on the right of a menu item. Put it in SidebarMenuItem after the button. Hidden in the icon rail */
function SidebarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="gooseui-sidebar-hide-collapsed"
      className={cx(styles.badge, className)}
      {...props}
    />
  )
}

export {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarInset,
  SidebarHeader,
  SidebarFooter,
  SidebarContent,
  SidebarSeparator,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarBadge,
}
