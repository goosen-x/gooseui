import * as React from "react"

import { Button } from "../button/button"
import { Checkbox } from "../checkbox/checkbox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../input-group/input-group"
import { Select, SelectOption } from "../select/select"
import { DataTableController, type DataTableSorting } from "./data-table.client"
import styles from "./data-table.module.css"

export type {
  DataTableSortDirection,
  DataTableSorting,
} from "./data-table.client"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type DataTableColumn<T> = {
  id: string
  header: React.ReactNode
  /** Raw value used for the default cell and for sorting */
  accessor: (row: T) => unknown
  /** Custom cell content. Default: the accessor value as text */
  cell?: (row: T, value: unknown) => React.ReactNode
  sortable?: boolean
  /** Value to sort by when the accessor value does not sort well. Numbers sort numerically, strings with a natural collator */
  sortValue?: (row: T) => string | number | Date | null | undefined
  /** Default "right" for numeric columns, "left" otherwise */
  align?: "left" | "center" | "right"
  /** Tabular figures; aligns right unless `align` is set */
  numeric?: boolean
  /** CSS width of the column, e.g. 160 or "12rem" */
  width?: number | string
}

export type DataTableLabels = {
  /** Accessible name of the scroll region when there is no string caption */
  table: string
  search: string
  searchPlaceholder: string
  selectAll: string
  selectRow: string
  rowsPerPage: React.ReactNode
  /** `{from}`, `{to}` and `{total}` are replaced */
  range: string
  previousPage: string
  nextPage: string
  scrollLeft: string
  scrollRight: string
  loading: string
}

export type DataTableProps<T> = Omit<
  React.ComponentProps<"div">,
  "children" | "onChange"
> & {
  columns: DataTableColumn<T>[]
  data: T[]
  getRowId: (row: T, index: number) => string
  /** Accessible name of the table */
  caption?: React.ReactNode
  /** Show the caption visually (it is always available to screen readers) */
  showCaption?: boolean

  /** Sorting applied on the server; headers cycle ascending, descending, none */
  defaultSorting?: DataTableSorting
  /**
   * Address of the same list with another sorting. The headers become links,
   * the rows stay in the order of `data`: use it when the server sorts.
   */
  sortHref?: (sorting: DataTableSorting) => string

  /** Add a checkbox column */
  selectable?: boolean
  defaultSelectedIds?: string[]
  /** Form field name of the row checkboxes: a surrounding form receives the selected ids. Default "selected" */
  selectName?: string

  /** Show a search field that filters rows by their text */
  searchable?: boolean
  /**
   * Content next to the search field. Elements with `data-selection-only` show
   * only while rows are selected; the text of `data-selected-count` elements
   * becomes the number of selected rows; a click on `data-table-clear-selection`
   * clears the selection.
   */
  toolbar?: React.ReactNode

  /** Enables pagination with this many rows per page */
  pageSize?: number
  /** Shows a "Rows per page" select */
  pageSizeOptions?: number[]

  /** Render skeleton rows instead of data */
  loading?: boolean
  /** Number of skeleton rows. Default 5, or the page size */
  loadingRows?: number
  /** Content when `data` is empty */
  emptyState?: React.ReactNode
  /** Content when the search matches nothing */
  noMatchState?: React.ReactNode

  /** Keep the first data column (and the checkbox column) pinned while scrolling sideways. Default true */
  stickyFirstColumn?: boolean
  /** Alternate row backgrounds */
  striped?: boolean
  /** Pin the last column to the right edge (e.g. row actions) while scrolling sideways. Default false */
  stickyLastColumn?: boolean
  /** Round arrow buttons on the edges of a table wider than its container; each shows only when there is something to scroll to, and not on touch screens. Default true */
  scrollButtons?: boolean
  /** Height limit of the scroll area; needed for the sticky header to stick inside the table */
  maxHeight?: number | string
  tableClassName?: string
  labels?: Partial<DataTableLabels>

  /** Client only: called with the selected row ids. In a Server Component use the form field instead */
  onSelectionChange?: (ids: string[]) => void
  /** Client only: called after a header click */
  onSortingChange?: (sorting: DataTableSorting) => void
  /** Client only: called with the zero-based page index */
  onPageChange?: (page: number) => void
}

const defaultLabels: DataTableLabels = {
  table: "Table",
  search: "Search rows",
  searchPlaceholder: "Search…",
  selectAll: "Select all rows on this page",
  selectRow: "Select row",
  rowsPerPage: "Rows per page",
  range: "{from}–{to} of {total}",
  previousPage: "Previous page",
  nextPage: "Next page",
  scrollLeft: "Scroll left",
  scrollRight: "Scroll right",
  loading: "Loading rows…",
}

