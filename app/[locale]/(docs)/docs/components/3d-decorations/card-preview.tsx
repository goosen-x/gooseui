/// <reference types="next/image-types/global" />
import Image from "next/image"
import poster from "./poster.webp"

export default function CardPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-[#ffbe00]">
      <Image
        alt=""
        src={poster}
        unoptimized
        className="h-[88%] w-auto object-contain"
      />
    </div>
  )
}
