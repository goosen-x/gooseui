import * as React from "react"

export type ContactField = {
  name: string
  label: string
  type?: "text" | "email" | "tel" | "textarea"
  required?: boolean
  autoComplete?: string
  placeholder?: string
}

export type ContactConsent = {
  name: string
  /** Text next to the checkbox, links are welcome */
  label: React.ReactNode
  required?: boolean
}

/** "checked" means valid fields and nowhere to send them */
export type ContactStatus = "idle" | "sending" | "sent" | "failed" | "checked"

export const contactFields: ContactField[] = [
  { name: "name", label: "Name" },
  { name: "phone", label: "Phone", type: "tel", required: true },
]

export const contactLabels = {
  submit: "Send",
  sending: "Sending",
  retry: "Try again",
  failed: "The request was not sent. Check the connection and try again.",
  sentTitle: "Thank you",
  sent: "We have your request and will get back to you soon.",
  checked: "The fields are valid. Sending is not connected yet.",
  close: "Close",
  required: "Fill in this field",
  email: "Check the email address",
  tel: "Check the phone number",
  consent: "Tick the box to continue",
}
export type ContactPopoverLabels = typeof contactLabels

/** Hidden field for bots. A person never sees it, so a filled one means spam. */
export const CONTACT_TRAP = "_gotcha"
/** At least seven digits, in any notation */
export const CONTACT_PHONE = "(\\D*\\d){7,}\\D*"
const TIMEOUT = 30_000

type Control = HTMLInputElement | HTMLTextAreaElement
/** The text stays while the message folds away */
type Message = { text: string; shown: boolean }

/**
 * Checks, sends and resets the form of ContactPopover. The fields are
 * uncontrolled: what a visitor types stays in the controls and never gets into
 * attributes, the URL or any storage.
 */
export function useContactForm({
  endpoint,
  onSubmit,
  labels,
}: {
  endpoint?: string
  onSubmit?: (data: FormData) => Promise<void> | void
  labels: ContactPopoverLabels
}) {
  const form = React.useRef<HTMLFormElement>(null)
  const done = React.useRef<HTMLButtonElement>(null)
  const touched = React.useRef(new Set<string>())
  const seen = React.useRef(false)
  const [status, setStatus] = React.useState<ContactStatus>("idle")
  const [failures, setFailures] = React.useState(0)
  const [errors, setErrors] = React.useState<Record<string, Message>>({})

  function check(control: Control) {
    const { name, type, validity } = control
    const text =
      type === "checkbox"
        ? labels.consent
        : validity.valueMissing
          ? labels.required
          : type === "email"
            ? labels.email
            : type === "tel"
              ? labels.tel
              : control.validationMessage
    setErrors((all) => {
      if (!validity.valid) return { ...all, [name]: { text, shown: true } }
      const last = all[name]
      return last?.shown ? { ...all, [name]: { ...last, shown: false } } : all
    })
  }

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending" || status === "sent") return
    if (!onSubmit && !endpoint) {
      setStatus("checked")
      return
    }
    const node = event.currentTarget
    const data = new FormData(node)
    if (!data.get(CONTACT_TRAP)) data.delete(CONTACT_TRAP)
    setStatus("sending")
    try {
      if (onSubmit) await onSubmit(data)
      else if (endpoint) {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data,
          signal: AbortSignal.timeout(TIMEOUT),
        })
        if (!response.ok) throw new Error(String(response.status))
      }
      node.reset()
      touched.current.clear()
      setErrors({})
      setStatus("sent")
    } catch {
      // The fields stay filled in, so nothing has to be typed again.
      setFailures((count) => count + 1)
      setStatus("failed")
    }
  }

  // The thank-you message stays until it has been seen and closed. The next
  // opening starts with an empty form.
  React.useEffect(() => {
    const popover = form.current?.closest<HTMLElement>("[popover]")
    if (!popover) return
    const before = (event: Event) => {
      if ((event as ToggleEvent).newState === "closed") {
        seen.current = status === "sent"
      } else if (seen.current) {
        seen.current = false
        setFailures(0)
        setStatus("idle")
      }
    }
    const after = (event: Event) => {
      if ((event as ToggleEvent).newState === "open" && status === "sent")
        done.current?.focus({ preventScroll: true })
    }
    popover.addEventListener("beforetoggle", before)
    popover.addEventListener("toggle", after)
    return () => {
      popover.removeEventListener("beforetoggle", before)
      popover.removeEventListener("toggle", after)
    }
  }, [status])

  // The form is inert once it is sent, so the focus moves on to the message.
  // Safari does not focus a clicked button, there it is on the popover itself.
  React.useEffect(() => {
    if (status !== "sent") return
    const active = document.activeElement
    const popover = form.current?.closest("[popover]")
    if (active === document.body || popover?.contains(active))
      done.current?.focus({ preventScroll: true })
  }, [status])

  // Phones: an on-screen keyboard shrinks only the visual viewport and would
  // cover a sheet at the bottom of the screen.
  React.useEffect(() => {
    const popover = form.current?.closest<HTMLElement>("[popover]")
    const view = window.visualViewport
    if (!popover || !view) return
    const fit = (event?: Event) => {
      // Pinch zoom shrinks the viewport too, but nothing is covered then.
      if (view.scale > 1.01) return
      const covered = window.innerHeight - view.height - view.offsetTop
      popover.style.setProperty(
        "--contact-keyboard",
        `${Math.max(0, Math.round(covered))}px`,
      )
      popover.style.setProperty(
        "--contact-visible",
        `${Math.round(view.height)}px`,
      )
      const active = document.activeElement
      if (event?.type === "resize" && active && popover.contains(active))
        active.scrollIntoView({ block: "nearest" })
    }
    fit()
    view.addEventListener("resize", fit)
    view.addEventListener("scroll", fit)
    return () => {
      view.removeEventListener("resize", fit)
      view.removeEventListener("scroll", fit)
    }
  }, [])

  return {
    form,
    done,
    status,
    failures,
    errors,
    handlers: {
      onSubmit: send,
      onInvalidCapture(event: React.FormEvent<HTMLFormElement>) {
        // Our own messages instead of the browser bubble
        event.preventDefault()
        const control = event.target as Control
        check(control)
        const first = event.currentTarget.querySelector(
          "input:invalid, textarea:invalid",
        )
        if (control === first) control.focus()
      },
      onInput(event: React.FormEvent<HTMLFormElement>) {
        const control = event.target as Control
        touched.current.add(control.name)
        if (status === "checked") setStatus("idle")
        if (control.type === "checkbox" || errors[control.name]?.shown)
          check(control)
      },
      onBlur(event: React.FocusEvent<HTMLFormElement>) {
        const control = event.target as unknown as Control
        if (!touched.current.has(control.name)) return
        // A message that unfolds under a pressed button would move the button
        // away and swallow the click.
        if (event.currentTarget.matches(":active"))
          window.addEventListener("mouseup", () => check(control), {
            once: true,
          })
        else check(control)
      },
    },
  }
}