// The table is rendered on the server; DataTableController (client) only moves
// rows for sorting and flips data attributes for search, pagination and
// horizontal overflow. The styles live in data-table.module.css.

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
})

/** Sort key written to data-sort-value: numbers stay numbers, empty is null */
function sortKey(value: unknown): string | number | null {
  if (value === null || value === undefined || value === "") return null
  if (value instanceof Date) return value.getTime()
  if (typeof value === "number") return Number.isNaN(value) ? null : value
  if (typeof value === "boolean") return Number(value)
  return String(value)
}

function compareKeys(a: string | number | null, b: string | number | null) {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  if (typeof a === "number" && typeof b === "number") return a - b
  return collator.compare(String(a), String(b))
}

function toText(value: unknown): string {
  if (value === null || value === undefined) return ""
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value)
}

function fill(template: string, values: Record<string, number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}

// Logical alignment: "left" is the start of the line, "right" its end
const ALIGN = { left: "start", center: "center", right: "end" } as const

const SKELETON_WIDTHS = [72, 56, 84, 64, 48]

const svg = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

function SortIcons() {
  return (
    <>
      <svg {...svg} data-sort-icon="none" className={styles.sortIcon}>
        <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
      </svg>
      <svg {...svg} data-sort-icon="ascending" className={styles.sortIcon}>
        <path d="m5 12 7-7 7 7M12 19V5" />
      </svg>
      <svg {...svg} data-sort-icon="descending" className={styles.sortIcon}>
        <path d="M12 5v14M19 12l-7 7-7-7" />
      </svg>
    </>
  )
}

/**
 * Data table on a real `<table>`, rendered on the server: sortable headers,
 * sticky header and first column, checkbox row selection (highlighted by
 * CSS, submitted with a form), search, pagination, loading and empty states.
 * A small client controller adds sorting, search and paging on top.
 */
