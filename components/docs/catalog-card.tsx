import { ArrowRightIcon } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import styles from "./catalog-cards.module.css"
import { DocsLink } from "./docs-link"

/** Links to the groups of a catalog page */
export function CatalogNav({
  label,
  groups,
}: {
  label: string
  groups: { id: string; title: string; count: number }[]
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {groups.map((group) => (
        <a
          key={group.id}
          href={`#${group.id}`}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          {group.title}
          <span className="text-xs text-muted-foreground tabular-nums">
            {group.count}
          </span>
        </a>
      ))}
    </nav>
  )
}

/** Card of a catalog page: a name and a description above a framed picture */
export function CatalogCard({
  href,
  name,
  description,
  badges,
  corner,
  image = false,
  children,
}: {
  href: string
  name: string
  description?: string
  badges?: ReactNode
  /** Mark in the lower right corner */
  corner?: ReactNode
  /** The picture fills the frame to its edges */
  image?: boolean
  children: ReactNode
}) {
  return (
    <article className={styles.card}>
      <div className={styles.info}>
        <div className="flex min-w-0 items-start justify-between gap-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
            <h3 className="min-w-0 wrap-anywhere text-sm leading-tight font-semibold">
              <DocsLink href={href} className={styles.link}>
                {name}
              </DocsLink>
            </h3>
            {badges}
          </div>
          <ArrowRightIcon
            aria-hidden="true"
            className={cn(
              "size-3.5 shrink-0 text-muted-foreground",
              styles.arrow,
            )}
          />
        </div>
        {description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <div
        className={cn("@container", styles.specimen)}
        aria-hidden="true"
        inert
      >
        <div className={cn(styles.illustration, image && styles.image)}>
          {image ? children : <div className={styles.preview}>{children}</div>}
        </div>
      </div>
      {corner && <span className={styles.review}>{corner}</span>}
    </article>
  )
}
