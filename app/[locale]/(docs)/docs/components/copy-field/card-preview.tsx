import { CopyField } from "@/registry/gooseui/ui/copy-field"

const fields = [
  { label: "Email", value: "sam@ui.dev" },
  { label: "Order", value: "ORD-2048", mono: true },
  { label: "Key", value: "key_7f3k", mono: true },
]

export default function CardPreview() {
  return (
    <div className="w-full max-w-48 space-y-1 rounded-lg border bg-background px-1.5 py-1.5">
      {fields.map((field) => (
        <CopyField
          key={field.label}
          {...field}
          labelClassName="w-7"
          className="gap-1.5 text-[.625rem] [&>div]:py-0.5 [&>div]:pr-0.5 [&>div]:pl-1.5 [&_[data-slot=copy-button]]:size-5"
        />
      ))}
    </div>
  )
}
