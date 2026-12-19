import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react"
import type * as React from "react"
import styles from "./pagination.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { buttonVariants } from "../button/button"

/**
 * Page links. Server component, no JavaScript: every page is a real <a>,
 * so it works without hydration, is crawlable and opens in a new tab.
 *
 * `href` is a template with {page} ("/blog?page={page}") or a function
 * (page) => string.
 */

export type PaginationProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** Current page, 1-based */
  page: number
  /** Total number of pages */
  pageCount: number
  /** URL template with {page}, or a function that returns the URL of a page */
  href: string | ((page: number) => string)
  /** Pages shown on each side of the current one. Default: 1 */
  siblings?: number
  /** Pages always shown at both ends. Default: 1 */
  boundary?: number
  /** Text of the previous link. Default: "Previous" */
  previousLabel?: string
  /** Text of the next link. Default: "Next" */
  nextLabel?: string
  /** Accessible name of the nav landmark. Default: "Pagination" */
  label?: string
  /** Builds the accessible name of a page link. Default: "Page N" */
  pageLabel?: (page: number) => string
  /** Hide the Previous/Next text and keep only the chevrons */
  iconOnly?: boolean
}

type Entry = number | "start-ellipsis" | "end-ellipsis"

function range(from: number, to: number) {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)
}

function getEntries(
  page: number,
  pageCount: number,
  siblings: number,
  boundary: number,
): Entry[] {
  const total = siblings * 2 + boundary * 2 + 3
  if (pageCount <= total) return range(1, pageCount)

  const startPages = range(1, boundary)
  const endPages = range(pageCount - boundary + 1, pageCount)
  const left = Math.max(
    Math.min(page - siblings, pageCount - boundary - siblings * 2 - 1),
    boundary + 2,
  )
  const right = Math.min(
    Math.max(page + siblings, boundary + siblings * 2 + 2),
    endPages[0] - 2,
  )

  const entries: Entry[] = [...startPages]
  if (left > boundary + 2) entries.push("start-ellipsis")
  else if (boundary + 1 < pageCount - boundary) entries.push(boundary + 1)
  entries.push(...range(left, right))
  if (right < pageCount - boundary - 1) entries.push("end-ellipsis")
  else if (pageCount - boundary > boundary) entries.push(pageCount - boundary)
  entries.push(...endPages)
  return entries
}

function Pagination({
  page,
  pageCount,
  href,
  siblings = 1,
  boundary = 1,
  previousLabel = "Previous",
  nextLabel = "Next",
  label = "Pagination",
  pageLabel = (n) => `Page ${n}`,
  iconOnly = false,
  className,
  ...props
}: PaginationProps) {
  const hrefOf = (n: number) =>
    typeof href === "function" ? href(n) : href.replaceAll("{page}", String(n))
  const current = Math.min(Math.max(1, page), Math.max(1, pageCount))
  const entries = getEntries(current, pageCount, siblings, boundary)
  const edge = buttonVariants({ variant: "ghost", className: styles.edge })

  return (
    <nav
      aria-label={label}
      data-slot="pagination"
      className={cx(styles.root, className)}
      {...props}
    >
      <ul data-slot="pagination-content" className={styles.list}>
        <li>
          {current > 1 ? (
            <a
              href={hrefOf(current - 1)}
              rel="prev"
              aria-label={previousLabel}
              className={edge}
            >
              <ChevronLeft aria-hidden="true" />
              <span className={iconOnly ? styles.srOnly : styles.edgeLabel}>
                {previousLabel}
              </span>
            </a>
          ) : (
            <span
              aria-disabled="true"
              aria-label={previousLabel}
              className={cx(edge, styles.disabled)}
            >
              <ChevronLeft aria-hidden="true" />
              <span className={iconOnly ? styles.srOnly : styles.edgeLabel}>
                {previousLabel}
              </span>
            </span>
          )}
        </li>
        {entries.map((entry) =>
          typeof entry === "number" ? (
            <li key={entry}>
              <a
                href={hrefOf(entry)}
                aria-label={pageLabel(entry)}
                aria-current={entry === current ? "page" : undefined}
                className={buttonVariants({
                  variant: entry === current ? "outline" : "ghost",
                  size: "icon",
                })}
              >
                {entry}
              </a>
            </li>
          ) : (
            <li key={entry}>
              <span
                aria-hidden="true"
                data-slot="pagination-ellipsis"
                className={styles.ellipsis}
              >
                <MoreHorizontal className={styles.ellipsisIcon} />
              </span>
            </li>
          ),
        )}
        <li>
          {current < pageCount ? (
            <a
              href={hrefOf(current + 1)}
              rel="next"
              aria-label={nextLabel}
              className={edge}
            >
              <span className={iconOnly ? styles.srOnly : styles.edgeLabel}>
                {nextLabel}
              </span>
              <ChevronRight aria-hidden="true" />
            </a>
          ) : (
            <span
              aria-disabled="true"
              aria-label={nextLabel}
              className={cx(edge, styles.disabled)}
            >
              <span className={iconOnly ? styles.srOnly : styles.edgeLabel}>
                {nextLabel}
              </span>
              <ChevronRight aria-hidden="true" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  )
}

export { Pagination }
