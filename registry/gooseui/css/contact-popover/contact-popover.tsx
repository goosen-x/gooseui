import { type ComponentProps, type ReactNode, useId } from "react"
import { Button } from "../button/button"
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "../popover/popover"
import {
  ContactPopoverForm,
  type ContactPopoverFormProps,
} from "./contact-popover.client"
import styles from "./contact-popover.module.css"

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
    <Popover id={id}>
      {/* The wrapper is the anchor: the button itself grows a little on hover. */}
      <PopoverAnchor
        data-slot="contact-popover"
        className={[styles.root, className].filter(Boolean).join(" ")}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant={variant}
            size={size}
            className={styles.trigger}
          >
            {children}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align={align}
          sideOffset={8}
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-description`}
          className={styles.panel}
        >
          <ContactPopoverForm id={id} {...form} />
        </PopoverContent>
      </PopoverAnchor>
    </Popover>
  )
}
