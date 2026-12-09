"use client"

import * as React from "react"
import { Rating } from "@/components/ui/rating"

export default function RatingDemo() {
  const [value, setValue] = React.useState<number | null>(null)

  return (
    <div className="flex flex-col items-center gap-8 p-8">
      <div className="flex flex-col items-center gap-2">
        <Rating
          allowClear
          value={value}
          onValueChange={setValue}
          labels={{ group: "Rate this article" }}
        />
        <p className="text-sm text-muted-foreground tabular-nums">
          {value ? `Your rating: ${value} of 5` : "Not rated yet"}
        </p>
      </div>

      <Rating
        shape="sparkle"
        size="lg"
        defaultValue={4}
        labels={{ group: "Sparkle rating" }}
      />

      <Rating readOnly value={3.5} />

      <Rating disabled defaultValue={2} labels={{ group: "Disabled rating" }} />
    </div>
  )
}
