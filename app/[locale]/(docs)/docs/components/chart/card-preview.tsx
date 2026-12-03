import { Chart } from "@/registry/gooseui/ui/chart"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center p-3"
      aria-hidden="true"
    >
      <Chart
        type="area"
        categories={["a", "b", "c", "d", "e", "f"]}
        series={[
          { name: "A", values: [186, 305, 237, 273, 209, 314] },
          { name: "B", values: [80, 200, 120, 190, 130, 140] },
        ]}
        showLegend={false}
        duration={0}
        className="max-w-xs"
      />
    </div>
  )
}
