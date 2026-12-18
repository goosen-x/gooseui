import { StatCounter } from "@/registry/gooseui/ui/stat-counter"

export default function Example() {
  return (
    <div className="text-center">
      <StatCounter value={12480} suffix="+" className="text-4xl font-bold" />
      {/* or follow the scroll of the nearest scroll container: */}
      {/* <StatCounter trigger="scroll" value={12480} /> */}
      <p className="text-sm text-muted-foreground">Active users</p>
    </div>
  )
}
