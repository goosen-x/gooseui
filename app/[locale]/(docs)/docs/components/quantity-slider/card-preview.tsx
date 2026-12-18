"use client"

import { QuantitySlider } from "@/registry/gooseui/ui/quantity-slider"

export default function CardPreview() {
  return (
    <QuantitySlider
      min={1}
      max={20}
      defaultValue={6}
      unitPrice={9}
      ticks={0}
      formatTotal={(v) => `$${v}`}
      className="max-w-[18.75rem] [zoom:.72]"
    />
  )
}
