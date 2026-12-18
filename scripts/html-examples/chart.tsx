import { Chart } from "@/registry/gooseui/ui/chart"

export default function Example() {
  return (
    <Chart
      type="line"
      title="Visitors per month"
      categories={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]}
      series={[
        { name: "Desktop", values: [186, 305, 237, 273, 209, 314] },
        { name: "Mobile", values: [80, 200, 120, 190, 130, 140] },
      ]}
    />
  )
}
