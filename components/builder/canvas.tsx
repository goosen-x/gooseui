"use client"
import { useEffect, useLayoutEffect, useState } from "react"
import { createCore, localCatalog } from "@/lib/builder/core"
import s from "./editor.module.css"
import type { FrameState } from "./preview"
import { SiteRenderer } from "./site-renderer"

const core = createCore(localCatalog)
function send(type: string, id?: string) {
  if (window.parent !== window)
    window.parent.postMessage({ type, id }, location.origin)
}

export function Canvas() {
  const [state, set] = useState<FrameState>()
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (
        event.origin !== location.origin ||
        event.source !== window.parent ||
        window === window.parent
      )
        return
      if (event.data?.type === "builder-ping") send("builder-ready")
      if (event.data?.type !== "builder-state") return
      const next = event.data.state as FrameState
      const doc = core.parseProject(next.doc)
      // A preview never sends an enquiry to a real endpoint.
      for (const section of doc.pages[0].sections) {
        const content = doc.content[section.contentId] as {
          delivery?: unknown
          signup?: { delivery: unknown }
        }
        if (content.delivery) content.delivery = "demo"
        if (content.signup) content.signup.delivery = "demo"
      }
      set({ ...next, doc })
    }
    window.addEventListener("message", receive)
    send("builder-ready")
    return () => window.removeEventListener("message", receive)
  }, [])
  const selected = state?.selected
  const interactive = state?.interactive
  const top = state?.doc.pages[0].sections[0].id
  useLayoutEffect(() => {
    if (!selected || interactive) return
    const target = document.getElementById(selected)
    const current =
      selected === top
        ? (target?.querySelector("header") ?? target?.firstElementChild)
        : target
    current?.setAttribute("data-editing", "")
    if (selected === top) window.scrollTo({ top: 0, behavior: "instant" })
    else if (current)
      current.scrollIntoView({ block: "nearest", behavior: "instant" })
    return () => current?.removeAttribute("data-editing")
  }, [
    selected,
    interactive,
    top,
    state?.doc.pages[0].sections.map((s) => s.id).join("/"),
  ])
  if (!state) return null
  const { doc } = state
  return (
    <div
      className={s.siteView}
      data-mode={interactive ? "preview" : "edit"}
      onSubmitCapture={(event) => {
        // A header search uses native GET even when delivery is disabled.
        event.preventDefault()
        if (!interactive) event.stopPropagation()
      }}
      onAuxClickCapture={(event) => {
        if ((event.target as Element).closest("a")) event.preventDefault()
      }}
      onClickCapture={(event) => {
        const target = event.target as Element
        if (interactive) {
          const link = target.closest("a")
          if (link && !link.getAttribute("href")?.startsWith("#"))
            event.preventDefault()
          return
        }
        event.preventDefault()
        event.stopPropagation()
        const section = doc.pages[0].sections
          .slice(1)
          .find((s) => document.getElementById(s.id)?.contains(target))
        send("builder-select", section?.id ?? top)
      }}
    >
      <SiteRenderer
        key={interactive ? "preview" : "edit"}
        document={doc}
        path={doc.pages[0].path}
      />
    </div>
  )
}
