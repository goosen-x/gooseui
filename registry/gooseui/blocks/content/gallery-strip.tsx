"use client"

import { type ReactNode, useId, useState } from "react"
import { cn } from "@/lib/utils"
import {
  PhotoViewer,
  type ViewerLabels,
  type ViewerPhoto,
  viewerLabels,
} from "@/registry/gooseui/blocks/content/photo-viewer"
import {
  Carousel,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/gooseui/ui/carousel"

export type GalleryStripProps = {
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

/** Photos of one height in a row that scrolls sideways. */
export function GalleryStrip({
  title = "Our works",
  description,
  photos = demo,
  labels,
  className,
}: GalleryStripProps = {}) {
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
      <Carousel aria-label={text.photos}>
        {photos.map((photo, position) => (
          <CarouselItem key={photo.src} size="auto" className="max-w-[85%]">
            <button
              type="button"
              aria-label={`${text.open}: ${photo.alt}`}
              onClick={(event) => {
                // Safari does not focus a button on click, and the viewer returns focus here.
                event.currentTarget.focus()
                setIndex(position)
                setOpen(true)
              }}
              className="block h-72 cursor-pointer overflow-hidden rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset @3xl:h-[26rem]"
            >
              <img
                src={photo.src}
                alt=""
                className="h-full w-auto min-w-44 object-cover"
              />
            </button>
          </CarouselItem>
        ))}
        <CarouselPrevious aria-label={text.previous} />
        <CarouselNext aria-label={text.next} />
      </Carousel>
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
