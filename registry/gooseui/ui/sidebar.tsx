import { ChevronRight, PanelLeft } from "lucide-react"
import type * as React from "react"
import { Slot } from "@/lib/slot"
import { cn } from "@/lib/utils"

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
 * `position: absolute` inside it: give the provider a height (`h-svh`,
 * `min-h-svh`, or a fixed one for a framed demo).
 */

const STYLES = `@layer components {
[data-slot=gooseui-sidebar-wrapper] {
  --sidebar-width: 16rem;
  --sidebar-width-icon: 3rem;
  container: gooseui-sidebar / inline-size;
}
[data-slot=gooseui-sidebar] {
  width: var(--sidebar-width);
  transition: width .2s ease, translate .2s ease, visibility .2s;
}
[data-slot=gooseui-sidebar-panel] { width: var(--sidebar-width); }
[data-slot=gooseui-sidebar-trigger] { display: none; }
[data-slot=gooseui-sidebar-trigger][data-for=collapse] { display: inline-flex; }
[data-slot=gooseui-sidebar-backdrop] { display: none; }
[data-slot=gooseui-sidebar-group] > summary::-webkit-details-marker { display: none; }
[data-slot=gooseui-sidebar-group] > summary::marker { content: ""; }
[data-slot=gooseui-sidebar-chevron] { transition: rotate .15s; }
[data-slot=gooseui-sidebar-group][open] > summary > [data-slot=gooseui-sidebar-chevron] { rotate: 90deg; }

@media (prefers-reduced-motion: reduce) {
  [data-slot=gooseui-sidebar], [data-slot=gooseui-sidebar-backdrop], [data-slot=gooseui-sidebar-chevron] { transition: none; }
}
}
/* State rules are not layered: they must beat utility classes (flex, px-2, w-*) set on the parts */
/* Wide container: the collapse checkbox hides the sidebar or shrinks it to icons */
@container gooseui-sidebar (min-width: 40rem) {
  [data-slot=gooseui-sidebar-wrapper]:has([data-sidebar-toggle=collapse]:checked) [data-slot=gooseui-sidebar][data-collapsible=offcanvas] {
    width: 0;
    visibility: hidden;
    border-width: 0;
  }
  [data-slot=gooseui-sidebar-wrapper]:has([data-sidebar-toggle=collapse]:checked) [data-slot=gooseui-sidebar][data-collapsible=icon],
  [data-slot=gooseui-sidebar-wrapper]:has([data-sidebar-toggle=collapse]:checked) [data-slot=gooseui-sidebar][data-collapsible=icon] [data-slot=gooseui-sidebar-panel] {
    width: var(--sidebar-width-icon);
  }
  [data-slot=gooseui-sidebar-wrapper]:has([data-sidebar-toggle=collapse]:checked) [data-slot=gooseui-sidebar][data-collapsible=icon] :is([data-slot=gooseui-sidebar-menu-label], [data-slot=gooseui-sidebar-chevron], [data-slot=gooseui-sidebar-group-label], [data-slot=gooseui-sidebar-menu-sub], [data-slot=gooseui-sidebar-hide-collapsed]) {
    display: none;
  }
  [data-slot=gooseui-sidebar-wrapper]:has([data-sidebar-toggle=collapse]:checked) [data-slot=gooseui-sidebar][data-collapsible=icon] [data-slot=gooseui-sidebar-menu-button] {
    justify-content: center;
    padding-inline: 0;
  }
  [data-slot=gooseui-sidebar-wrapper]:has([data-sidebar-toggle=collapse]:checked) [data-slot=gooseui-sidebar][data-collapsible=icon] [data-slot=gooseui-sidebar-group]::details-content {
    content-visibility: visible;
  }
}

/* Narrow container: off-canvas panel opened by the other checkbox */
@container gooseui-sidebar (max-width: 39.99rem) {
  [data-slot=gooseui-sidebar-wrapper] { overflow: hidden; }
  [data-slot=gooseui-sidebar-trigger][data-for=collapse] { display: none; }
  [data-slot=gooseui-sidebar-trigger][data-for=open] { display: inline-flex; }
  [data-slot=gooseui-sidebar] {
    position: absolute;
    inset-block: 0;
    z-index: 40;
    width: min(var(--sidebar-width), 85%);
    visibility: hidden;
  }
  [data-slot=gooseui-sidebar][data-side=left] { left: 0; translate: -100% 0; }
  [data-slot=gooseui-sidebar][data-side=right] { right: 0; translate: 100% 0; }
  [data-slot=gooseui-sidebar] [data-slot=gooseui-sidebar-panel] { width: 100%; }
  [data-slot=gooseui-sidebar-backdrop] {
    display: block;
    position: absolute;
    inset: 0;
    z-index: 30;
    cursor: pointer;
    opacity: 0;
    pointer-events: none;
    transition: opacity .2s;
  }
  [data-slot=gooseui-sidebar-wrapper]:has([data-sidebar-toggle=open]:checked) [data-slot=gooseui-sidebar] {
    translate: 0 0;
    visibility: visible;
  }
  [data-slot=gooseui-sidebar-wrapper]:has([data-sidebar-toggle=open]:checked) [data-slot=gooseui-sidebar-backdrop] {
    opacity: 1;
    pointer-events: auto;
  }
}
`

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
    <>
      <style href="gooseui-sidebar" precedence="default">
        {STYLES}
      </style>
      <div
        data-slot="gooseui-sidebar-wrapper"
        className={cn("relative flex min-h-0 w-full", className)}
        {...props}
      >
        {children}
        <label
          htmlFor={`${id}-open`}
          data-slot="gooseui-sidebar-backdrop"
          aria-hidden="true"
          className="bg-foreground/40"
        />
      </div>
    </>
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
      className={cn(
        "shrink-0 overflow-hidden bg-sidebar text-sidebar-foreground",
        side === "left" ? "border-r" : "order-last border-l",
        className,
      )}
      {...props}
    >
      <div
        data-slot="gooseui-sidebar-panel"
        className="flex h-full min-h-0 flex-col overflow-hidden"
      >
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
  const cls = cn(
    "relative size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-sm hover:bg-accent hover:text-accent-foreground has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 [&_svg]:size-4",
    className,
  )
  const icon = children ?? <PanelLeft aria-hidden="true" />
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
          className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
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
          className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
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
      className={cn(
        "relative flex min-w-0 flex-1 flex-col overflow-auto bg-background",
        className,
      )}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="gooseui-sidebar-header"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="gooseui-sidebar-footer"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="gooseui-sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden",
        className,
      )}
      {...props}
    />
  )
}

