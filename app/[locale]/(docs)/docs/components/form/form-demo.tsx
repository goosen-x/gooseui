"use client"

import type * as React from "react"
import { customToast } from "@/lib/toast"
import { Button } from "@/registry/gooseui/ui/button"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/gooseui/ui/field"
import { Form, FormActions } from "@/registry/gooseui/ui/form"
import { Input } from "@/registry/gooseui/ui/input"

export type FormDemoTexts = {
  name: string
  nameError: string
  email: string
  emailError: string
  handle: string
  handleHint: string
  handleError: string
  terms: string
  termsError: string
  submit: string
  reset: string
  sent: string
}

export function FormDemo({ t }: { t: FormDemoTexts }) {
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    customToast.success(t.sent, { description: String(data.get("email")) })
  }

  return (
    <Form onSubmit={onSubmit} className="max-w-sm">
      <Field>
        <FieldLabel htmlFor="form-name">{t.name}</FieldLabel>
        <Input id="form-name" name="name" required minLength={2} />
        <FieldError>{t.nameError}</FieldError>
      </Field>
      <Field>
        <FieldLabel htmlFor="form-email">{t.email}</FieldLabel>
        <Input id="form-email" name="email" type="email" required />
        <FieldError>{t.emailError}</FieldError>
      </Field>
      <Field>
        <FieldLabel htmlFor="form-handle">{t.handle}</FieldLabel>
        <Input
          id="form-handle"
          name="handle"
          pattern="[a-z0-9_]{3,16}"
          placeholder="goose_ui"
          aria-describedby="form-handle-hint"
        />
        <FieldDescription id="form-handle-hint">
          {t.handleHint}
        </FieldDescription>
        <FieldError>{t.handleError}</FieldError>
      </Field>
      <Field>
        <div className="flex items-center gap-3">
          <Checkbox
            id="form-terms"
            name="terms"
            required
            aria-describedby="form-terms-error"
          />
          <FieldLabel htmlFor="form-terms">{t.terms}</FieldLabel>
        </div>
        <FieldError id="form-terms-error">{t.termsError}</FieldError>
      </Field>
      <FormActions>
        <Button type="submit">{t.submit}</Button>
        <Button type="reset" variant="outline">
          {t.reset}
        </Button>
      </FormActions>
    </Form>
  )
}
