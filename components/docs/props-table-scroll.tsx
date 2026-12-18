"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { type ReactNode, useEffect, useRef, useState } from "react"
import { Button } from "@/registry/gooseui/ui/button"

const styles = `
.gooseui-props-scroll{scrollbar-width:thin;scrollbar-color:var(--border) transparent}
.gooseui-props-scroll::-webkit-scrollbar{height:.5rem}
.gooseui-props-scroll::-webkit-scrollbar-thumb{background:var(--border);border-radius:1rem}
`

/** Server-rendered table content with a small client island for mouse scrolling. */
export function PropsTableScroll({
  children,
  label,
  previous,
  next,
}: {
  children: ReactNode
  label: string
  previous: string
  next: string
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: false, end: false })

  useEffect(() => {
    const node = viewport.current
    if (!node) return
    const update = () => {
      const offset = Math.abs(node.scrollLeft)
      const maximum = node.scrollWidth - node.clientWidth
      setEdges({ start: offset > 0.5, end: offset < maximum - 0.5 })
    }
    update()
    node.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(update) : null
    observer?.observe(node)
    if (node.firstElementChild) observer?.observe(node.firstElementChild)
    return () => {
      observer?.disconnect()
      node.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  const scroll = (direction: number) => {
    const node = viewport.current
    if (!node) return
    const rtl = getComputedStyle(node).direction === "rtl" ? -1 : 1
    node.scrollBy({
      left: direction * rtl * node.clientWidth * 0.8,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    })
  }

  return (
    <div className="relative min-w-0 rounded-lg border">
      <style href="gooseui-props-scroll" precedence="default">
        {styles}
      </style>
      <div
        ref={viewport}
        data-slot="props-table-scroll"
        role="region"
        aria-label={label}
        tabIndex={0}
        className="gooseui-props-scroll overflow-x-auto rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {children}
      </div>
      {edges.start && (
        <div className="pointer-events-none absolute inset-y-0 start-0 flex w-12 items-center justify-start rounded-s-lg bg-linear-to-r from-background to-transparent ps-1 rtl:bg-linear-to-l">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="pointer-events-auto size-7 cursor-pointer rounded-full hover:scale-100 active:scale-100"
            aria-label={previous}
            onClick={() => scroll(-1)}
          >
            <ChevronLeft className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      )}
      {edges.end && (
        <div className="pointer-events-none absolute inset-y-0 end-0 flex w-12 items-center justify-end rounded-e-lg bg-linear-to-l from-background to-transparent pe-1 rtl:bg-linear-to-r">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="pointer-events-auto size-7 cursor-pointer rounded-full hover:scale-100 active:scale-100"
            aria-label={next}
            onClick={() => scroll(1)}
          >
            <ChevronRight className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      )}
    </div>
  )
}
