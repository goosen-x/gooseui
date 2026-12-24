"use client"

import { type ReactNode, useId, useState } from "react"
import { cn } from "@/lib/utils"
import { useRequest } from "@/registry/gooseui/blocks/contacts/use-request"
import { Button } from "@/registry/gooseui/ui/button"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import { Field, FieldLabel } from "@/registry/gooseui/ui/field"
import { Input } from "@/registry/gooseui/ui/input"
import {
  PhoneInput,
  type PhoneInputLabels,
} from "@/registry/gooseui/ui/phone-input"
import { Textarea } from "@/registry/gooseui/ui/textarea"

/** Labels of the fields. A field without a label is not shown. */
export type RequestFields = {
  name?: string
  phone?: string
  email?: string
  topic?: string
  message?: string
}
export type RequestFormProps = {
  fields?: RequestFields
  submit?: string
  /** Shown with a required checkbox */
  consent?: ReactNode
  /** Receives the fields by POST. Without it the form only checks them */
  endpoint?: string
  /** Controlled value of the topic field, for example a chosen plan */
  topic?: string
  onTopicChange?: (value: string) => void
  /** Country of the phone field */
  country?: string
  locale?: string
  phoneLabels?: Partial<PhoneInputLabels>
  labels?: Partial<typeof defaultLabels>
  className?: string
}

const defaultLabels = {
  sending: "Sending…",
  sent: "Thank you. We will call you back.",
  failed: "The request was not sent. Try again or call us.",
  demo: "This is a demo. The request is not sent.",
  checked: "The fields are valid. Sending is off in the demo.",
}

/** Fields, consent and the answer of the server. The layout is up to the block. */
export function RequestForm({
  fields = { name: "Name", phone: "Phone", message: "Comment" },
  submit = "Send",
  consent,
  endpoint,
  topic,
  onTopicChange,
  country = "US",
  locale,
  phoneLabels,
  labels,
  className,
}: RequestFormProps = {}) {
  const id = useId()
  const [ownTopic, setOwnTopic] = useState("")
  // A new key clears the phone field, which keeps its own state.
  const [round, setRound] = useState(0)
  const { status, form } = useRequest(endpoint, () => {
    setRound((value) => value + 1)
    setOwnTopic("")
    onTopicChange?.("")
  })
  const t = { ...defaultLabels, ...labels }
  const message = { idle: "", ...t }[status]

  return (
    <form
      {...form}
      className={cn(
        "grid content-start gap-5 rounded-xl border bg-card p-6 text-card-foreground @3xl:p-8",
        className,
      )}
    >
      {fields.name && (
        <Field>
          <FieldLabel htmlFor={`${id}name`}>{fields.name}</FieldLabel>
          <Input id={`${id}name`} name="name" autoComplete="name" />
        </Field>
      )}
      {fields.phone && (
        <Field>
          <FieldLabel htmlFor={`${id}phone`}>{fields.phone}</FieldLabel>
          <PhoneInput
            key={round}
            id={`${id}phone`}
            name="phone"
            required
            locale={locale}
            labels={phoneLabels}
            defaultCountry={country}
          />
        </Field>
      )}
      {fields.email && (
        <Field>
          <FieldLabel htmlFor={`${id}email`}>{fields.email}</FieldLabel>
          <Input
            id={`${id}email`}
            name="email"
            type="email"
            autoComplete="email"
            required={!fields.phone}
          />
        </Field>
      )}
      {fields.topic && (
        <Field>
          <FieldLabel htmlFor={`${id}topic`}>{fields.topic}</FieldLabel>
          <Input
            id={`${id}topic`}
            name="topic"
            value={topic ?? ownTopic}
            onChange={(event) => {
              setOwnTopic(event.target.value)
              onTopicChange?.(event.target.value)
            }}
          />
        </Field>
      )}
      {fields.message && (
        <Field>
          <FieldLabel htmlFor={`${id}message`}>{fields.message}</FieldLabel>
          <Textarea id={`${id}message`} name="message" rows={3} />
        </Field>
      )}
      {consent && (
        <div className="flex items-start gap-3 text-sm">
          <Checkbox
            id={`${id}consent`}
            name="consent"
            required
            size="sm"
            className="mt-0.5"
            aria-labelledby={`${id}consent-text`}
          />
          <label htmlFor={`${id}consent`} id={`${id}consent-text`}>
            {consent}
          </label>
        </div>
      )}
      <Button
        type="submit"
        size="lg"
        aria-disabled={status === "sending" || undefined}
      >
        {status === "sending" ? t.sending : submit}
      </Button>
      <p
        role="status"
        className={cn(
          "text-sm empty:hidden",
          status === "failed" && "font-medium text-destructive",
        )}
      >
        {message}
      </p>
      {!endpoint && status === "idle" && (
        <p className="text-sm text-muted-foreground">{t.demo}</p>
      )}
    </form>
  )
}
