"use client"

import { type FormEvent, useState } from "react"

export type RequestStatus = "idle" | "sending" | "sent" | "failed" | "checked"

/** Sends a form by POST. Without an endpoint the form only checks its fields. */
export function useRequest(endpoint?: string, onSent?: () => void) {
  const [status, setStatus] = useState<RequestStatus>("idle")

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending") return
    if (!endpoint) {
      setStatus("checked")
      return
    }
    const form = event.currentTarget
    const body = new FormData(form)
    setStatus("sending")
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
      })
      if (!response.ok) throw new Error(String(response.status))
      form.reset()
      onSent?.()
      setStatus("sent")
    } catch {
      // The fields stay filled in, so nothing has to be typed again.
      setStatus("failed")
    }
  }
  return {
    status,
    form: {
      onSubmit,
      onChange: () => {
        if (status !== "sending") setStatus("idle")
      },
    },
  }
}
