import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/registry/gooseui/ui/field"
import { Input } from "@/registry/gooseui/ui/input"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center p-4"
      aria-hidden="true"
    >
      <Field className="max-w-[200px] gap-1.5">
        <FieldLabel htmlFor="field-card-email" className="text-xs">
          Email
        </FieldLabel>
        <Input
          id="field-card-email"
          tabIndex={-1}
          readOnly
          placeholder="name@example.com"
          className="h-8 text-xs"
        />
        <FieldDescription className="text-[10px]">
          We send the receipt here.
        </FieldDescription>
      </Field>
    </div>
  )
}
