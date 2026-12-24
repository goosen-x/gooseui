import { Check } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import {
  SignupForm,
  type SignupFormProps,
} from "@/registry/gooseui/blocks/contacts/signup-form"

export type HeroSignupProps = {
  eyebrow?: ReactNode
  title?: ReactNode
  description?: ReactNode
  /** Label, button, consent and the address that receives the e-mail */
  signup?: SignupFormProps
  /** Short facts under the form */
  facts?: string[]
  /** `null` leaves the text alone */
  image?: { src: string; alt: string } | null
  className?: string
}

/** First screen with one e-mail field instead of buttons. */
export function HeroSignup({
  eyebrow,
  title = "Clay classes for beginners",
  description = "Leave your e-mail and we will write when new dates open.",
  signup = { submit: "Tell me first" },
  facts = ["Two letters a month", "Unsubscribe in one click"],
  image = {
    src: "/blocks/presets/pottery/hands.webp",
    alt: "Hands shaping a bowl on a potter's wheel",
  },
  className,
}: HeroSignupProps = {}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn("@container", className)}>
      <div
        className={cn(
          "mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 @3xl:gap-16 @3xl:py-20",
          image && "@3xl:grid-cols-[6fr_5fr]",
        )}
      >
        <div>
          {eyebrow && <p className="mb-5 font-medium">{eyebrow}</p>}
          <h1
            id={id}
            className="text-[clamp(2.5rem,5.4cqi,4.25rem)] leading-none font-semibold tracking-tight text-balance wrap-anywhere"
          >
            {title}
          </h1>
          {description && (
            <p className="mt-6 max-w-[44ch] text-lg text-pretty text-muted-foreground @3xl:text-xl">
              {description}
            </p>
          )}
          <SignupForm {...signup} className="mt-8 max-w-lg" />
          {facts.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {facts.map((fact) => (
                <li key={fact} className="flex gap-2">
                  <Check
                    aria-hidden="true"
                    className="size-5 shrink-0 text-primary"
                  />
                  {fact}
                </li>
              ))}
            </ul>
          )}
        </div>
        {image && (
          <img
            src={image.src}
            alt={image.alt}
            fetchPriority="high"
            className="aspect-[4/3] w-full rounded-xl object-cover @3xl:aspect-[4/5] @3xl:max-h-[38rem]"
          />
        )}
      </div>
    </section>
  )
}
