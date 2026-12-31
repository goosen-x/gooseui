import { StatCard } from "@/registry/gooseui/ui/stat-card"

export default function CardPreview() {
  return (
    <StatCard
      className="w-44 gap-0 p-3"
      label="Orders this week"
      value={1284}
      change={12}
      description="vs last week"
    />
  )
}
