import { RadarChart } from "@/registry/gooseui/ui/radar-chart"

const axes = [
  { key: "layout", label: "Layout" },
  { key: "typography", label: "Typography" },
  { key: "accessibility", label: "Accessibility" },
  { key: "performance", label: "Performance" },
  { key: "testing", label: "Testing" },
]

export default function Example() {
  return (
    <RadarChart
      title="Skill profile"
      axes={axes}
      max={10}
      series={[
        { name: "Junior", values: { layout: 7, typography: 5, accessibility: 3, performance: 4, testing: 2 } },
        { name: "Senior", values: { layout: 9, typography: 8, accessibility: 8, performance: 9, testing: 7 } },
      ]}
    />
  )
}