function SidebarSeparator({ className, ...props }: React.ComponentProps<"hr">) {
  return (
    <hr
      data-slot="gooseui-sidebar-separator"
      className={cn("mx-2 w-auto border-sidebar-border", className)}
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
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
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
      className={cn(
        "flex h-8 shrink-0 cursor-pointer list-none select-none items-center gap-1 rounded-md px-2 text-xs font-medium text-sidebar-foreground/70 outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        className,
      )}
      {...props}
    >
      <span className="flex-1 truncate">{children}</span>
      <ChevronRight
        data-slot="gooseui-sidebar-chevron"
        aria-hidden="true"
        className="size-4 shrink-0"
      />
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
      className={cn("w-full text-sm", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="gooseui-sidebar-menu"
      className={cn("flex w-full min-w-0 flex-col gap-1", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="gooseui-sidebar-menu-item"
      className={cn("relative", className)}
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
      className={cn(
        "flex h-8 w-full cursor-pointer items-center gap-2 overflow-hidden rounded-md px-2 text-left text-sm outline-hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring data-[active]:bg-sidebar-accent data-[active]:font-medium data-[active]:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    >
      {asChild ? (
        children
      ) : (
        <>
          {icon}
          <span data-slot="gooseui-sidebar-menu-label" className="truncate">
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
      className={cn(
        "mx-3.5 flex min-w-0 flex-col gap-1 border-l border-sidebar-border px-2.5 py-0.5",
        className,
      )}
      {...props}
    />
  )
}

/** Count or status on the right of a menu item. Put it in SidebarMenuItem after the button. Hidden in the icon rail */
function SidebarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="gooseui-sidebar-hide-collapsed"
      className={cn(
        "pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded-md bg-sidebar-accent px-1.5 text-xs font-medium tabular-nums",
        className,
      )}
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
