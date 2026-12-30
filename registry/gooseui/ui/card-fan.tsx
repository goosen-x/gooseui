"use client"

import { type CSSProperties, type ReactNode, useState } from "react"

const STYLES = `.goose-card-fan-deck {
  container-type: inline-size;
  display: flow-root;
  inline-size: min(100%, 36rem);
  margin-inline: auto;
  --fan-shadow: color-mix(in srgb, var(--foreground) 16%, transparent);
}
.goose-card-fan-hand {
  position: relative;
  isolation: isolate;
  inline-size: 100%;
  /* 10 is outside the seven positions (-3…3) and their two neighbours. */
  --pick: var(--over, 10);
  --settle: 1.12;
  margin-inline: auto;
  margin-block: 7% 3%;
  aspect-ratio: 2.05;

  background: radial-gradient(
    ellipse at 50% 64%,
    color-mix(in srgb, var(--primary) 12%, transparent),
    transparent 68%
  );
}
.goose-card-fan-hand:has(.goose-card-fan-slot:nth-child(1):is(:hover, :focus-visible)) {
  --over: -3;
}
.goose-card-fan-hand:has(.goose-card-fan-slot:nth-child(2):is(:hover, :focus-visible)) {
  --over: -2;
}
.goose-card-fan-hand:has(.goose-card-fan-slot:nth-child(3):is(:hover, :focus-visible)) {
  --over: -1;
}
.goose-card-fan-hand:has(.goose-card-fan-slot:nth-child(4):is(:hover, :focus-visible)) {
  --over: 0;
}
.goose-card-fan-hand:has(.goose-card-fan-slot:nth-child(5):is(:hover, :focus-visible)) {
  --over: 1;
}
.goose-card-fan-hand:has(.goose-card-fan-slot:nth-child(6):is(:hover, :focus-visible)) {
  --over: 2;
}
.goose-card-fan-hand:has(.goose-card-fan-slot:nth-child(7):is(:hover, :focus-visible)) {
  --over: 3;
}

/* The buttons remain in the resting fan. Only their printed backs move. */
.goose-card-fan-hand .goose-card-fan-slot {
  position: absolute;
  inset-block-start: 10%;
  inset-inline: 0;
  margin-inline: auto;
  inline-size: var(--card-width, 21%);
  block-size: auto;
  aspect-ratio: 2/3;
  padding: 0;
  border: 0;
  border-radius: 6%/4%;
  scale: none;
  background: transparent;
  box-shadow: none;
  pointer-events: none;
  cursor: pointer;
  outline: none;
  color: inherit;
  appearance: none;
}
.goose-card-fan-slot::before,
.goose-card-fan-rest {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  transform-origin: 50% var(--pivot, 226%);
  transform: rotate(calc(var(--i) * 10deg));
}
.goose-card-fan-slot::before {
  content: '';
  pointer-events: auto;
  z-index: 1;
}
.goose-card-fan-back {
  position: absolute;
  inset: 0;
  perspective: 60rem;
  border-radius: inherit;
  pointer-events: none;
  --delta: calc(var(--i) - var(--pick));
  --distance: max(var(--delta), -1 * var(--delta));
  --selected: max(0, 1 - var(--distance));
  --moving: clamp(0, 7 - var(--distance), 1);
  --side: clamp(-1, var(--delta), 1);




  --wave: max(0, 3 - var(--distance));
  --rise: calc(-3.65% * var(--wave) * var(--wave));
  --slide: calc(9% * var(--side) * var(--wave));
  --duration: 520ms;
  --wait: calc(60ms * min(2, var(--distance)) * var(--moving));
  --ease: cubic-bezier(0.24, 0.76, 0.32, 1.13);

  transform: translate(var(--slide), var(--rise));
  transition: transform var(--duration) var(--ease) var(--wait);
}
.goose-card-fan-back::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow:
    0 0.85rem 1.25rem var(--fan-shadow),
    0 0 0 0.11rem var(--primary);
  opacity: var(--selected);
  transition: opacity 0.32s ease;
}
.goose-card-fan-hand:not([data-dealt]) .goose-card-fan-slot:hover .goose-card-fan-back,
.goose-card-fan-slot[data-place] .goose-card-fan-back {
  pointer-events: auto;
}
.goose-card-fan-slot:focus-visible .goose-card-fan-back {
  outline: 0.16rem solid var(--foreground);
  outline-offset: 0.2rem;
}

.goose-card-fan-flip {
  display: block;
  position: relative;
  inline-size: 100%;
  block-size: 100%;
  transform-style: preserve-3d;
  transform: rotateY(-180deg);
}

.goose-card-fan-cover,
.goose-card-fan-face {
  display: grid;
  place-items: center;
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 6% / 4%;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  box-shadow: 0 0.55rem 1rem var(--fan-shadow), 0 0.1rem 0.3rem var(--fan-shadow);
  font: 600 6cqi/1 Georgia, serif;
}
.goose-card-fan-cover {
  transform: rotateY(180deg);
  background: var(--primary);
  color: var(--primary-foreground);
}
.goose-card-fan-pattern {
  display: grid;
  position: absolute;
  inset: 4% 6%;
  place-items: center;
  border: 0.125rem double;
  border-radius: 4% / 3%;
  outline: 0.0625rem solid;
  outline-offset: 0.45cqi;
  --line: color-mix(in srgb, currentColor 32%, transparent);
  background:
    repeating-linear-gradient(45deg, var(--line) 0 0.06rem, transparent 0.06rem 1.4cqi),
    repeating-linear-gradient(-45deg, var(--line) 0 0.06rem, transparent 0.06rem 1.4cqi);
}
.goose-card-fan-pattern::before {
  content: "♠︎";
  display: grid;
  place-items: center;
  inline-size: 64%;
  aspect-ratio: 1;
  background: var(--primary);
  border-radius: 50%;
  border: 0.125rem solid;
  outline: 0.0625rem solid;
  outline-offset: 0.45cqi;
}
.goose-card-fan-face[data-red] {
  color: var(--destructive);
}
.goose-card-fan-face[data-rank]::before,
.goose-card-fan-face[data-rank]::after {
  content: attr(data-rank);
  position: absolute;
  inset-block-start: 5%;
  inset-inline-start: 9%;
  font-size: 3.2cqi;
}
.goose-card-fan-face[data-rank]::after {
  inset: auto;
  inset-block-end: 5%;
  inset-inline-end: 9%;
  transform: rotate(180deg);
}
.goose-card-fan-face {
  background: var(--card);
  color: var(--card-foreground);
  border: 0.0625rem solid var(--border);
}
.goose-card-fan-cover > img,
.goose-card-fan-face > img {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}
.goose-card-fan-hand[data-dealt] {
  --pick: 10;
  --first-turn: 480ms;
  --next-turn: 730ms;
  --last-turn: 980ms;
  --travel: 860ms;
  --follow: 465ms;

  --lift: -13%;
}
.goose-card-fan-hand[data-dealt] .goose-card-fan-slot::before {
  content: none;
}
.goose-card-fan-hand[data-dealt] .goose-card-fan-rest {
  transform: rotate(0deg);
}
.goose-card-fan-hand[data-dealt] .goose-card-fan-back {
  transform: none;
}
.goose-card-fan-hand[data-dealt] .goose-card-fan-back::after {
  opacity: 0;
}
.goose-card-fan-hand[data-dealt] .goose-card-fan-slot:not([data-place]) {
  opacity: 0;
}
.goose-card-fan-hand[data-dealt] .goose-card-fan-slot[data-place] {
  transform: translate(var(--to), var(--down, 0%)) scale(var(--settle));
}
.goose-card-fan-slot[data-place='0'] {
  --to: -136%;
  --turn: var(--first-turn);
}
.goose-card-fan-slot[data-place='1'] {
  --to: 0%;
  --turn: var(--next-turn);
  --step: 0ms;
}
.goose-card-fan-slot[data-place='2'] {
  --to: 136%;
  --turn: var(--last-turn);
  --step: 115ms;
}

.goose-card-fan-slot[data-place] .goose-card-fan-flip {
  transform: rotateY(0deg);
}
.goose-card-fan-hand[data-single] {
  --settle: 1.36;
}
.goose-card-fan-hand[data-single] .goose-card-fan-slot[data-place='0'] {
  --to: 0%;
  --down: 12%;
}
@container (inline-size < 34rem) {
  .goose-card-fan-hand {
    aspect-ratio: 1.66;

    --settle: 1.08;
  }
  .goose-card-fan-hand .goose-card-fan-slot {
    --card-width: 23%;
    --pivot: 206%;
    inset-block-start: 14%;
  }
}
@media (hover: none) {
  .goose-card-fan-hand:not([data-dealt]):not(:has(:focus-visible)) {
    --pick: 10;
  }
}
@media (prefers-reduced-motion: reduce) {
  .goose-card-fan-back,
  .goose-card-fan-back::after {
    transition: none;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .goose-card-fan-hand[data-dealt] .goose-card-fan-rest {
    transition: transform 260ms ease 270ms;
  }
  .goose-card-fan-hand[data-dealt] .goose-card-fan-slot[data-place='0'] .goose-card-fan-rest {
    transition: transform 420ms cubic-bezier(0.36, 0.03, 0.24, 1) 145ms;
  }
  .goose-card-fan-hand[data-dealt] .goose-card-fan-back {
    transition: transform 400ms cubic-bezier(0.32, 0.08, 0.28, 1) 130ms;
  }
  .goose-card-fan-hand[data-dealt] .goose-card-fan-slot:not([data-place]) {
    animation: goose-card-fan-collect 475ms ease-in-out both;
  }
  .goose-card-fan-hand[data-dealt] .goose-card-fan-slot[data-place='0'] {
    animation: goose-card-fan-draw var(--travel) cubic-bezier(0.32, 0.02, 0.2, 1) both;
  }
  .goose-card-fan-hand[data-dealt] .goose-card-fan-slot[data-place]:not([data-place='0']) {
    animation:
      goose-card-fan-collect 475ms ease-in-out both,
      goose-card-fan-follow var(--follow) calc(500ms + var(--step)) forwards;
  }
  .goose-card-fan-slot[data-place] .goose-card-fan-flip {
    transition: transform 515ms cubic-bezier(0.38, 0.04, 0.22, 1) var(--turn);
  }
  .goose-card-fan-hand:not([data-dealt]) .goose-card-fan-rest {
    animation: goose-card-fan-openFan 450ms cubic-bezier(0.2, 0.6, 0.32, 1) backwards;
  }

  .goose-card-fan-hand[data-shuffled]:not([data-dealt]) .goose-card-fan-rest {
    animation: goose-card-fan-shuffle calc(824ms + var(--i) * 18ms) ease-in-out;
  }
  .goose-card-fan-slot:nth-child(odd) {
    --split: 1;
  }
  .goose-card-fan-slot:nth-child(even) {
    --split: -1;
  }
}
@keyframes goose-card-fan-shuffle {
  0%,
  100% {
    transform: rotate(calc(var(--i) * 10deg));
  }
  27%,
  66% {
    transform: rotate(0deg);
  }
  46% {
    transform: translateX(calc(var(--split) * 54%))
      rotate(calc(var(--split) * 3deg));
  }
}
@keyframes goose-card-fan-openFan {
  from {
    transform: rotate(0deg);
    opacity: 0;
  }
}
@keyframes goose-card-fan-draw {
  0% {
    transform: translate(0, 0) rotate(0) scale(1);
  }
  24% {
    transform: translate(0, var(--lift)) rotate(0) scale(1.025);
  }
  62% {
    transform: translate(calc(var(--to) * 0.596), var(--lift))
      rotate(0deg) scale(1.14);
  }
  100% {
    transform: translate(var(--to), var(--down, 0%)) rotate(0)
      scale(var(--settle));
  }
}
@keyframes goose-card-fan-collect {
  0% {
    opacity: 1;
    transform: none;
  }
  42% {
    opacity: 0.95;
    transform: translate(calc(var(--direction) * 14%), 32%)
      scale(0.91);
  }
  100% {
    opacity: 0;
    transform: translateY(42%) scale(0.74);
  }
}
@keyframes goose-card-fan-follow {
  0% {
    opacity: 0;
    transform: translate(calc(var(--to) * 0.78), 32%) scale(0.82);
  }
  78% {
    opacity: 1;
    transform: translate(var(--to), -3%) scale(var(--settle));
  }
  100% {
    opacity: 1;
    transform: translate(var(--to), 0%) scale(var(--settle));
  }
}
`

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
      className={["goose-card-fan-deck", className].filter(Boolean).join(" ")}
    >
      <style href="gooseui-card-fan" precedence="default">
        {STYLES}
      </style>
      <div
        role="group"
        aria-label={picked === null ? label : resetLabel}
        className="goose-card-fan-hand"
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
              className="goose-card-fan-slot"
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
              <span aria-hidden="true" className="goose-card-fan-rest">
                <span className="goose-card-fan-back">
                  <span className="goose-card-fan-flip">
                    <span className="goose-card-fan-cover">
                      {back ?? <span className="goose-card-fan-pattern" />}
                    </span>
                    {shown && (
                      <span
                        className="goose-card-fan-face"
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
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {result}
      </span>
    </div>
  )
}
