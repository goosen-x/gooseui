import {
  type ActivityDay,
  ActivityHeatmap,
} from "@/registry/gooseui/ui/activity-heatmap"

const data: ActivityDay[] = Array.from({ length: 84 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 7, 31) + i * 86_400_000)
  return {
    date: d.toISOString().slice(0, 10),
    count: (i * 7 + (i % 5) * 3) % 11,
  }
})

export default function CardPreview() {
  return (
    <ActivityHeatmap
      data={data}
      from="2026-08-31"
      to="2026-11-22"
      weekStartsOn={1}
      cellSize={9}
      gap={2}
      showWeekdays={false}
      showLegend={false}
      className="w-auto [&_[data-tip]]:hidden"
    />
  )
}
