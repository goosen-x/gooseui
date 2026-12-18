import { Sparkles } from "lucide-react"
import { CornerBadge } from "@/registry/gooseui/ui/corner-badge"

export default function Example() {
  return (
    <div className="relative rounded-2xl border bg-card p-6">
      <CornerBadge aria-hidden="true">
        <Sparkles className="size-5" />
      </CornerBadge>
      <h3 className="font-semibold">Starter kit</h3>
    </div>
  )
}
