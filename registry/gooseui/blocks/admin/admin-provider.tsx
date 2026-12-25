"use client"

import * as React from "react"
import type { Roles } from "@/registry/gooseui/lib/admin-core"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/registry/gooseui/ui/alert-dialog"
import { Button } from "@/registry/gooseui/ui/button"
import { type AdminLabels, adminLabels } from "./admin-labels"

type AdminContext = {
  roles: Roles
  locale: string
  timeZone?: string
  labels: AdminLabels
  /** Opens a page of the admin. Asks first when there are unsaved changes, unless they were just `saved` */
  navigate: (href: string, options?: { saved?: boolean }) => void
  /** Leaves in another way, for example signs out. Asks first when there are unsaved changes */
  leave: (go: () => void) => void
  /** Keeps the person on the page until the changes are saved or dropped */
  guard: (id: string, dirty: boolean) => void
}

const Context = React.createContext<AdminContext | null>(null)

export function useAdmin() {
  const context = React.useContext(Context)
  if (!context) throw new Error("Admin blocks must be inside AdminProvider")
  return context
}

/** Warns before leaving the page while `dirty` is true */
export function useUnsavedChanges(dirty: boolean) {
  const { guard } = useAdmin()
  const id = React.useId()
  React.useEffect(() => {
    guard(id, dirty)
    return () => guard(id, false)
  }, [guard, id, dirty])
}

export type AdminProviderProps = {
  /** Roles of the person who is signed in */
  roles: Roles
  /** Language of dates and numbers, BCP 47 */
  locale?: string
  /** Time zone of the dates. Set it, or the server and the browser may disagree */
  timeZone?: string
  labels?: Partial<AdminLabels>
  /** Client navigation of the framework. Default: a normal page load */
  onNavigate?: (href: string) => void
  /** Links under this path open through `onNavigate`, for example "/admin/" */
  basePath?: string
  children: React.ReactNode
}

/** The browser API for leaving through the back button. Not in every browser yet */
type NavigateEvent = Event & {
  navigationType: string
  destination: { key: string }
}
type Navigation = EventTarget & { traverseTo: (key: string) => unknown }

/**
 * Settings shared by the admin blocks: roles, language and texts. Also opens
 * plain links through the framework and asks before unsaved changes are lost.
 */
export function AdminProvider({
  roles: rolesProp,
  locale = "en-US",
  timeZone,
  labels: labelsProp,
  onNavigate,
  basePath = "/admin/",
  children,
}: AdminProviderProps) {
  // A list written in place is new on every render, its content rarely is
  const [roles, setRoles] = React.useState(rolesProp)
  if (roles.join() !== rolesProp.join()) setRoles(rolesProp)
  const labels = React.useMemo(
    () => ({ ...adminLabels, ...labelsProp }),
    [labelsProp],
  )
  const dirty = React.useRef(new Set<string>())
  const [leaving, setLeaving] = React.useState<(() => void) | null>(null)
  const open = React.useRef(onNavigate)
  React.useEffect(() => {
    open.current = onNavigate
  })

  const guard = React.useCallback((id: string, on: boolean) => {
    if (on) dirty.current.add(id)
    else dirty.current.delete(id)
  }, [])
  const leave = React.useCallback((go: () => void) => {
    if (dirty.current.size) setLeaving(() => go)
    else go()
  }, [])
  const navigate = React.useCallback<AdminContext["navigate"]>(
    (href, options) => {
      const go = () =>
        open.current ? open.current(href) : window.location.assign(href)
      if (options?.saved) go()
      else leave(go)
    },
    [leave],
  )

  React.useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return
      const link = (event.target as Element | null)?.closest?.("a")
      if (!link?.href || link.hasAttribute("download")) return
      if (link.target && link.target !== "_self") return
      const url = new URL(link.href)
      const here = window.location
      if (url.origin !== here.origin || !url.pathname.startsWith(basePath))
        return
      // An anchor on this very page is not navigation
      if (url.hash && url.pathname + url.search === here.pathname + here.search)
        return
      event.preventDefault()
      navigate(url.pathname + url.search + url.hash)
    }
    const onUnload = (event: BeforeUnloadEvent) => {
      if (dirty.current.size) event.preventDefault()
    }
    const navigation = (window as unknown as { navigation?: Navigation })
      .navigation
    const onTraverse = (event: Event) => {
      const { navigationType, destination } = event as NavigateEvent
      if (navigationType !== "traverse") return
      if (!dirty.current.size || !event.cancelable) return
      event.preventDefault()
      setLeaving(() => () => navigation?.traverseTo(destination.key))
    }
    document.addEventListener("click", onClick)
    window.addEventListener("beforeunload", onUnload)
    navigation?.addEventListener("navigate", onTraverse)
    return () => {
      document.removeEventListener("click", onClick)
      window.removeEventListener("beforeunload", onUnload)
      navigation?.removeEventListener("navigate", onTraverse)
    }
  }, [basePath, navigate])

  const value = React.useMemo(
    () => ({ roles, locale, timeZone, labels, navigate, leave, guard }),
    [roles, locale, timeZone, labels, navigate, leave, guard],
  )

  return (
    <Context.Provider value={value}>
      {children}
      <AlertDialog
        open={leaving !== null}
        onOpenChange={(next) => {
          if (!next) setLeaving(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{labels.leaveTitle}</AlertDialogTitle>
            <AlertDialogDescription>{labels.leaveText}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setLeaving(null)}
            >
              {labels.stay}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                dirty.current.clear()
                setLeaving(null)
                leaving?.()
              }}
            >
              {labels.leave}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Context.Provider>
  )
}
