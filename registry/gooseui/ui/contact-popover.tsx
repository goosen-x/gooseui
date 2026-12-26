import { type ComponentProps, type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import {
  ContactPopoverForm,
  type ContactPopoverFormProps,
} from "@/registry/gooseui/ui/contact-popover.client"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/gooseui/ui/popover"

export type {
  ContactConsent,
  ContactField,
  ContactPopoverLabels,
} from "@/registry/gooseui/lib/use-contact-form"

/**
 * A button that opens a short contact form in a popover.
 *
 * Server component. The popover, Escape, a click outside and the position come
 * from the browser (see Popover); the client island checks and sends the form.
 * On narrow screens the same popover turns into a sheet at the bottom that
 * stays above the on-screen keyboard. Without JavaScript the popover opens and
 * the form posts to `endpoint`.
 */

export type ContactPopoverProps = Omit<ContactPopoverFormProps, "id"> & {
  /** Text of the button */
  children?: ReactNode
  variant?: ComponentProps<typeof Button>["variant"]
  size?: ComponentProps<typeof Button>["size"]
  /** Edge of the button the popover is aligned with */
  align?: "start" | "center" | "end"
  className?: string
}

// Not layered: these rules have to win over the placement in Popover, and the
// sheet also over the inline coordinates it sets without anchor positioning.
const STYLES = `
[data-slot=popover-content][data-contact-popover] {
  max-height: calc(100dvh - 1rem);
  overflow-y: auto;
  overscroll-behavior: contain;
}
[data-slot=popover-content][data-contact-popover][data-align=start] { transform-origin: 0 0; }
[data-slot=popover-content][data-contact-popover][data-align=center] { transform-origin: 50% 0; }
[data-slot=popover-content][data-contact-popover][data-align=end] { transform-origin: 100% 0; }
@position-try --contact-popover-fit { max-height: calc(100% - 1rem); }
[data-slot=popover-content][data-contact-popover]:is([data-side=top], [data-side=bottom]) {
  position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --contact-popover-fit;
}
@media (width < 40rem) {
  [data-slot=popover-content][data-contact-popover][data-side][data-align] {
    position: fixed !important;
    inset: auto 0 var(--contact-keyboard, 0px) !important;
    margin: 0 !important;
    position-area: none;
    position-try-fallbacks: none;
    position-visibility: always;
    justify-self: stretch;
    width: 100%;
    max-width: none;
    max-height: calc(var(--contact-visible, 100dvh) - 1.5rem);
    padding-bottom: max(1.25rem, env(safe-area-inset-bottom));
    border-width: 1px 0 0;
    border-radius: 1rem 1rem 0 0;
    opacity: 1;
    scale: 1;
    translate: 0 100%;
    transition: translate .3s cubic-bezier(.32, .72, 0, 1), bottom .2s ease-out, display .3s allow-discrete, overlay .3s allow-discrete;
  }
  [data-slot=popover-content][data-contact-popover][data-side][data-align]:popover-open { translate: 0 0; }
  [data-contact-popover]::backdrop {
    background: rgb(0 0 0 / .5);
    opacity: 0;
    transition: opacity .3s, display .3s allow-discrete, overlay .3s allow-discrete;
  }
  [data-contact-popover]:popover-open::backdrop { opacity: 1; }
  @starting-style {
    [data-slot=popover-content][data-contact-popover][data-side][data-align]:popover-open { translate: 0 100%; }
    [data-contact-popover]:popover-open::backdrop { opacity: 0; }
  }
}
@media (width < 40rem) and (pointer: coarse) {
  html:has([data-contact-popover]:popover-open) { overflow: hidden; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot=popover-content][data-contact-popover][data-side][data-align],
  [data-contact-popover]::backdrop { transition: none; }
}
`

export function ContactPopover({
  children = "Contact us",
  variant,
  size,
  align = "end",
  className,
  ...form
}: ContactPopoverProps = {}) {
  const id = `contact-${useId().replace(/[^\w-]/g, "")}`
  return (
    <div
      data-slot="contact-popover"
      className={cn("inline-flex max-w-full", className)}
    >
      <style href="gooseui-contact-popover" precedence="default">
        {STYLES}
      </style>
      <Popover id={id}>
        <PopoverTrigger asChild>
          <Button type="button" variant={variant} size={size} className="grow">
            {children}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          data-contact-popover=""
          align={align}
          sideOffset={8}
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-description`}
          className="w-88 rounded-lg p-5 text-start text-base font-normal whitespace-normal shadow-lg"
        >
          <ContactPopoverForm id={id} {...form} />
        </PopoverContent>
      </Popover>
    </div>
  )
}
