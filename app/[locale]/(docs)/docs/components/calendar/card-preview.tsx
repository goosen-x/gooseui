import { Calendar } from "@/registry/gooseui/ui/calendar"

export default function CardPreview() {
  return (
    <Calendar
      mode="range"
      defaultMonth="2026-12"
      defaultValue={{ from: "2026-12-10", to: "2026-12-16" }}
      weekStartsOn={1}
      className="p-2 [zoom:.42] [&_table]:border-spacing-y-0 [&_th]:h-7 [&_[data-day]]:h-8"
    />
  )
}
