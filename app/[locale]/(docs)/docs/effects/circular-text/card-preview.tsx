import { CircularText } from "@/registry/gooseui/effects/circular-text"

export default function CardPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <CircularText text="Round and round " size={120} duration={14} />
    </div>
  )
}
