"use client"

import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { useRequest } from "@/registry/gooseui/blocks/contacts/use-request"
import { Button } from "@/registry/gooseui/ui/button"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import { Input } from "@/registry/gooseui/ui/input"

export type SignupFormProps = {
  label?: string
  submit?: string
  /** Shown with a required checkbox */
  consent?: ReactNode
  /** Receives `email` by POST. Without it the form only checks the field */
  endpoint?: string
  labels?: Partial<typeof defaultLabels>
  className?: string
}

const defaultLabels = {
  sending: "Sending…",
  sent: "Thank you. We will write to you.",
  failed: "The address was not sent. Try again.",
  demo: "This is a demo. The address is not sent.",
  checked: "The address is valid. Sending is off in the demo.",
}

/** One e-mail field with a button. */
export function SignupForm({
  label = "E-mail",
  submit = "Subscribe",
  consent,
  endpoint,
  labels,
  className,
}: SignupFormProps = {}) {
  const id = useId()
  const { status, form } = useRequest(endpoint)
  const t = { ...defaultLabels, ...labels }
  const message = { idle: endpoint ? "" : t.demo, ...t }[status]
  return (
    <form {...form} className={cn("@container", className)}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <div className="grid gap-3 @sm:grid-cols-[1fr_auto]">
        <Input
          id={id}
          name="email"
          type="email"
          autoComplete="email"
          required
          className="h-10 bg-background"
        />
        <Button
          type="submit"
          size="lg"
          aria-disabled={status === "sending" || undefined}
        >
          {status === "sending" ? t.sending : submit}
        </Button>
      </div>
      {consent && (
        <div className="mt-4 flex items-start gap-3 text-sm">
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
      <p
        role="status"
        className={cn(
          "mt-3 text-sm empty:hidden",
          status === "idle" && "text-foreground/75",
          status === "failed" && "font-medium text-destructive",
        )}
      >
        {message}
      </p>
    </form>
  )
}
