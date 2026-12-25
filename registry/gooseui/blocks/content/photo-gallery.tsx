"use client"

import { type ReactNode, useId, useState } from "react"
import { cn } from "@/lib/utils"
import {
  PhotoViewer,
  type ViewerLabels,
  type ViewerPhoto,
  viewerLabels,
} from "@/registry/gooseui/blocks/content/photo-viewer"

export type PhotoGalleryProps = {
  title?: ReactNode
  description?: ReactNode
  photos?: ViewerPhoto[]
  labels?: Partial<ViewerLabels>
  className?: string
}

const demo: ViewerPhoto[] = ["room", "latte", "machine", "cake", "beans"].map(
  (name, index) => ({
    src: `/blocks/presets/coffee/${name}.webp`,
    alt: [
      "Coffee shop interior",
      "Latte with a pattern on the foam",
      "Espresso machine",
      "Fresh croissants",
      "Roasted coffee beans",
    ][index],
  }),
)

// The mosaic has eight cells on wide screens and always fills them.
const big = "col-span-2 row-span-2"
const wide = "col-span-2"
const spans: Record<number, string[]> = {
  1: ["col-span-2 row-span-2 @3xl:col-span-4"],
  2: [big, big],
  3: [big, "@3xl:col-span-2", "@3xl:col-span-2"],
  4: [big, wide, "", ""],
  5: [big, "", "", "", ""],
}

/** Photo mosaic. Every photo opens in a viewer with arrow keys. */
export function PhotoGallery({
  title = "Inside",
  description,
  photos = demo,
  labels,
  className,
}: PhotoGalleryProps = {}) {
  const id = useId()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const text = { ...viewerLabels, ...labels }
  const visible = photos.slice(0, 5)
  const layout = spans[visible.length] ?? []
  const hidden = photos.length - visible.length
  if (!photos.length) return null
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      {title && (
        <h2
          id={id}
          className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
        >
          {title}
        </h2>
      )}
      {description && (
        <p className="mb-8 max-w-2xl text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      <ul className="grid auto-rows-[38cqi] grid-cols-2 gap-3 @3xl:auto-rows-[20cqi] @3xl:grid-cols-4">
        {visible.map((photo, position) => (
          <li key={photo.src} className={layout[position]}>
            <button
              type="button"
              aria-label={`${text.open}: ${photo.alt}`}
              onClick={(event) => {
                // Safari does not focus a button on click, and the viewer returns focus here.
                event.currentTarget.focus()
                setIndex(position)
                setOpen(true)
              }}
              className="group relative block size-full cursor-pointer overflow-hidden rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <img
                src={photo.src}
                alt=""
                loading="lazy"
                className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
              />
              {hidden > 0 && position === visible.length - 1 && (
                <span className="absolute inset-0 grid place-items-center bg-black/55 text-3xl font-semibold text-white">
                  +{hidden}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <PhotoViewer
        photos={photos}
        index={index}
        onIndexChange={setIndex}
        open={open}
        onOpenChange={setOpen}
        labels={text}
      />
    </section>
  )
}
