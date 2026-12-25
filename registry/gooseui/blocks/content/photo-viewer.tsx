"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/registry/gooseui/ui/dialog"

export type ViewerPhoto = { src: string; alt: string; caption?: string }
export type ViewerLabels = {
  photos: string
  open: string
  previous: string
  next: string
  counter: string
}
export const viewerLabels: ViewerLabels = {
  photos: "Photos",
  open: "Open photo",
  previous: "Previous photo",
  next: "Next photo",
  counter: "{index} of {count}",
}

/** Full-size photos in a dialog with arrow keys. */
export function PhotoViewer({
  photos,
  index,
  onIndexChange,
  open,
  onOpenChange,
  labels: text,
}: {
  photos: ViewerPhoto[]
  index: number
  onIndexChange: (index: number) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  labels: ViewerLabels
}) {
  const current = photos[index]
  if (!current) return null
  const move = (step: number) =>
    onIndexChange((index + step + photos.length) % photos.length)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[min(72rem,calc(100vw-2rem))] max-w-none gap-3 p-3 sm:max-w-none sm:p-4"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1)
          if (event.key === "ArrowRight") move(1)
        }}
      >
        <DialogTitle className="pe-10 ps-1 text-base">
          {current.caption ?? current.alt}
        </DialogTitle>
        <img
          src={current.src}
          alt={current.alt}
          className="max-h-[72dvh] w-full rounded-lg bg-muted object-contain"
        />
        <div className="flex items-center justify-between gap-3">
          <DialogDescription aria-live="polite" className="ps-1 tabular-nums">
            {text.counter
              .replace("{index}", String(index + 1))
              .replace("{count}", String(photos.length))}
          </DialogDescription>
          {photos.length > 1 && (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={text.previous}
                onClick={() => move(-1)}
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={text.next}
                onClick={() => move(1)}
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
