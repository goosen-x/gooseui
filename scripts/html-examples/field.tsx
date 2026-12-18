import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/gooseui/ui/field"
import { Input } from "@/registry/gooseui/ui/input"

export default function Example() {
  return (
    <Field>
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input id="email" type="email" required aria-describedby="email-hint" />
      <FieldDescription id="email-hint">We send the receipt here.</FieldDescription>
      <FieldError>Enter a valid email</FieldError>
    </Field>
  )
}
