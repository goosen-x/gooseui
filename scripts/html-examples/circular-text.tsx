import { ArrowUpRight } from "lucide-react"
import { CircularText } from "@/registry/gooseui/effects/circular-text"

export default function Example() {
  return (
    <CircularText text="Discover your dream property · " size={200} textClassName="text-[22px] font-medium">
      <ArrowUpRight aria-hidden="true" />
    </CircularText>
  )
}
