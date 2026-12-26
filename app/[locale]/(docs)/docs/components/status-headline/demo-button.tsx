"use client"

import { customToast } from "@/lib/toast"
import { Button } from "@/registry/gooseui/ui/button"

/** Every button of these examples answers with a short message */
export function DemoButton({
  children,
  answer,
}: {
  children: string
  answer: string
}) {
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => customToast.success(answer)}
    >
      {children}
    </Button>
  )
}
