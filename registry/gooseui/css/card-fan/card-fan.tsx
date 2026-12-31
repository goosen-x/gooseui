"use client"

import { type CSSProperties, type ReactNode, useState } from "react"
import styles from "./card-fan.module.css"

export type FanCard = { label: string; face: ReactNode }

export type CardFanProps = {
  cards?: readonly FanCard[]
  back?: ReactNode
  count?: 1 | 3
  onDraw?: (indices: number[]) => void
  label?: string
  cardLabel?: string
  resetLabel?: string
  className?: string
}

const defaults = [
  ["A", "♠︎"],
  ["K", "♥︎"],
  ["Q", "♣︎"],
  ["J", "♦︎"],
  ["10", "♠︎"],
  ["9", "♥︎"],
  ["8", "♣︎"],
].map(([rank, face]) => ({ rank, face, label: rank + face }))

function shuffledOrder() {
  const order = defaults.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

/** The seven hit targets stay still while the artwork moves. */
export function CardFan({
  cards = defaults,
  back,
  count = 3,
  onDraw,
  label = "Choose a card",
  cardLabel = "Card",
  resetLabel = "Shuffle and draw again",
  className,
}: CardFanProps) {
  const [picked, setPicked] = useState<number | null>(null)
  const [order, setOrder] = useState<number[] | null>(null)
  if (cards.length !== 7) throw new RangeError("CardFan requires seven cards.")
  const indices = (start: number) =>
    Array.from({ length: count }, (_, offset) => {
      const slot = (start + offset) % 7
      return order?.[slot] ?? slot
    })
  const result =
    picked === null
      ? ""
      : indices(picked)
          .map((i) => cards[i].label)
          .join(", ")
  function reset() {
    setPicked(null)
    setOrder(shuffledOrder())
  }
  return (
    <div
      data-slot="card-fan"
      className={[styles.deck, className].filter(Boolean).join(" ")}
    >
      <div
        role="group"
        aria-label={picked === null ? label : resetLabel}
        className={styles.fan}
        data-dealt={picked !== null || undefined}
        data-single={count === 1 || undefined}
        data-shuffled={order !== null || undefined}
      >
        {cards.map((_, i) => {
          const place = picked === null ? 7 : (i - picked + 7) % 7
          const shown = place < count
          const index = order?.[i] ?? i
          const card = cards[index]
          const rank = cards === defaults ? defaults[index].rank : undefined
          return (
            <button
              type="button"
              key={i}
              className={styles.slot}
              style={
                {
                  "--i": i - 3,
                  "--direction": Math.sign(i - (picked ?? i)),
                } as CSSProperties
              }
              data-place={shown ? place : undefined}
              disabled={picked !== null && !shown}
              aria-label={
                shown ? `${card.label}. ${resetLabel}` : `${cardLabel} ${i + 1}`
              }
              onKeyDown={(event) => {
                if (event.key === "Escape" && picked !== null) reset()
              }}
              onClick={() => {
                if (picked !== null) return reset()
                setPicked(i)
                onDraw?.(indices(i))
              }}
            >
              <span aria-hidden="true" className={styles.rest}>
                <span className={styles.back}>
                  <span className={styles.flip}>
                    <span className={styles.cover}>
                      {back ?? <span className={styles.pattern} />}
                    </span>
                    {shown && (
                      <span
                        className={styles.face}
                        data-rank={rank}
                        data-red={
                          (rank && /[♥♦]/.test(card.label)) || undefined
                        }
                      >
                        {card.face}
                      </span>
                    )}
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <span className={styles.status} aria-live="polite" aria-atomic="true">
        {result}
      </span>
    </div>
  )
}
