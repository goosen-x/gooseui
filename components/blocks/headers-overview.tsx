"use client"

import { useElementWidth } from "@/components/blocks/block-frame"

/** Both frames of a row are equally tall. `ratio` keeps the desktop one low on a phone */
const HEIGHT = 480
const FRAMES = {
  desktop: { width: 1440, ratio: 0.72 },
  mobile: { width: 390, ratio: 2 },
}

function Frame({
  src,
  title,
  device,
}: {
  src: string
  title: string
  device: keyof typeof FRAMES
}) {
  const [ref, available] = useElementWidth()
  const { width, ratio } = FRAMES[device]
  const scale = available > 0 ? Math.min(1, available / width) : 1
  const shown = Math.min(HEIGHT, (available || width) * ratio)

  return (
    <div
      ref={ref}
      className="relative w-full overflow-hidden rounded-lg border bg-background"
      style={{ maxWidth: width + 2, height: shown }}
    >
      <iframe
        title={title}
        src={src}
        loading="lazy"
        className="absolute top-0 left-0 border-0"
        style={{
          width,
          height: shown / scale,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
        }}
      />
    </div>
  )
}

/** One header live at desktop and at phone width */
export function HeaderFrames({
  blockId,
  name,
  labels,
}: {
  blockId: string
  name: string
  labels: { desktop: string; mobile: string }
}) {
  const src = `/blocks/preview/${blockId}`

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_392px]">
      <Frame src={src} title={`${name}, ${labels.desktop}`} device="desktop" />
      <Frame src={src} title={`${name}, ${labels.mobile}`} device="mobile" />
    </div>
  )
}
