import { DatePicker } from "@/registry/gooseui/ui/date-picker"

export default function CardPreview() {
  return (
    <div
      aria-hidden="true"
      className="flex size-full flex-col justify-center gap-3 p-5"
    >
      <p className="text-sm font-medium">Report period</p>
      <DatePicker
        mode="range"
        defaultValue={{ from: "2026-12-10", to: "2026-12-16" }}
        defaultMonth="2026-12"
        className="w-full"
      />
      <p className="text-xs text-muted-foreground">Choose a date or a range.</p>
    </div>
  )
}
