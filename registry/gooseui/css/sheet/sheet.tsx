"use client"

import type * as React from "react"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../dialog/dialog"
import styles from "./sheet.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

const Sheet = Dialog
const SheetTrigger = DialogTrigger
const SheetClose = DialogClose
function SheetContent({
  className,
  side = "right",
  children,
  ...props
}: React.ComponentProps<typeof DialogContent> & {
  side?: "top" | "right" | "bottom" | "left"
}) {
  return (
    <DialogContent
      data-side={side}
      className={cx(styles.content, className)}
      {...props}
    >
      {children}
    </DialogContent>
  )
}
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cx(styles.header, className)}
      {...props}
    />
  )
}
function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cx(styles.footer, className)}
      {...props}
    />
  )
}
const SheetTitle = DialogTitle
const SheetDescription = DialogDescription
export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
