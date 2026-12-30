"use client"

import { useEffect, useRef, useState } from "react"
import type { SiteDocument } from "@/lib/builder/document"
import s from "./editor.module.css"

export type FrameState = {
  doc: SiteDocument
  selected: string
  interactive: boolean
}
export function Preview({
  state,
  device,
  onSelect,
  ru,
}: {
  state: FrameState
  device: string
  onSelect: (id: string) => void
  ru: boolean
}) {
  const ref = useRef<HTMLIFrameElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [rect, setRect] = useState({ width: 0, height: 0 })
  const [generation, setGeneration] = useState(0)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width) setRect(entry.contentRect)
    })
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    function message(event: MessageEvent) {
      if (
        event.origin !== location.origin ||
        event.source !== ref.current?.contentWindow
      )
        return
      if (event.data?.type === "builder-ready")
        setGeneration((value) => value + 1)
      if (
        event.data?.type === "builder-select" &&
        !state.interactive &&
        state.doc.pages[0].sections.some((s) => s.id === event.data.id)
      )
        onSelect(event.data.id)
    }
    window.addEventListener("message", message)
    return () => window.removeEventListener("message", message)
  }, [state, onSelect])
  useEffect(() => {
    if (generation)
      ref.current?.contentWindow?.postMessage(
        { type: "builder-state", state },
        location.origin,
      )
  }, [generation, state])
  useEffect(() => {
    if (generation) return
    const timer = window.setInterval(() => {
      ref.current?.contentWindow?.postMessage(
        { type: "builder-ping" },
        location.origin,
      )
    }, 250)
    return () => window.clearInterval(timer)
  }, [generation])
  const width = Number(device)
  const scale = Math.min(1, rect.width / width)
  const height = Math.floor(rect.height / (scale || 1))
  return (
    <div className={s.canvas} ref={box}>
      <div
        className={s.viewport}
        style={{ width: width * scale, height: height * scale }}
      >
        <iframe
          ref={ref}
          className={s.frame}
          tabIndex={state.interactive ? 0 : -1}
          src={ru ? "/ru/constructor/preview" : "/constructor/preview"}
          onLoad={() =>
            ref.current?.contentWindow?.postMessage(
              { type: "builder-ping" },
              location.origin,
            )
          }
          title={ru ? "Страница сайта" : "Site preview"}
          style={{ width, height, transform: "scale(" + scale + ")" }}
        />
      </div>
    </div>
  )
}
