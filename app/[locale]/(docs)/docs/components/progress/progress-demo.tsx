"use client"

import * as React from "react"
import { Button } from "@/registry/gooseui/ui/button"
import { Progress } from "@/registry/gooseui/ui/progress"
import { SlidingNumber } from "@/registry/gooseui/ui/sliding-number"

export function ProgressUploadDemo({
  label,
  restart,
  done,
}: {
  label: string
  restart: string
  done: string
}) {
  const [value, setValue] = React.useState(0)
  // Bumping run restarts the simulated upload
  const [run, setRun] = React.useState(1)

  React.useEffect(() => {
    if (!run) return
    setValue(0)
    const timer = setInterval(() => {
      setValue((current) => {
        const next = Math.min(current + 7 + Math.round(Math.random() * 10), 100)
        if (next === 100) clearInterval(timer)
        return next
      })
    }, 400)
    return () => clearInterval(timer)
  }, [run])

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex justify-between text-sm">
        <span id="progress-upload-label">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {value === 100 ? (
            done
          ) : (
            <span className="inline-flex items-baseline">
              <SlidingNumber value={value} />%
            </span>
          )}
        </span>
      </div>
      <Progress value={value} aria-labelledby="progress-upload-label" />
      <Button
        variant="outline"
        size="sm"
        className="justify-self-start"
        onClick={() => setRun((count) => count + 1)}
      >
        {restart}
      </Button>
    </div>
  )
}
