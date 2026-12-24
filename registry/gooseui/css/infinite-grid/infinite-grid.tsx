"use client"

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react"
import {
  type InfinitePan,
  infinitePan,
  itemAt,
  nearestCell,
  type PanRange,
  rowShift,
} from "@/registry/gooseui/lib/infinite-pan"
import styles from "./infinite-grid.module.css"

export type InfiniteGridItem = {
  id: string
  /** Name for screen readers. */
  label: string
  /** Picture, icon or card. Give images an empty alt: the label already names them. */
  content: ReactNode
  href?: string
}

export interface InfiniteGridProps {
  items: InfiniteGridItem[]
  /** Any CSS length. cqi units follow the width of the grid. */
  cellSize?: string
  /** Move the grid with the wheel. The page does not scroll while the pointer is over the grid. */
  wheel?: boolean
  label?: string
  instructions?: string
  className?: string
}

export function InfiniteGrid({
  items,
  cellSize = "clamp(7rem, 16cqi, 13rem)",
  wheel = false,
  label = "Infinite grid",
  instructions = "Drag or use the arrow keys to move the grid.",
  className,
}: InfiniteGridProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const pan = useRef<InfinitePan>(null)
  const [range, setRange] = useState<PanRange>({ c0: -3, c1: 3, r0: -2, r1: 2 })
  const [active, setActive] = useState("")
  const count = items.length
  const shift = useMemo(() => rowShift(count), [count])

  useEffect(() => {
    if (!root.current || !stage.current) return
    const moving = infinitePan(root.current, stage.current, {
      wheel,
      onRange: setRange,
    })
    pan.current = moving
    return () => moving.destroy()
  }, [wheel])

  function reveal(index: number) {
    if (!pan.current) return
    const cell = nearestCell(index, pan.current.center(), count, shift)
    pan.current.moveTo(cell.column, cell.row)
    setActive(`${cell.column}:${cell.row}`)
  }

  const cells = []
  for (let row = range.r0; count && row <= range.r1; row++) {
    for (let column = range.c0; column <= range.c1; column++) {
      const item = items[itemAt(column, row, count, shift)]
      const key = `${column}:${row}`
      const Tag = item.href ? "a" : "div"
      cells.push(
        <div
          key={key}
          className={styles.cell}
          style={{ "--column": column, "--row": row } as CSSProperties}
        >
          <Tag
            {...(item.href && { href: item.href, tabIndex: -1 })}
            data-active={active === key || undefined}
            className={styles.item}
          >
            {item.content}
          </Tag>
        </div>,
      )
    }
  }

  return (
    <div
      ref={root}
      data-slot="infinite-grid"
      role="group"
      aria-label={label}
      aria-describedby={id}
      tabIndex={0}
      className={className ? `${styles.root} ${className}` : styles.root}
      style={{ "--cell": cellSize } as CSSProperties}
    >
      <p id={id} className={styles.hidden}>
        {instructions}
      </p>
      {/* Every item once for assistive technology. The endless copies below are hidden from it. */}
      <ul className={styles.hidden}>
        {items.map((item, index) => (
          <li key={item.id}>
            {item.href ? (
              <a
                href={item.href}
                onFocus={() => reveal(index)}
                onBlur={() => setActive("")}
              >
                {item.label}
              </a>
            ) : (
              item.label
            )}
          </li>
        ))}
      </ul>
      <div ref={stage} aria-hidden="true" className={styles.stage}>
        {cells}
      </div>
    </div>
  )
}
