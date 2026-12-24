import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import {
  SignupForm,
  type SignupFormProps,
} from "@/registry/gooseui/blocks/contacts/signup-form"

export type CtaSignupProps = {
  title?: ReactNode
  description?: ReactNode
  /** Label, button, consent and the address that receives the e-mail */
  signup?: SignupFormProps
  className?: string
}

/** Collects an e-mail for a newsletter or a launch. */
export function CtaSignup({
  title = "New beans every month",
  description = "One letter with what we roast and how to brew it.",
  signup,
  className,
}: CtaSignupProps = {}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn("@container", className)}>
      <div className="grid items-center gap-x-16 gap-y-8 rounded-xl bg-primary/8 p-7 @4xl:grid-cols-2 @4xl:p-12">
        <div>
          <h2
            id={id}
            className="mb-6 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
          >
            {title}
          </h2>
          {description && (
            <p className="max-w-[48ch] text-lg text-pretty">{description}</p>
          )}
        </div>
        <SignupForm {...signup} />
      </div>
    </section>
  )
}
