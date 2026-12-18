import { FloatingLabelInput } from "@/registry/gooseui/ui/floating-label-input"

export default function CardPreview() {
  return (
    <div className="flex size-full min-w-0 flex-col items-center justify-center gap-2">
      <FloatingLabelInput
        label="Full name"
        defaultValue="Alex Morgan"
        readOnly
        tabIndex={-1}
        className="max-w-50"
      />
      <FloatingLabelInput
        label="Email"
        readOnly
        tabIndex={-1}
        className="max-w-50"
      />
    </div>
  )
}
