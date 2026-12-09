"use client"

import * as React from "react"
import { PhoneInput, type PhoneValueMeta } from "./phone-input"

export default function PhoneInputDemo() {
  const [phone, setPhone] = React.useState("+14155550123")
  const [meta, setMeta] = React.useState<PhoneValueMeta | null>(null)
  const [sent, setSent] = React.useState(false)
  const valid = meta ? meta.isValid : true

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-10">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSent(true)
        }}
        className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-10"
      >
        <div className="mb-6 flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </span>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Request a callback
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A product specialist will call you within one business day.
            </p>
          </div>
        </div>

        <label htmlFor="callback-phone" className="mb-2 block text-sm font-medium">
          Phone number
        </label>
        <PhoneInput
          id="callback-phone"
          name="phone"
          size="lg"
          required
          value={phone}
          onValueChange={(next, info) => {
            setPhone(next)
            setMeta(info)
            setSent(false)
          }}
          preferredCountries={["US", "GB", "DE", "FR"]}
        />

        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted p-4 text-sm">
          <div className="min-w-0">
            <dt className="text-muted-foreground">Stored as E.164</dt>
            <dd className="mt-0.5 truncate font-mono tabular-nums">
              {phone || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Status</dt>
            <dd
              className={
                valid && phone
                  ? "mt-0.5 font-medium text-primary"
                  : "mt-0.5 font-medium text-muted-foreground"
              }
            >
              {!phone ? "Empty" : valid ? "Valid number" : "Incomplete"}
            </dd>
          </div>
        </dl>

        <button
          type="submit"
          className="mt-6 h-11 w-full cursor-pointer rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99]"
        >
          {sent ? "We'll call you soon" : "Call me back"}
        </button>
      </form>
    </div>
  )
}
