"use client"

import { DigitalClock } from "@/components/ui/digital-clock"

export default function DigitalClockDemo() {
  return (
    <div className="flex min-h-[320px] w-full flex-col items-center justify-center gap-8 bg-background p-8">
      <DigitalClock />
      <DigitalClock use24Hour={false} showSeconds={false} className="text-4xl" />
      <DigitalClock
        timeZone="Asia/Tokyo"
        className="text-3xl text-emerald-500 dark:text-emerald-400"
      />
    </div>
  )
}
