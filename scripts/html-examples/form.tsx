import { Button } from "@/registry/gooseui/ui/button"
import { Field, FieldError, FieldLabel } from "@/registry/gooseui/ui/field"
import { Form, FormActions } from "@/registry/gooseui/ui/form"
import { Input } from "@/registry/gooseui/ui/input"

/** Без React форма отправляется обычным способом, проверку полей делает браузер. */
export default function Example() {
  return (
    <Form>
      <Field>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input id="email" name="email" type="email" required />
        <FieldError>Enter a valid email</FieldError>
      </Field>
      <FormActions>
        <Button type="submit">Send</Button>
      </FormActions>
    </Form>
  )
}
