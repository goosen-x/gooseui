import { DatePicker } from "@/registry/gooseui/ui/date-picker"

// A range in one trigger ("Dec 10, 2026 – Dec 16, 2026") is cut off in both
// card sizes (the preview area is about 172 and 240px wide), so the period is
// shown as two whole dates in compact triggers (the className on the wrapper
// sizes the trigger inside), one per row.
export default function CardPreview() {
  return (
    <div
      aria-hidden="true"
      className="grid w-full max-w-[13rem] grid-cols-[auto_1fr] items-center gap-x-2 gap-y-1.5 text-xs [&_[data-date-picker-trigger]]:h-7 [&_[data-date-picker-trigger]]:gap-1.5 [&_[data-date-picker-trigger]]:px-2 [&_[data-date-picker-trigger]]:text-xs [&_[data-date-picker-trigger]_svg]:size-3.5"
    >
      <p className="col-span-2 font-medium">Report period</p>
      <span className="text-muted-foreground">From</span>
      <DatePicker
        defaultValue="2026-12-10"
        defaultMonth="2026-12"
        className="w-full"
      />
      <span className="text-muted-foreground">To</span>
      <DatePicker
        defaultValue="2026-12-16"
        defaultMonth="2026-12"
        className="w-full"
      />
    </div>
  )
}
