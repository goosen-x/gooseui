"use client"

import { Download, FileText, RotateCcw, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { DemoAvatar } from "@/components/docs/demo-avatar"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/registry/gooseui/ui/attachment"
import { Button } from "@/registry/gooseui/ui/button"

const file = "Project brief\n\nShip an accessible, responsive dashboard.\n"

export function AttachmentDemo({ locale = "en" }: { locale?: string }) {
  const ru = locale === "ru"
  const [removed, setRemoved] = useState(false)
  const removeButton = useRef<HTMLButtonElement>(null)
  const restoreButton = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const card = cardRef.current
    const content = contentRef.current
    if (!card || !content) return
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let previousHeight = content.getBoundingClientRect().height
    let animation: Animation | undefined
    const stop = () => animation?.cancel()
    const observer = new ResizeObserver(() => {
      const nextHeight = content.getBoundingClientRect().height
      if (Math.abs(nextHeight - previousHeight) < 0.1) return
      const styles = getComputedStyle(card)
      const inset = [
        styles.paddingTop,
        styles.paddingBottom,
        styles.borderTopWidth,
        styles.borderBottomWidth,
      ].reduce((sum, value) => sum + Number.parseFloat(value), 0)
      const from =
        animation?.playState === "running"
          ? card.getBoundingClientRect().height
          : previousHeight + inset
      stop()
      if (!reducedMotion.matches) {
        const rem = Number.parseFloat(
          getComputedStyle(document.documentElement).fontSize,
        )
        animation = card.animate(
          [
            { height: `${from / rem}rem` },
            { height: `${(nextHeight + inset) / rem}rem` },
          ],
          { duration: 280, easing: "cubic-bezier(.22,1,.36,1)" },
        )
      }
      previousHeight = nextHeight
    })
    observer.observe(content)
    reducedMotion.addEventListener("change", stop)
    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener("change", stop)
      stop()
    }
  }, [])

  return (
    <div
      ref={cardRef}
      data-attachment-comment
      className="box-border w-full max-w-md overflow-hidden rounded-xl border bg-background p-4"
    >
      <style href="gooseui-attachment-demo-motion" precedence="default">{`
        @keyframes gooseui-attachment-comment{from{opacity:0;translate:0 .5rem}to{opacity:1;translate:0 0}}
        [data-attachment-comment]{animation:gooseui-attachment-comment .4s cubic-bezier(.22,1,.36,1)}
        [data-attachment-restored]{animation:gooseui-attachment-comment .24s ease-out}
        @media(prefers-reduced-motion:reduce){[data-attachment-comment],[data-attachment-restored]{animation:none}}
      `}</style>
      <div ref={contentRef} className="space-y-4">
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-2 font-medium text-foreground">
            <DemoAvatar person="alex-morgan" className="size-7" />
            {ru ? "Алексей" : "Alex"}
          </span>
          <time>10:42</time>
        </div>
        <p className="text-sm leading-relaxed">
          {ru
            ? "Прикрепляю бриф к задаче. В нём требования к дашборду."
            : "Here is the project brief with the dashboard requirements."}
        </p>
        <div className="relative grid">
          {removed && (
            <div
              data-attachment-restored
              className="col-start-1 row-start-1 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed bg-background p-3"
            >
              <span role="status" className="text-sm text-muted-foreground">
                {ru ? "Вложение удалено" : "Attachment removed"}
              </span>
              <Button
                ref={restoreButton}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setRemoved(false)
                  requestAnimationFrame(() =>
                    removeButton.current?.focus({ preventScroll: true }),
                  )
                }}
              >
                <RotateCcw aria-hidden="true" />
                {ru ? "Вернуть файл" : "Restore file"}
              </Button>
            </div>
          )}
          <Attachment
            status="done"
            hidden={removed}
            inert={removed}
            className={
              removed ? "absolute inset-x-0 top-0" : "col-start-1 row-start-1"
            }
          >
            <div className="flex min-w-0 items-center gap-3">
              <AttachmentMedia className="size-10 min-h-10 shrink-0">
                <FileText aria-hidden="true" />
              </AttachmentMedia>
              <AttachmentContent className="flex-1">
                <AttachmentTitle className="truncate" title="project-brief.txt">
                  project-brief.txt
                </AttachmentTitle>
                <AttachmentDescription>
                  TXT · {new TextEncoder().encode(file).length} {ru ? "Б" : "B"}
                </AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions className="shrink-0 gap-0">
                <Button variant="ghost" size="icon" className="size-8" asChild>
                  <a
                    download="project-brief.txt"
                    href={`data:text/plain;charset=utf-8,${encodeURIComponent(file)}`}
                    aria-label={ru ? "Скачать бриф" : "Download brief"}
                  >
                    <Download className="size-4" aria-hidden="true" />
                  </a>
                </Button>
                <AttachmentAction
                  ref={removeButton}
                  className="size-8 border-0 p-0"
                  aria-label={ru ? "Удалить вложение" : "Remove attachment"}
                  onClick={() => {
                    setRemoved(true)
                    requestAnimationFrame(() =>
                      restoreButton.current?.focus({ preventScroll: true }),
                    )
                  }}
                >
                  <X className="size-4" aria-hidden="true" />
                </AttachmentAction>
              </AttachmentActions>
            </div>
          </Attachment>
        </div>
      </div>
    </div>
  )
}