function DataTable<T>({
  columns,
  data,
  getRowId,
  caption,
  showCaption = false,
  defaultSorting = null,
  sortHref,
  selectable = false,
  defaultSelectedIds,
  selectName = "selected",
  searchable = false,
  toolbar,
  pageSize,
  pageSizeOptions,
  loading = false,
  loadingRows,
  emptyState = "No results.",
  noMatchState = "No matching rows.",
  stickyFirstColumn = true,
  striped = false,
  stickyLastColumn = false,
  scrollButtons = true,
  maxHeight,
  tableClassName,
  labels: labelsProp,
  onSelectionChange,
  onSortingChange,
  onPageChange,
  className,
  style,
  ...props
}: DataTableProps<T>) {
  const labels = { ...defaultLabels, ...labelsProp }
  const searchId = React.useId()
  const selected = new Set(defaultSelectedIds)

  const rows = data.map((row, index) => ({
    row,
    index,
    id: getRowId(row, index),
    keys: Object.fromEntries(
      columns
        .filter((column) => column.sortable)
        .map((column) => [
          column.id,
          sortKey(
            column.sortValue ? column.sortValue(row) : column.accessor(row),
          ),
        ]),
    ) as Record<string, string | number | null>,
  }))

  const numericSort = new Set(
    columns
      .filter((column) => column.sortable)
      .filter((column) =>
        rows.every(
          (r) =>
            r.keys[column.id] === null || typeof r.keys[column.id] === "number",
        ),
      )
      .map((column) => column.id),
  )

  const sortColumn = defaultSorting
    ? columns.find((c) => c.id === defaultSorting.columnId && c.sortable)
    : undefined
  if (sortColumn && defaultSorting && !sortHref) {
    const sign = defaultSorting.direction === "asc" ? 1 : -1
    rows.sort(
      (a, b) =>
        sign * compareKeys(a.keys[sortColumn.id], b.keys[sortColumn.id]) ||
        a.index - b.index,
    )
  }

  const paginated = pageSize !== undefined && pageSize > 0
  const perPage = paginated ? pageSize : rows.length
  const columnCount = columns.length + (selectable ? 1 : 0)
  const skeletonCount = loadingRows ?? (paginated ? pageSize : 5)
  const pinFirst = stickyFirstColumn && columns.length > 0
  const total = loading ? 0 : rows.length

  const alignOf = (column: DataTableColumn<T>) =>
    column.align ?? (column.numeric ? "right" : "left")
  const widthStyle = (column: DataTableColumn<T>) =>
    column.width !== undefined
      ? { inlineSize: column.width, minInlineSize: column.width }
      : undefined
  const pinLast = stickyLastColumn && columns.length > 1
  const pinProps = (index: number) =>
    pinFirst && index === 0
      ? { "data-pin": "first", "data-pin-edge": "" }
      : pinLast && index === columns.length - 1
        ? { "data-pin": "last" }
        : undefined

  const rangeText = fill(labels.range, {
    from: total === 0 ? 0 : 1,
    to: Math.min(total, perPage),
    total,
  })

  return (
    <div
      data-slot="data-table"
      className={cx(styles.root, className)}
      style={
        {
          "--dt-pin-offset":
            selectable && pinFirst ? "var(--dt-select-w)" : "0rem",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <DataTableController
        defaultSorting={sortColumn && !sortHref ? defaultSorting : null}
        pageSize={paginated ? pageSize : 0}
        rangeTemplate={labels.range}
        rowCount={total}
        onSelectionChange={onSelectionChange}
        onSortingChange={onSortingChange}
        onPageChange={onPageChange}
      />
      {searchable || toolbar ? (
        <div data-slot="data-table-toolbar" className={styles.toolbar}>
          {searchable ? (
            <div data-slot="data-table-search" className={styles.search}>
              <label htmlFor={searchId} className={styles.srOnly}>
                {labels.search}
              </label>
              <InputGroup className={styles.searchGroup}>
                <InputGroupAddon className={styles.searchAddon}>
                  <svg {...svg} className={styles.searchIcon}>
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                </InputGroupAddon>
                <InputGroupInput
                  id={searchId}
                  type="search"
                  data-table-search=""
                  placeholder={labels.searchPlaceholder}
                  autoComplete="off"
                  disabled={loading}
                  className={styles.searchInput}
                />
              </InputGroup>
            </div>
          ) : null}
          {toolbar}
        </div>
      ) : null}
      <div className={styles.frame}>
        <div data-slot="data-table-viewport" className={styles.viewport}>
          <div
            data-slot="data-table-scroll"
            tabIndex={0}
            role="region"
            aria-label={typeof caption === "string" ? caption : labels.table}
            className={styles.scroll}
            style={{ maxHeight }}
          >
            <table
              data-slot="data-table-table"
              data-striped={striped ? "" : undefined}
              aria-busy={loading || undefined}
              aria-rowcount={paginated && !loading ? total + 1 : undefined}
              className={cx(styles.table, tableClassName)}
            >
              {caption ? (
                <caption
                  className={showCaption ? styles.caption : styles.srOnly}
                >
                  {caption}
                </caption>
              ) : null}
              <thead>
                <tr>
                  {selectable ? (
                    <th
                      scope="col"
                      data-pin={pinFirst ? "select" : undefined}
                      className={cx(styles.head, styles.selectHead)}
                    >
                      <Checkbox
                        size="sm"
                        data-slot="data-table-select-all"
                        aria-label={labels.selectAll}
                        disabled={loading || total === 0}
                        className={cx(styles.check, styles.selectAll)}
                      />
                    </th>
                  ) : null}
                  {columns.map((column, index) => {
                    const direction =
                      sortColumn?.id === column.id
                        ? defaultSorting?.direction
                        : undefined
                    const align = alignOf(column)
                    return (
                      <th
                        key={column.id}
                        scope="col"
                        data-column={column.id}
                        data-sort-type={
                          column.sortable && !sortHref
                            ? numericSort.has(column.id)
                              ? "number"
                              : "text"
                            : undefined
                        }
                        aria-sort={
                          column.sortable
                            ? direction === "asc"
                              ? "ascending"
                              : direction === "desc"
                                ? "descending"
                                : "none"
                            : undefined
                        }
                        data-align={ALIGN[align]}
                        data-sortable={
                          column.sortable && !sortHref ? "" : undefined
                        }
                        className={styles.head}
                        style={widthStyle(column)}
                        {...pinProps(index)}
                      >
                        {column.sortable && sortHref ? (
                          <a
                            href={sortHref(
                              direction === "desc"
                                ? null
                                : {
                                    columnId: column.id,
                                    direction: direction ? "desc" : "asc",
                                  },
                            )}
                            data-align={ALIGN[align]}
                            className={styles.sortButton}
                          >
                            {column.header}
                            <SortIcons />
                          </a>
                        ) : column.sortable ? (
                          <button
                            type="button"
                            data-sort-column={column.id}
                            data-align={ALIGN[align]}
                            className={styles.sortButton}
                          >
                            {column.header}
                            <SortIcons />
                          </button>
                        ) : (
                          column.header
                        )}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: skeletonCount }, (_, rowIndex) => (
                    <tr
                      key={rowIndex}
                      data-slot="data-table-row"
                      aria-hidden="true"
                      className={styles.row}
                    >
                      {selectable ? (
                        <td
                          data-pin={pinFirst ? "select" : undefined}
                          className={styles.selectCell}
                        >
                          <span className={styles.skeleton} data-box="" />
                        </td>
                      ) : null}
                      {columns.map((column, index) => (
                        <td
                          key={column.id}
                          className={styles.cell}
                          {...pinProps(index)}
                        >
                          <span
                            className={styles.skeleton}
                            data-align={ALIGN[alignOf(column)]}
                            style={{
                              inlineSize: `${SKELETON_WIDTHS[(rowIndex + index) % SKELETON_WIDTHS.length]}%`,
                            }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : rows.length === 0 ? (
                  <tr data-slot="data-table-empty">
                    <td colSpan={columnCount} className={styles.message}>
                      {emptyState}
                    </td>
                  </tr>
                ) : (
                  <>
                    {rows.map(
                      ({ row, id, index: dataIndex, keys }, rowIndex) => (
                        <tr
                          key={id}
                          data-slot="data-table-row"
                          data-row-id={id}
                          data-index={dataIndex}
                          data-page-hidden={
                            paginated && rowIndex >= perPage ? "" : undefined
                          }
                          aria-rowindex={paginated ? rowIndex + 2 : undefined}
                          className={styles.row}
                        >
                          {selectable ? (
                            <td
                              data-pin={pinFirst ? "select" : undefined}
                              className={styles.selectCell}
                            >
                              <Checkbox
                                size="sm"
                                name={selectName}
                                value={id}
                                data-row-select=""
                                defaultChecked={selected.has(id)}
                                aria-label={labels.selectRow}
                                className={styles.check}
                              />
                            </td>
                          ) : null}
                          {columns.map((column, index) => {
                            const value = column.accessor(row)
                            const content = column.cell
                              ? column.cell(row, value)
                              : toText(value)
                            const key = column.sortable
                              ? keys[column.id]
                              : undefined
                            const cellProps = {
                              "data-column": column.id,
                              "data-sort-value":
                                key === undefined ? undefined : (key ?? ""),
                              "data-align": ALIGN[alignOf(column)],
                              "data-numeric": column.numeric ? "" : undefined,
                              "data-first": index === 0 ? "" : undefined,
                              className: styles.cell,
                              ...pinProps(index),
                            }
                            return index === 0 ? (
                              <th key={column.id} scope="row" {...cellProps}>
                                {content}
                              </th>
                            ) : (
                              <td key={column.id} {...cellProps}>
                                {content}
                              </td>
                            )
                          })}
                        </tr>
                      ),
                    )}
                    <tr data-slot="data-table-no-match" hidden>
                      <td colSpan={columnCount} className={styles.message}>
                        {noMatchState}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
          <span
            data-slot="data-table-fade"
            data-side="start"
            aria-hidden="true"
            className={styles.fade}
          />
          <span
            data-slot="data-table-fade"
            data-side="end"
            aria-hidden="true"
            className={styles.fade}
          />
          {scrollButtons
            ? (["start", "end"] as const).map((side) => (
                <Button
                  key={side}
                  type="button"
                  variant="outline"
                  size="icon"
                  data-slot="data-table-arrow"
                  data-side={side}
                  data-scroll-step={side === "start" ? "-1" : "1"}
                  aria-label={
                    side === "start" ? labels.scrollLeft : labels.scrollRight
                  }
                  className={styles.arrow}
                >
                  <svg {...svg}>
                    <path
                      d={side === "start" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"}
                    />
                  </svg>
                </Button>
              ))
            : null}
        </div>
        {loading ? (
          <span role="status" className={styles.srOnly}>
            {labels.loading}
          </span>
        ) : null}
        {paginated ? (
          <div data-slot="data-table-pagination" className={styles.pagination}>
            {pageSizeOptions && pageSizeOptions.length > 0 ? (
              <label className={styles.pageSize}>
                {labels.rowsPerPage}
                <Select
                  data-table-page-size=""
                  size="sm"
                  defaultValue={String(pageSize)}
                  disabled={loading}
                  wrapperClassName={styles.pageSizeWrapper}
                  className={styles.pageSizeSelect}
                >
                  {pageSizeOptions.map((option) => (
                    <SelectOption key={option} value={String(option)}>
                      {option}
                    </SelectOption>
                  ))}
                </Select>
              </label>
            ) : (
              <span />
            )}
            <div className={styles.pager}>
              <span
                data-slot="data-table-range"
                aria-live="polite"
                className={styles.range}
              >
                {rangeText}
              </span>
              <button
                type="button"
                data-page-step="-1"
                disabled
                aria-label={labels.previousPage}
                className={styles.pageButton}
              >
                <svg {...svg}>
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                data-page-step="1"
                disabled={loading || total <= perPage}
                aria-label={labels.nextPage}
                className={styles.pageButton}
              >
                <svg {...svg}>
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export { DataTable }
