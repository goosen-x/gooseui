"use client"

import { ChevronDown, Search, ShoppingCart, UserRound } from "lucide-react"
import { useEffect, useId, useState } from "react"
import type { headerProps } from "@/lib/blocks/header-props"
import { BurgerButton } from "@/registry/gooseui/ui/burger-button"
import { Button } from "@/registry/gooseui/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/registry/gooseui/ui/dropdown-menu"
import { Form } from "@/registry/gooseui/ui/form"
import { Input } from "@/registry/gooseui/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/registry/gooseui/ui/sheet"

export type SharedProps = Exclude<
  ReturnType<typeof headerProps>,
  { id: "header-14" | "header-20" }
>["props"]
const link =
  "block cursor-pointer rounded-md px-3 py-2 text-sm wrap-anywhere hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring"

export function HeaderActions({
  brand,
  links,
  phone,
  cta,
  services,
  signIn,
  searchAction,
  cartHref,
  labels,
  servicesInNav = false,
}: SharedProps & { servicesInNav?: boolean }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia("(min-width:64rem)")
    const close = () => {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener("change", close)
    return () => desktop.removeEventListener("change", close)
  }, [open])
  const search = searchAction && (
    <Form action={searchAction} method="get" role="search" className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        name="q"
        type="search"
        required
        aria-label={labels.search}
        placeholder={labels.search}
        className="bg-background ps-9 text-foreground"
      />
    </Form>
  )
  const call = phone && (
    <a
      href={phone.href}
      className="cursor-pointer rounded-sm text-sm font-medium whitespace-nowrap hover:underline"
    >
      {phone.label}
    </a>
  )
  const action = cta && (
    <Button
      asChild
      className="h-auto min-h-9 max-w-44 whitespace-normal wrap-anywhere"
    >
      <a href={cta.href}>{cta.label}</a>
    </Button>
  )
  return (
    <div className="ms-auto flex shrink-0 items-center gap-1 lg:gap-3">
      <div className="hidden items-center gap-3 lg:flex">
        {services && !servicesInNav && (
          <DropdownMenu>
            <DropdownMenuTrigger className="flex min-h-9 max-w-40 cursor-pointer items-center gap-1 rounded-md text-sm font-medium wrap-anywhere">
              {services.label}
              <ChevronDown className="size-4 shrink-0" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="min-w-44 text-popover-foreground"
              onClick={(e) => {
                if (e.target instanceof Element && e.target.closest("a"))
                  e.currentTarget.hidePopover()
              }}
            >
              {services.links.map((item, i) => (
                <a
                  key={i + item.href}
                  className={link}
                  role="menuitem"
                  tabIndex={-1}
                  href={item.href}
                >
                  {item.label}
                </a>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {search && <div className="w-36">{search}</div>}
        {call}
        {action}
      </div>
      {signIn && (
        <Button asChild variant="ghost" size="icon">
          <a href={signIn.href} aria-label={signIn.label}>
            <UserRound />
          </a>
        </Button>
      )}
      {cartHref && (
        <Button asChild variant="ghost" size="icon">
          <a href={cartHref} aria-label={labels.cart}>
            <ShoppingCart />
          </a>
        </Button>
      )}
      <Sheet open={open} onOpenChange={setOpen}>
        <BurgerButton
          id={id + "-trigger"}
          open={open}
          onOpenChange={setOpen}
          labels={{ open: labels.openMenu, close: labels.closeMenu }}
          aria-controls={id}
          aria-haspopup="dialog"
          className="text-inherit hover:text-accent-foreground lg:hidden"
          appearance="ghost"
        />
        <SheetContent
          id={id}
          className="w-[88vw] max-w-sm overflow-y-auto p-5 text-foreground"
          onSubmit={() => setOpen(false)}
          onClick={(e) => {
            if (e.target instanceof Element && e.target.closest("a"))
              setOpen(false)
          }}
          onClose={(e) => {
            const el = e.currentTarget,
              doc = el.ownerDocument
            if (
              !el.open &&
              (doc.activeElement === doc.body || el.contains(doc.activeElement))
            )
              doc
                .getElementById(id + "-trigger")
                ?.focus({ preventScroll: true })
          }}
        >
          <SheetTitle className="pe-8 wrap-anywhere">{brand}</SheetTitle>
          <SheetDescription className="sr-only">
            {labels.menuDescription}
          </SheetDescription>
          {search}
          <nav aria-label={labels.nav}>
            {links.map((item, i) => (
              <a key={i + item.href} href={item.href} className={link}>
                {item.label}
              </a>
            ))}
            {services && (
              <div className="mt-3 border-t pt-3">
                <p className="px-3 py-2 text-sm font-semibold wrap-anywhere">
                  {services.label}
                </p>
                {services.links.map((item, i) => (
                  <a key={i + item.href} href={item.href} className={link}>
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </nav>
          {call}
          {action}
        </SheetContent>
      </Sheet>
    </div>
  )
}
