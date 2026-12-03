import type * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

/**
 * Field with a prefix or suffix: icon, text or button. Server component, no
 * JavaScript. The group draws the border and the focus ring (:focus-within),
 * the inner input has none. Order in the DOM is the order on screen.
 *
 *   <InputGroup>
 *     <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
 *     <InputGroupInput placeholder="example.com" />
 *     <InputGroupAddon><InputGroupButton>Copy</InputGroupButton></InputGroupAddon>
 *   </InputGroup>
 */

// The native clear button of type="search" differs in every browser. Replace
// it with a muted X icon (lucide "x" as a mask), so it follows the theme.
const STYLES = `
[data-slot="input-group-control"]::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
  width: 1rem;
  height: 1rem;
  margin-inline-start: 0.5rem;
  background-color: var(--muted-foreground);
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 6 6 18M6 6l12 12'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 6 6 18M6 6l12 12'/%3E%3C/svg%3E") center / contain no-repeat;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 150ms, background-color 150ms;
}
[data-slot="input-group-control"]::-webkit-search-cancel-button:hover {
  opacity: 1;
  background-color: var(--foreground);
}
/* CSS-only clear feedback: the X pops in, the placeholder fades back in */
@keyframes gooseui-input-group-pop {
  from { opacity: 0; scale: 0.4; }
}
@keyframes gooseui-input-group-placeholder {
  from { opacity: 0; translate: 0.5rem 0; }
}
[data-slot="input-group-control"]::-webkit-search-cancel-button {
  animation: gooseui-input-group-pop 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
[data-slot="input-group-control"]:placeholder-shown::placeholder {
  animation: gooseui-input-group-placeholder 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="input-group-control"]::-webkit-search-cancel-button,
  [data-slot="input-group-control"]:placeholder-shown::placeholder {
    transition: none;
    animation: none;
  }
}
`

function InputGroup({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="input-group"
      className={cn(
        "flex h-9 w-full min-w-0 items-center rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] dark:bg-input/30",
        "focus-within:border-ring focus-within:ring-[5px] focus-within:ring-ring/30 focus-within:ring-offset-2 focus-within:ring-offset-background",
        "has-[:user-invalid]:border-destructive has-[[aria-invalid=true]]:border-destructive has-[:user-invalid]:focus-within:ring-destructive/30 has-[[aria-invalid=true]]:focus-within:ring-destructive/30",
        "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <style href="gooseui-input-group" precedence="default">
        {STYLES}
      </style>
      {children}
    </div>
  )
}

function InputGroupAddon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group-addon"
      className={cn(
        "flex shrink-0 items-center gap-2 px-3 text-sm text-muted-foreground select-none has-[>button]:px-1.5 [&>svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn("flex items-center gap-2 whitespace-nowrap", className)}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  type,
  ...props
}: React.ComponentProps<"input">) {
  const inputProps = {
    type,
    "data-slot": "input-group-control",
    className: cn(
      "h-full min-w-0 flex-1 bg-transparent px-3 py-1 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm",
      "[[data-slot=input-group-addon]+&]:pl-0 [&:has(+[data-slot=input-group-addon])]:pr-0",
      className,
    ),
    ...props,
  }
  return <input {...inputProps} />
}

function InputGroupButton({
  className,
  variant = "ghost",
  size = "sm",
  type = "button",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      type={type}
      variant={variant}
      size={size}
      data-slot="input-group-button"
      className={cn("h-6 px-2 text-xs", className)}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupInput,
  InputGroupButton,
}
