import { AspectRatio } from "@/registry/gooseui/ui/aspect-ratio"

export default function Example() {
  return (
    <AspectRatio ratio={16 / 9} className="rounded-lg">
      <img src="https://gooseui.pro/demo/video-hover-preview/mountains.webp" alt="Mountains at dawn" />
    </AspectRatio>
  )
}
