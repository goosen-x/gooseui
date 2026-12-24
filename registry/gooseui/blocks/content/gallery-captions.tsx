"use client"

import { type ReactNode, useId, useState } from "react"
import { cn } from "@/lib/utils"
import {
  PhotoViewer,
  type ViewerLabels,
  type ViewerPhoto,
  viewerLabels,
} from "@/registry/gooseui/blocks/content/photo-viewer"

export type GalleryCaptionsProps = {
  title?: ReactNode
  description?: ReactNode
  photos?: ViewerPhoto[]
  labels?: Partial<ViewerLabels>
  className?: string
}

const photo = (name: string, alt: string) => ({
  src: `/blocks/presets/pottery/${name}.webp`,
  alt,
  caption: alt,
})
const demo: ViewerPhoto[] = [
  photo("wheel", "First hour at the wheel"),
  photo("hands", "Lifting the walls"),
  photo("glaze", "Vases after glazing"),
  photo("pots", "Pieces after the kiln"),
]

/** Equal photos with captions. All of them are on the page. */
export function GalleryCaptions({
  title = "Our works",
  description,
  photos = demo,
  labels,
  className,
}: GalleryCaptionsProps = {}) {
  const id = useId()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const text = { ...viewerLabels, ...labels }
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
        <p className="mb-10 max-w-2xl text-lg text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      <ul
        className={cn(
          "grid gap-x-5 gap-y-8 @lg:grid-cols-2",
          photos.length > 2 && photos.length !== 4 && "@4xl:grid-cols-3",
        )}
      >
        {photos.map((photo, position) => (
          <li key={photo.src}>
            <figure>
              <button
                type="button"
                aria-label={`${text.open}: ${photo.alt}`}
                onClick={(event) => {
                  // Safari does not focus a button on click, and the viewer returns focus here.
                  event.currentTarget.focus()
                  setIndex(position)
                  setOpen(true)
                }}
                className="group block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <img
                  src={photo.src}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
                />
              </button>
              {photo.caption && (
                <figcaption className="mt-3 text-lg text-pretty">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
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
