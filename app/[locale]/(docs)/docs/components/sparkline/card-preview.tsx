import { Sparkline } from "@/registry/gooseui/ui/sparkline"

const points = [31, 34, 33, 38, 42, 36, 40, 47].map((value, i) => ({
  label: `Day ${i + 1}`,
  value,
}))

export default function CardPreview() {
  return (
    <div className="grid w-full max-w-48 gap-4">
      <Sparkline label="Visits" points={points} />
      <Sparkline label="Orders" points={points} tone="success" fill />
    </div>
  )
}
