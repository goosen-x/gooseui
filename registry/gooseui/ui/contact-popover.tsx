"use client"

import { type ComponentProps, type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import {
  ContactPopoverForm,
  type ContactPopoverFormProps,
} from "@/registry/gooseui/ui/contact-popover.client"
import {
  Popover,
  PopoverAnchor,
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
 * The popover, Escape, a click outside and the position come
 * from the browser (see Popover); the script only checks and sends the form.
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
  /** Gap between the button and the popover in px */
  sideOffset?: number
  className?: string
}

// Not layered: these rules have to win over the placement in Popover, and the
// sheet also over the inline coordinates it sets without anchor positioning.
// The panel opens on the side with more room and scrolls when it runs out of
// it, so a message that unfolds does not throw the panel to the other side. It
// changes sides only with less than 22rem left, or half of a short window.
const STYLES = `
[data-slot=popover-content][data-contact-popover] {
  max-height: max(min(22rem, 50dvh - 2.5rem), 100% - 1rem);
  position-try-order: most-height;
  overflow-y: auto;
  overscroll-behavior: contain;
}
[data-slot=popover-content][data-contact-popover][data-align=start] { transform-origin: 0 0; }
[data-slot=popover-content][data-contact-popover][data-align=center] { transform-origin: 50% 0; }
[data-slot=popover-content][data-contact-popover][data-align=end] { transform-origin: 100% 0; }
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
  sideOffset = 8,
  className,
  ...form
}: ContactPopoverProps = {}) {
  // A client component for the sake of this id: a header may place the same
  // element twice, and rendered on the server both copies would share one id
  const id = `contact-${useId().replace(/[^\w-]/g, "")}`
  return (
    <Popover id={id}>
      {/* The wrapper is the anchor: the button itself grows a little on hover. */}
      <PopoverAnchor
        data-slot="contact-popover"
        className={cn("inline-flex max-w-full", className)}
      >
        <style href="gooseui-contact-popover" precedence="default">
          {STYLES}
        </style>
        <PopoverTrigger asChild>
          <Button type="button" variant={variant} size={size} className="grow">
            {children}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          data-contact-popover=""
          align={align}
          sideOffset={sideOffset}
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-description`}
          className="w-88 rounded-lg p-5 text-start text-base font-normal tracking-normal whitespace-normal normal-case shadow-lg [overflow-wrap:anywhere]"
        >
          <ContactPopoverForm id={id} {...form} />
        </PopoverContent>
      </PopoverAnchor>
    </Popover>
  )
}
