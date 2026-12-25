"use client"

import type { ComponentProps } from "react"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

export function DocsLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props} className={cn("cursor-pointer", className)} />
}
