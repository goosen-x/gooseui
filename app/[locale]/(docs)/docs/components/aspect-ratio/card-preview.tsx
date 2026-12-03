import { AspectRatio } from "@/registry/gooseui/ui/aspect-ratio"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center gap-2 p-4"
      aria-hidden="true"
    >
      <div className="w-3/5">
        <AspectRatio ratio="16/9" className="rounded-md">
          <img src="/demo/story-player/peaks.webp" alt="" />
        </AspectRatio>
      </div>
      <div className="w-1/5">
        <AspectRatio ratio={1} className="rounded-md">
          <img src="/demo/story-player/valley.webp" alt="" />
        </AspectRatio>
      </div>
    </div>
  )
}
