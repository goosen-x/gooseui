import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Callout for important messages. Server component, no JavaScript.
 *
 * The icon is a slot: put an <svg> as the first child (shadcn/ui style) or pass
 * any node through `icon`. Without an icon the text takes the full width.
 *
 * role="alert" makes screen readers announce the message at once. It suits a
 * message that appears after an action. Pass role="note" or role="status" for a
 * notice that is on the page from the start.
 */

const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 has-[>[data-slot=alert-icon]]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>[data-slot=alert-icon]]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current has-[>[data-slot=alert-action]]:@container has-[>[data-slot=alert-action]]:[contain-intrinsic-inline-size:12rem] has-[>[data-slot=alert-action]]:auto-cols-[fit-content(50%)]",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive:
          "bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90",
        // Soft states: the hue is mixed into --card, the description keeps the text colour
        success:
          "border-[color-mix(in_oklab,var(--success)_35%,var(--card))] bg-[color-mix(in_oklab,var(--success)_8%,var(--card))] text-success *:data-[slot=alert-description]:text-card-foreground/70",
        warning:
          "border-[color-mix(in_oklab,var(--warning)_35%,var(--card))] bg-[color-mix(in_oklab,var(--warning)_8%,var(--card))] text-warning *:data-[slot=alert-description]:text-card-foreground/70",
        info: "border-[color-mix(in_oklab,var(--info)_35%,var(--card))] bg-[color-mix(in_oklab,var(--info)_8%,var(--card))] text-info *:data-[slot=alert-description]:text-card-foreground/70",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

export type AlertProps = React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** Icon in the first column. An <svg> child works the same way */
    icon?: React.ReactNode
  }

function Alert({ className, variant, icon, children, ...props }: AlertProps) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      {icon != null && (
        <span
          data-slot="alert-icon"
          aria-hidden="true"
          className="flex size-4 translate-y-0.5 items-center justify-center text-current [&>svg]:size-4"
        >
          {icon}
        </span>
      )}
      {children}
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 font-medium tracking-tight wrap-anywhere",
        className,
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid justify-items-start gap-1 text-sm text-muted-foreground [&_p]:leading-relaxed",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Place for one button or link. It sits at the end of the row and moves under
 * the text when the alert itself is narrow, whatever the width of the screen.
 * The alert is a container then and does not count its content, so 12rem keeps
 * it open in a wrapper that shrinks to the content. A long link wraps at half of
 * the alert and leaves the other half to the text.
 */
function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn(
        "col-start-2 mt-2 justify-self-start @sm:col-start-3 @sm:row-span-2 @sm:row-start-1 @sm:-my-1.5 @sm:ms-3 @sm:self-center",
        className,
      )}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction, alertVariants }
