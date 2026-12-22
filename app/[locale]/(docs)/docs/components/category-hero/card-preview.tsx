/// <reference types="next/image-types/global" />
import Image from "next/image"
import poster from "./poster.webp"

export default function CardPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-[#ffbe00]">
      <div className="w-1/2 space-y-3 ps-4" aria-hidden="true">
        <div className="h-3 w-4/5 rounded-full bg-neutral-950" />
        <div className="h-1 w-full rounded-full bg-neutral-900/60" />
        <div className="flex gap-1">
          <span className="h-4 w-12 rounded-full bg-neutral-950" />
          <span className="h-4 w-12 rounded-full border border-neutral-950 bg-white" />
        </div>
      </div>
      <Image
        alt=""
        src={poster}
        unoptimized
        className="h-full w-1/2 object-contain object-top"
      />
    </div>
  )
}
