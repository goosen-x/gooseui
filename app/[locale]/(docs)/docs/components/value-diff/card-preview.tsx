import { ValueDiff } from "@/registry/gooseui/ui/value-diff"

export default function CardPreview() {
  return (
    <ValueDiff
      className="max-w-56 text-xs"
      items={[
        {
          id: "price",
          label: "Price",
          kind: "changed",
          before: "$1,250",
          after: "$1,400",
        },
      ]}
    />
  )
}
