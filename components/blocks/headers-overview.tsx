"use client"

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import type { HeaderFrameSize } from "@/lib/blocks/header-sources"
import { Button } from "@/registry/gooseui/ui/button"

const DESKTOP_WIDTH = 1440
const MOBILE_WIDTH = 390
const MOBILE_EXPANDED = 720
/** Room under the closed header so its shadow and border stay visible */
const GAP = 16

interface ExpandAll {
  expanded: boolean
  /** Bumped on every "expand all" click so frames follow it even after their own toggles */
  version: number
}

const ExpandAllContext = createContext<ExpandAll>({
  expanded: false,
  version: 0,
})

interface HeadersOverviewProps {
  labels: { expandAll: string; collapseAll: string }
  children: ReactNode
}

export function HeadersOverview({ labels, children }: HeadersOverviewProps) {
  const [state, setState] = useState<ExpandAll>({
    expanded: false,
    version: 0,
  })

  return (
    <ExpandAllContext.Provider value={state}>
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          className="cursor-pointer"
          aria-pressed={state.expanded}
          onClick={() =>
            setState((s) => ({ expanded: !s.expanded, version: s.version + 1 }))
          }
        >
          {state.expanded ? labels.collapseAll : labels.expandAll}
        </Button>
      </div>
      {children}
    </ExpandAllContext.Provider>
  )
}

/** Scale that fits `width` px of content into the element's current width */
function useFitScale(width: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(Math.min(1, el.clientWidth / width))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [width])

  return [ref, scale] as const
}

interface HeaderFramesProps {
  blockId: string
  name: string
  size: HeaderFrameSize
  labels: { more: string; less: string; desktop: string; mobile: string }
}

export function HeaderFrames({
  blockId,
  name,
  size,
  labels,
}: HeaderFramesProps) {
  const all = useContext(ExpandAllContext)
  const [open, setOpen] = useState(all.expanded)
  const [desktopRef, desktopScale] = useFitScale(DESKTOP_WIDTH)
  const [mobileRef, mobileScale] = useFitScale(MOBILE_WIDTH)

  useEffect(() => {
    if (all.version > 0) setOpen(all.expanded)
  }, [all.version])

  const [compactDesktop, compactMobile] = size.compact
  const desktopFull = Math.max(size.expanded, compactDesktop + GAP)
  const desktopHeight = open ? desktopFull : compactDesktop + GAP
  const mobileHeight = open ? MOBILE_EXPANDED : compactMobile + GAP
  const src = `/blocks/preview/${blockId}`

  return (
    <div className="space-y-3">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_392px]">
        <div
          ref={desktopRef}
          className="relative overflow-hidden rounded-lg border bg-background transition-[height] duration-300 motion-reduce:transition-none"
          style={{ height: Math.ceil(desktopHeight * desktopScale) }}
        >
          <iframe
            title={`${name}, ${labels.desktop}`}
            src={src}
            loading="lazy"
            className="absolute top-0 left-0 border-0"
            style={{
              width: DESKTOP_WIDTH,
              height: desktopFull,
              transform: `scale(${desktopScale})`,
              transformOrigin: "0 0",
            }}
          />
        </div>
        <div
          ref={mobileRef}
          className="relative w-full max-w-[392px] overflow-hidden rounded-lg border bg-background transition-[height] duration-300 motion-reduce:transition-none"
          style={{ height: Math.ceil(mobileHeight * mobileScale) }}
        >
          <iframe
            title={`${name}, ${labels.mobile}`}
            src={src}
            loading="lazy"
            className="absolute top-0 left-0 border-0"
            style={{
              width: MOBILE_WIDTH,
              height: MOBILE_EXPANDED,
              transform: `scale(${mobileScale})`,
              transformOrigin: "0 0",
            }}
          />
        </div>
      </div>
      <Button
        variant="secondary"
        size="sm"
        className="cursor-pointer"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? labels.less : labels.more}
      </Button>
    </div>
  )
}
