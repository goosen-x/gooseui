"use client"

import type { CSSProperties, ReactNode, SyntheticEvent } from "react"

interface DemoLinkGuardProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

/**
 * Blocks are demos: their links lead to placeholder pages such as /pricing or
 * /docs/... Keep them from navigating the docs site or the preview frame.
 * Clicks on links are cancelled while the event goes down, before the link's
 * own handler: next/link (used by the older blocks) navigates through the
 * router unless the click is already cancelled. Other handlers still run, so
 * menus close after a click. React events also pass through portals, which
 * covers sheets, dialogs and popovers.
 */
export function DemoLinkGuard({
  children,
  className,
  style,
}: DemoLinkGuardProps) {
  const cancelLink = (event: SyntheticEvent) => {
    const target = event.target
    if (target instanceof Element && target.closest("a[href]")) {
      event.preventDefault()
    }
  }

  return (
    <div
      className={className}
      style={style}
      onClickCapture={cancelLink}
      onAuxClickCapture={cancelLink}
      onSubmit={(event) => event.preventDefault()}
    >
      {children}
    </div>
  )
}
