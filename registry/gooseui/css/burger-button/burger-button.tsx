import type * as React from "react"
import { BurgerPopoverState } from "./burger-button.client"
import styles from "./burger-button.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type BurgerButtonVariant = "cross" | "squeeze" | "spin" | "arrow"

export type BurgerButtonLabels = {
  /** Name of the closed button in controlled mode */
  open: string
  /** Name of the open button in controlled mode */
  close: string
  /** Name of the toggle in checkbox and popover modes, its state is announced separately */
  menu: string
}

export type BurgerButtonProps = Omit<
  React.ComponentProps<"button">,
  "children" | "onChange"
> & {
  /** Controlled state. Renders a button that calls onOpenChange */
  open?: boolean
  /** Initial state of the built-in checkbox */
  defaultOpen?: boolean
  /** Called with the next state. Works inside client components */
  onOpenChange?: (open: boolean) => void
  /**
   * Id of an element with the popover attribute. The button opens it through
   * popovertarget and follows its open state, all without JavaScript
   */
  popoverTarget?: string
  /** Name of the built-in checkbox, so the state is sent with a form */
  name?: string
  /** Animation used to switch into the open state. */
  variant?: BurgerButtonVariant
  size?: "sm" | "md" | "lg"
  appearance?: "outline" | "ghost" | "solid"
  labels?: Partial<BurgerButtonLabels>
}

const DEFAULT_LABELS: BurgerButtonLabels = {
  open: "Open menu",
  close: "Close menu",
  menu: "Menu",
}

// Icon width and line gap in px (converted to rem below)
const sizes = {
  sm: { width: 16, gap: 5 },
  md: { width: 20, gap: 6 },
  lg: { width: 24, gap: 7 },
} as const

const CLOSED_WIDTHS = ["66%", "100%", "40%"]

/** Open-state rules for any selector that matches an open burger. */
const safeId = (id: string) => id.replace(/["\\]/g, "")

function Lines({ width, gap }: { width: number; gap: number }) {
  return (
    <span
      aria-hidden="true"
      className={styles.icon}
      style={
        {
          "--gb-w": `${width / 16}rem`,
          "--gb-g": `${gap / 16}rem`,
        } as React.CSSProperties
      }
    >
      {CLOSED_WIDTHS.map((w, i) => (
        <span
          key={w}
          className={styles.line}
          style={{ "--gb-n": i } as React.CSSProperties}
        >
          <span
            className={styles.bar}
            style={{ "--gb-cw": w } as React.CSSProperties}
          />
        </span>
      ))}
    </span>
  )
}

/**
 * Burger toggle drawn and animated in CSS. Three modes, none of them needs
 * client JavaScript for the animation:
 * - default: a visually hidden checkbox inside a label, so `:has(:checked)`
 *   can also show a CSS-only menu;
 * - `popoverTarget`: a popovertarget button that follows `:popover-open`;
 * - `open`: a controlled button for state kept in a client component.
 */
export function BurgerButton({
  open,
  defaultOpen = false,
  onOpenChange,
  popoverTarget,
  name,
  variant = "cross",
  size = "md",
  appearance = "outline",
  labels: labelsProp,
  className,
  onClick,
  disabled,
  id,
  "aria-controls": ariaControls,
  ...props
}: BurgerButtonProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const s = sizes[size]
  const target = popoverTarget ? safeId(popoverTarget) : undefined
  const root = cx(styles.root, className)
  const lines = <Lines width={s.width} gap={s.gap} />

  if (open !== undefined || target) {
    return (
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-controls={ariaControls ?? target}
        aria-expanded={open}
        aria-label={target ? labels.menu : open ? labels.close : labels.open}
        data-slot="burger-button"
        data-state={open ? "open" : "closed"}
        data-variant={variant}
        data-size={size}
        data-appearance={appearance}
        data-for={target}
        popoverTarget={target}
        onClick={
          onClick || onOpenChange
            ? (event) => {
                onClick?.(event)
                if (!event.defaultPrevented && open !== undefined)
                  onOpenChange?.(!open)
              }
            : undefined
        }
        className={root}
        {...props}
      >
        {target && <BurgerPopoverState target={target} />}
        {lines}
      </button>
    )
  }

  return (
    <label
      data-slot="burger-button"
      data-variant={variant}
      data-size={size}
      data-appearance={appearance}
      className={root}
      {...(props as React.ComponentProps<"label">)}
    >
      <input
        type="checkbox"
        id={id}
        name={name}
        disabled={disabled}
        defaultChecked={defaultOpen}
        aria-label={labels.menu}
        aria-controls={ariaControls}
        onChange={
          onOpenChange
            ? (event) => onOpenChange(event.currentTarget.checked)
            : undefined
        }
        className={styles.input}
      />
      {lines}
    </label>
  )
}
