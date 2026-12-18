import type * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import { ButtonGroup } from "@/registry/gooseui/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/gooseui/ui/dropdown-menu"

export type SplitButtonAction = {
  id: string
  label: React.ReactNode
  disabled?: boolean
  onSelect?: React.ComponentProps<typeof DropdownMenuItem>["onSelect"]
}

export type SplitButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "asChild" | "size"
> & {
  actions: SplitButtonAction[]
  menuLabel?: string
  size?: "default" | "sm" | "lg"
}

/** Primary action and alternatives share a group; the menu owns keyboard behavior. */
export function SplitButton({
  actions,
  menuLabel = "More actions",
  children,
  variant = "default",
  size = "default",
  disabled,
  className,
  type = "button",
  ...props
}: SplitButtonProps) {
  return (
    <DropdownMenu>
      <ButtonGroup
        aria-label={menuLabel}
        className={cn("max-w-full", className)}
      >
        <Button
          {...props}
          type={type}
          variant={variant}
          size={size}
          disabled={disabled}
        >
          {children}
        </Button>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant={variant}
            size={size}
            disabled={disabled || actions.length === 0}
            aria-label={menuLabel}
            className="border-s border-current/20 px-2!"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              className="size-4"
            >
              <path
                d="m6 9 6 6 6-6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
        </DropdownMenuTrigger>
      </ButtonGroup>
      <DropdownMenuContent align="end">
        {actions.map((action) => (
          <DropdownMenuItem
            key={action.id}
            disabled={action.disabled}
            onSelect={action.onSelect}
          >
            {action.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
