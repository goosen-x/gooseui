import { Calendar } from "@/registry/gooseui/ui/calendar"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="origin-center scale-[.62]">
        <Calendar
          mode="range"
          defaultMonth="2026-12"
          defaultValue={{ from: "2026-12-10", to: "2026-12-16" }}
          weekStartsOn={1}
        />
      </div>
    </div>
  )
}
