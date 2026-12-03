"use client"

import * as React from "react"
import { customToast } from "@/lib/toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/gooseui/ui/alert-dialog"
import { Button } from "@/registry/gooseui/ui/button"

export function AlertDialogActionDemo({
  trigger,
  title,
  description,
  cancel,
  confirm,
  done,
  stateOpen,
  stateClosed,
}: {
  trigger: string
  title: string
  description: string
  cancel: string
  confirm: string
  done: string
  stateOpen: string
  stateClosed: string
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex flex-col items-center gap-4">
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button variant="destructive">{trigger}</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{cancel}</AlertDialogCancel>
            <AlertDialogAction
              asChild
              onClick={() => customToast.success(done)}
            >
              <Button variant="destructive">{confirm}</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {open ? stateOpen : stateClosed}
      </p>
    </div>
  )
}
