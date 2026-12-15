"use client"

import { NotificationPrompt } from "@/registry/gooseui/ui/notification-prompt"

export default function CardPreview() {
  return (
    <NotificationPrompt
      forceShow="default"
      delay={0}
      labels={{ description: "Know when something happens." }}
      className="max-w-[18rem] shadow-md [zoom:.65]"
    />
  )
}
