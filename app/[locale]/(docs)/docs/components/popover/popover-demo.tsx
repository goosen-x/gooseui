"use client"

import * as React from "react"
import { customToast } from "@/lib/toast"
import { Button } from "@/registry/gooseui/ui/button"
import { Input } from "@/registry/gooseui/ui/input"
import { Label } from "@/registry/gooseui/ui/label"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/gooseui/ui/popover"

export function PopoverControlledDemo({
  label,
  openFromOutside,
  stateOpen,
  stateClosed,
  title,
  text,
  save,
  saved,
  nameLabel,
}: {
  label: string
  openFromOutside: string
  stateOpen: string
  stateClosed: string
  title: string
  text: string
  save: string
  saved: string
  nameLabel: string
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline">{label}</Button>
          </PopoverTrigger>
          <PopoverContent className="grid gap-3">
            <div className="space-y-1">
              <p className="font-medium leading-none">{title}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
            <Label htmlFor="popover-controlled-name">{nameLabel}</Label>
            <Input id="popover-controlled-name" defaultValue="GooseUI" />
            <PopoverClose asChild>
              <Button size="sm" onClick={() => customToast.success(saved)}>
                {save}
              </Button>
            </PopoverClose>
          </PopoverContent>
        </Popover>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          {openFromOutside}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {open ? stateOpen : stateClosed}
      </p>
    </div>
  )
}
