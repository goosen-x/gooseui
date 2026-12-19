import { BaselineStatusStatic } from "@/registry/gooseui/ui/baseline-status"

// Compact legend for the catalog card: the full labels ("Baseline Widely
// available since 2023") do not fit a 245px card, so the icon carries the
// status and a short label sits next to it.
const ROWS = [
  { status: "widely", label: "Widely", year: "2023" },
  { status: "newly", label: "Newly", year: "2024" },
  { status: "limited", label: "Limited", year: "" },
] as const

export default function CardPreview() {
  return (
    <ul className="grid gap-2 text-xs">
      {ROWS.map((row) => (
        <li key={row.status} className="flex items-center gap-2">
          <BaselineStatusStatic status={row.status} size="sm" iconOnly />
          <span className="font-medium">{row.label}</span>
          {row.year && (
            <span className="text-muted-foreground tabular-nums">
              {row.year}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
