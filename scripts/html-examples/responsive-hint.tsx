import { ResponsiveHint } from "@/registry/gooseui/ui/responsive-hint"

export default function Price() {
  return (
    <span className="flex items-center gap-1.5">
      Shipping
      <ResponsiveHint title="How shipping is calculated">
        The price depends on parcel weight and distance.
      </ResponsiveHint>
    </span>
  )
}
