import type * as React from "react"
import styles from "./kbd.module.css"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={[styles.kbd, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={[styles.group, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

const iconProps = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

/** Key icons: same size, centered inside Kbd */
function KbdEnterIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M13 3v4.5a1.5 1.5 0 0 1-1.5 1.5H3" />
      <path d="m6 6-3 3 3 3" />
    </svg>
  )
}

function KbdArrowUpIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M8 13V3" />
      <path d="m3.5 7.5 4.5-4.5 4.5 4.5" />
    </svg>
  )
}

function KbdArrowDownIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M8 3v10" />
      <path d="m3.5 8.5 4.5 4.5 4.5-4.5" />
    </svg>
  )
}

export { Kbd, KbdGroup, KbdEnterIcon, KbdArrowUpIcon, KbdArrowDownIcon }
