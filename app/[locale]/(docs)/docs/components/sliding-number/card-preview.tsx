"use client"

import { useInView, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { SlidingNumber } from "@/registry/gooseui/ui/sliding-number"

export default function CardPreview() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref)
  const reduceMotion = useReducedMotion()
  const [value, setValue] = useState(128)

  useEffect(() => {
    if (!visible || reduceMotion) return

    const timer = window.setInterval(() => {
      setValue((previous) => (previous + 1) % 1000)
    }, 1400)

    return () => window.clearInterval(timer)
  }, [visible, reduceMotion])

  return (
    <div ref={ref} className="rounded-lg border bg-card px-4 py-3 shadow-xs">
      <SlidingNumber
        value={value}
        padStart={3}
        className="text-4xl font-semibold text-primary"
      />
    </div>
  )
}
