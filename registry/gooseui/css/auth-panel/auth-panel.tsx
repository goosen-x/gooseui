import type { ReactNode } from "react"
import styles from "./auth-panel.module.css"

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
      className={[
        styles.panel,
        !embedded && styles.frame,
        visual && !embedded && styles.illustrated,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.layout}>
        {visual && !embedded && (
          <div
            data-slot="auth-visual"
            aria-hidden="true"
            className={styles.visual}
          >
            {visual}
          </div>
        )}
        <div data-slot="auth-content" className={styles.content}>
          <div className={styles.intro}>
            <Heading className={styles.title}>{title}</Heading>
            {description && (
              <div className={styles.description}>{description}</div>
            )}
          </div>
          {children}
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
      </div>
    </div>
  )
}
