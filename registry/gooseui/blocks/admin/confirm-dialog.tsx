"use client"

import type * as React from "react"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/registry/gooseui/ui/alert-dialog"
import { Button } from "@/registry/gooseui/ui/button"
import { Spinner } from "@/registry/gooseui/ui/spinner"
import { useAdmin } from "./admin-provider"

/** What to ask before something that is hard to take back */
export type Question = {
  title: React.ReactNode
  text?: React.ReactNode
  /** Text of the button that goes on */
  action: string
  destructive?: boolean
}

export type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  question: Question | null
  pending?: boolean
  onConfirm: () => void
}

/** Question with two answers. Keeps its text while it closes, answers once */
export function ConfirmDialog({
  open,
  onOpenChange,
  question,
  pending = false,
  onConfirm,
}: ConfirmDialogProps) {
  const { labels } = useAdmin()
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{question?.title}</AlertDialogTitle>
          <AlertDialogDescription>{question?.text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {labels.cancel}
          </Button>
          <Button
            type="button"
            variant={question?.destructive ? "destructive" : "default"}
            disabled={pending}
            // While the dialog fades out its buttons still take clicks
            onClick={() => {
              if (open) onConfirm()
            }}
          >
            {pending ? <Spinner aria-hidden="true" /> : null}
            {question?.action}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
