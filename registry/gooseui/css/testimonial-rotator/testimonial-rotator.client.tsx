"use client"

import { useEffect, useRef } from "react"

/**
 * Autoplay for TestimonialRotator. The progress ring of the checked avatar
 * runs a CSS animation that lasts one interval (paused on hover and focus,
 * absent with reduced motion). When it ends, this island checks the next
 * radio. It also mirrors the checked index to data-current on the quotes, so
 * any number of items is shown, not only the ones the stylesheet covers.
 */
export function TestimonialRotatorAutoplay() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>("[data-testimonial-rotator]")
    if (!root) return
    const radios = () =>
      Array.from(root.querySelectorAll<HTMLInputElement>("input[type=radio]"))
    const sync = () => {
      const current = radios().findIndex((r) => r.checked)
      root.querySelectorAll<HTMLElement>("figure").forEach((fig, i) => {
        fig.toggleAttribute("data-current", i === current)
      })
    }
    const onEnd = (event: AnimationEvent) => {
      const target = event.target as Element
      if (!target.matches?.("[data-part=progress]")) return
      const list = radios()
      const current = list.findIndex((r) => r.checked)
      const next = list[(current + 1) % list.length]
      if (!next) return
      next.checked = true
      sync()
    }
    sync()
    root.addEventListener("animationend", onEnd)
    root.addEventListener("change", sync)
    return () => {
      root.removeEventListener("animationend", onEnd)
      root.removeEventListener("change", sync)
    }
  }, [])

  return <span ref={ref} hidden />
}
