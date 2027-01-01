import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export interface AuthPanelProps {
  title: ReactNode
  heading?: "h1" | "h2" | "h3" | "div"
  description?: ReactNode
  /** Decorative content only. Hidden in narrow containers. */
  visual?: ReactNode
  children: ReactNode
  footer?: ReactNode
  /** Let a parent dialog or drawer supply the frame. */
  embedded?: boolean
  className?: string
}

export function AuthPanel({
  title,
  heading: Heading = "h2",
  description,
  visual,
  children,
  footer,
  embedded = false,
  className,
}: AuthPanelProps) {
  return (
    <div
      data-slot="auth-panel"
      className={cn(
        "@container mx-auto w-full min-w-0 [overflow-wrap:anywhere]",
        !embedded &&
          "overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-sm",
        !embedded && (visual ? "max-w-[58rem]" : "max-w-[29rem]"),
        className,
      )}
    >
      <div
        className={cn(
          "grid",
          visual && !embedded && "@[46rem]:grid-cols-[0.88fr_1.12fr]",
        )}
      >
        {visual && !embedded && (
          <div
            data-slot="auth-visual"
            aria-hidden="true"
            className="hidden min-w-0 place-items-center overflow-hidden bg-primary text-primary-foreground @[46rem]:grid"
          >
            {visual}
          </div>
        )}
        <div
          data-slot="auth-content"
          className={cn(
            "grid min-w-0 content-center gap-5",
            !embedded && "p-5 @[24rem]:p-8 @[50rem]:p-10",
          )}
        >
          <div className="grid gap-2">
            <Heading className="m-0 text-2xl font-semibold leading-tight tracking-tight @[26rem]:text-3xl">
              {title}
            </Heading>
            {description && (
              <div className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </div>
            )}
          </div>
          {children}
          {footer && (
            <div className="text-center text-sm text-muted-foreground">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
