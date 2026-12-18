import { Switch } from "@/registry/gooseui/ui/switch"

const days = [
  { day: "Mon", hours: "09:00 – 17:00" },
  { day: "Tue", hours: "09:00 – 17:00" },
  { day: "Sat", hours: null },
]

export default function CardPreview() {
  return (
    <div
      className="w-full max-w-48 divide-y rounded-lg border bg-card px-2 text-card-foreground shadow-xs"
      inert
      aria-hidden="true"
    >
      {days.map(({ day, hours }) => (
        <div
          key={day}
          className="flex items-center gap-1.5 py-1.5 text-[.625rem]"
        >
          <Switch
            defaultChecked={hours !== null}
            size="sm"
            tabIndex={-1}
            aria-label={day}
          />
          <span className="font-medium">{day}</span>
          <span className="ml-auto whitespace-nowrap text-muted-foreground tabular-nums">
            {hours ?? "Closed"}
          </span>
        </div>
      ))}
    </div>
  )
}
