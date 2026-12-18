import { SlideToConfirm } from "@/registry/gooseui/ui/slide-to-confirm"

export default function CardPreview() {
  return (
    <SlideToConfirm className="w-full max-w-60 [zoom:.72]" resetAfter={1200} />
  )
}
