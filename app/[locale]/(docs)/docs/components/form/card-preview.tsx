import { Button } from "@/registry/gooseui/ui/button"
import { Field, FieldLabel } from "@/registry/gooseui/ui/field"
import { Form, FormActions } from "@/registry/gooseui/ui/form"
import { Input } from "@/registry/gooseui/ui/input"

export default function CardPreview() {
  return (
    <div
      className="flex size-full min-w-0 items-center justify-center"
      aria-hidden="true"
    >
      <Form className="w-full min-w-0 max-w-50 gap-2" noValidate>
        <Field className="gap-1">
          <FieldLabel htmlFor="form-card-email" className="text-xs">
            Email
          </FieldLabel>
          <Input
            id="form-card-email"
            tabIndex={-1}
            readOnly
            placeholder="name@example.com"
            className="h-7 text-xs"
          />
        </Field>
        <FormActions>
          <Button type="button" tabIndex={-1} size="sm" className="h-7 text-xs">
            Send
          </Button>
        </FormActions>
      </Form>
    </div>
  )
}
