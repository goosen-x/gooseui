"use client"

import { useTheme } from "next-themes"
import * as React from "react"

import { ThemeToggle } from "../theme-toggle/theme-toggle"
import styles from "./theme-customizer.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

// Swatch colors live in the CSS module, keyed by data-color
const colors = [
  { name: "zinc" },
  { name: "red" },
  { name: "orange" },
  { name: "green" },
  { name: "blue" },
  { name: "violet" },
  { name: "pink" },
]

const DEFAULT_COLOR = "green"

// ============================================================================
// Icons
// ============================================================================

type IconProps = { className?: string }

function Icon({
  className,
  children,
  strokeWidth = 2,
}: IconProps & { children: React.ReactNode; strokeWidth?: number }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function SunIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </Icon>
  )
}

function MoonIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </Icon>
  )
}

function MonitorIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <path d="M8 21h8m-4-4v4" />
    </Icon>
  )
}

function CheckIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M20 6 9 17l-5-5" />
    </Icon>
  )
}

function ArrowLeftIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m12 19-7-7 7-7M19 12H5" />
    </Icon>
  )
}

function PaintbrushIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m14.622 17.897-10.68-2.913M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z" />
      <path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15" />
    </Icon>
  )
}

function BrushCleaningIcon({ className }: IconProps) {
  return (
    // The brush is a dense shape and looks heavier than the sun of
    // ThemeToggle next to it at the same stroke, so its lines are thinner
    <Icon className={cx(styles.brush, className)} strokeWidth={1.75}>
      <path d="m16 22-1-4" />
      <path d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1" />
      <path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z" />
      <path d="m8 22 1-4" />
    </Icon>
  )
}

// ============================================================================
// State
// ============================================================================

const subscribeNoop = () => () => {}

function useMounted() {
  return React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )
}

function useThemeColor() {
  const [activeColor, setActiveColor] = React.useState(DEFAULT_COLOR)

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("theme-color")
      if (!saved) return
      setActiveColor(saved)
      // Apply the saved color if the app has no inline script for it
      if (!document.documentElement.hasAttribute("data-theme-color")) {
        document.documentElement.setAttribute("data-theme-color", saved)
      }
    } catch {
      // Storage unavailable
    }
  }, [])

  const setColor = (colorName: string) => {
    setActiveColor(colorName)
    document.documentElement.setAttribute("data-theme-color", colorName)
    try {
      localStorage.setItem("theme-color", colorName)
    } catch {
      // Storage unavailable
    }
  }

  return { activeColor, setColor }
}

// Closes a popup on a pointer down outside the container or on Escape
function useDismiss(
  open: boolean,
  ref: React.RefObject<HTMLElement | null>,
  close: () => void,
) {
  const closeRef = React.useRef(close)
  closeRef.current = close

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) closeRef.current()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open, ref])
}

// ============================================================================
// Shared parts
// ============================================================================

type Size = "sm" | "md" | "lg" | "xl"

function ThemeToggleButton({
  className,
  size,
  square,
  iconSize = 20,
}: {
  className?: string
  size?: Size
  square?: boolean
  iconSize?: number
}) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  return (
    <ThemeToggle
      theme={
        mounted ? (resolvedTheme === "dark" ? "dark" : "light") : undefined
      }
      onThemeChange={setTheme}
      size={iconSize}
      data-tc-size={size}
      data-square={square ? "" : undefined}
      className={cx(styles.themeButton, className)}
    />
  )
}

function ColorSwatch({
  color,
  activeColor,
  onSelect,
  ring,
  check = true,
  size = "md",
  checkSize,
  checkShadow,
  hover = "scale",
}: {
  color: (typeof colors)[number]
  activeColor: string
  onSelect: (name: string) => void
  ring?: boolean
  check?: boolean
  size?: Size
  checkSize?: "sm" | "lg"
  checkShadow?: boolean
  hover?: "scale" | "lift" | "nudge"
}) {
  return (
    <button
      type="button"
      data-color={color.name}
      data-size={size}
      data-ring={ring ? "" : undefined}
      data-hover={hover}
      aria-label={color.name}
      aria-pressed={activeColor === color.name}
      onClick={() => onSelect(color.name)}
      className={styles.swatch}
    >
      {check && (
        <span
          className={styles.check}
          data-size={checkSize}
          data-shadow={checkShadow ? "" : undefined}
        >
          <CheckIcon />
        </span>
      )}
    </button>
  )
}

type VariantProps = {
  className?: string
  /** Render in place instead of fixed to the viewport */
  inline?: boolean
}

// Variant 1: Floating Pill with Popup
export function ThemeCustomizerPill({ className, inline }: VariantProps) {
  const { activeColor, setColor } = useThemeColor()
  const [showColors, setShowColors] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const popupId = React.useId()

  useDismiss(showColors, containerRef, () => setShowColors(false))

  // Static positioning passed through className also means inline mode
  const isInline = inline || className?.includes("static")

  return (
    <div
      ref={containerRef}
      data-slot="theme-customizer"
      data-inline={isInline ? "" : undefined}
      className={styles.pillRoot}
    >
      <nav
        className={cx(
          styles.surface,
          styles.pill,
          !isInline && styles.fixed,
          className,
        )}
      >
        <ThemeToggleButton />
        <button
          type="button"
          aria-label="Choose color"
          aria-expanded={showColors}
          aria-controls={popupId}
          className={cx(styles.iconButton, styles.wiggle)}
          onClick={() => setShowColors(!showColors)}
        >
          <BrushCleaningIcon className={styles.icon} />
        </button>
      </nav>

      {showColors && (
        <div
          id={popupId}
          data-inline={isInline ? "" : undefined}
          className={cx(styles.surface, styles.pillPop, styles.pop)}
        >
          {colors.map((c) => (
            <ColorSwatch
              key={c.name}
              color={c}
              activeColor={activeColor}
              onSelect={setColor}
              size={isInline ? "sm" : "md"}
              checkSize={isInline ? "sm" : undefined}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Variant 2: Inline Bar with All Options
const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
]

export function ThemeCustomizerBar({ className }: VariantProps) {
  const { theme, setTheme } = useTheme()
  const mounted = useMounted()
  const { activeColor, setColor } = useThemeColor()

  return (
    <div
      data-slot="theme-customizer"
      className={cx(styles.surface, styles.bar, className)}
    >
      <div className={styles.group}>
        {THEME_OPTIONS.map(({ value, label, icon: OptionIcon }) => {
          const active = mounted && theme === value
          return (
            <button
              key={value}
              type="button"
              aria-label={label}
              aria-pressed={active}
              onClick={() => setTheme(value)}
              className={styles.modeButton}
            >
              <OptionIcon className={styles.icon} />
            </button>
          )
        })}
      </div>

      <div className={styles.divider} data-orientation="vertical" />

      <div className={styles.group} data-gap="wide">
        {colors.map((c) => (
          <ColorSwatch
            key={c.name}
            color={c}
            activeColor={activeColor}
            onSelect={setColor}
            ring
            check={false}
            size="sm"
          />
        ))}
      </div>
    </div>
  )
}

// Variant 3: Vertical Sidebar
export function ThemeCustomizerSidebar({ className, inline }: VariantProps) {
  const { activeColor, setColor } = useThemeColor()

  return (
    <div
      data-slot="theme-customizer"
      data-inline={inline ? "" : undefined}
      className={cx(
        styles.surface,
        styles.sidebar,
        !inline && styles.fixed,
        className,
      )}
    >
      <ThemeToggleButton size="sm" iconSize={16} />

      <div className={styles.divider} data-orientation="horizontal" />

      {colors.map((c) => (
        <ColorSwatch
          key={c.name}
          color={c}
          activeColor={activeColor}
          onSelect={setColor}
          size="lg"
        />
      ))}
    </div>
  )
}

// Variant 4: Bottom Dock (macOS style)
export function ThemeCustomizerDock({ className, inline }: VariantProps) {
  const { activeColor, setColor } = useThemeColor()

  return (
    <div
      data-slot="theme-customizer"
      data-inline={inline ? "" : undefined}
      className={cx(
        styles.surface,
        styles.dock,
        !inline && styles.fixed,
        className,
      )}
    >
      <ThemeToggleButton size="lg" />

      <div className={styles.divider} data-orientation="vertical" />

      {colors.map((c) => (
        <ColorSwatch
          key={c.name}
          color={c}
          activeColor={activeColor}
          onSelect={setColor}
          ring
          size="xl"
          checkSize="lg"
          checkShadow
          hover="lift"
        />
      ))}
    </div>
  )
}

// Variant 5: Minimal Corner
export function ThemeCustomizerCorner({ className, inline }: VariantProps) {
  const { activeColor, setColor } = useThemeColor()
  const [expanded, setExpanded] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const panelId = React.useId()

  useDismiss(expanded, containerRef, () => setExpanded(false))

  return (
    <div
      ref={containerRef}
      data-slot="theme-customizer"
      data-inline={inline ? "" : undefined}
      className={cx(styles.corner, !inline && styles.fixed, className)}
    >
      <button
        type="button"
        aria-label="Theme settings"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded(!expanded)}
        className={styles.cornerButton}
      >
        <PaintbrushIcon className={styles.icon} />
      </button>

      {expanded && (
        <div
          id={panelId}
          className={cx(styles.surface, styles.panel, styles.pop)}
        >
          <ThemeToggleButton size="lg" />

          <div className={styles.divider} data-orientation="horizontal" />

          {colors.map((c) => (
            <ColorSwatch
              key={c.name}
              color={c}
              activeColor={activeColor}
              onSelect={setColor}
              size="xl"
              checkSize="lg"
              hover="nudge"
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Variant 6: Expanding Toolbar
function ToolbarButton({
  children,
  onClick,
  ariaLabel,
  className,
  expanded,
  iconTrigger,
}: {
  children: React.ReactNode
  onClick?: () => void
  ariaLabel?: string
  className?: string
  expanded?: boolean
  /** Mark the button as a trigger for animated icons inside it (hover / focus) */
  iconTrigger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-expanded={expanded}
      data-icon-trigger={iconTrigger ? "" : undefined}
      className={cx(styles.toolbarButton, className)}
    >
      {children}
    </button>
  )
}

type ToolbarProps = VariantProps & {
  /**
   * Custom icon for the theme button. The button then toggles the theme
   * itself, the icon shows the state (for example an animated sun / moon).
   */
  themeIcon?: React.ReactNode
  /**
   * Custom icon for the color button. The button gets data-icon-trigger, so
   * an animated icon inside it plays on hover and focus.
   */
  customizeIcon?: React.ReactNode
}

function ToolbarThemeButton({ children }: { children: React.ReactNode }) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const dark = mounted && resolvedTheme === "dark"
  return (
    <ToolbarButton
      onClick={() => setTheme(dark ? "light" : "dark")}
      ariaLabel={
        mounted
          ? dark
            ? "Switch to light mode"
            : "Switch to dark mode"
          : "Toggle theme"
      }
    >
      {children}
    </ToolbarButton>
  )
}

export function ThemeCustomizerToolbar({
  className,
  inline,
  themeIcon,
  customizeIcon,
}: ToolbarProps) {
  const { activeColor, setColor } = useThemeColor()
  const [isOpen, setIsOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  useDismiss(isOpen, containerRef, () => setIsOpen(false))

  return (
    <div
      data-slot="theme-customizer"
      data-inline={inline ? "" : undefined}
      className={cx(styles.toolbar, !inline && styles.fixed, className)}
      ref={containerRef}
    >
      <div className={cx(styles.surface, styles.toolbarShell)}>
        <div
          className={styles.toolbarTrack}
          data-open={isOpen ? "" : undefined}
        >
          <div className={styles.toolbarInner}>
            {!isOpen ? (
              <div className={styles.toolbarRow}>
                {themeIcon ? (
                  <ToolbarThemeButton>{themeIcon}</ToolbarThemeButton>
                ) : (
                  <ThemeToggleButton square />
                )}
                <ToolbarButton
                  onClick={() => setIsOpen(true)}
                  ariaLabel="Open color picker"
                  expanded={false}
                  className={customizeIcon ? undefined : styles.wiggle}
                  iconTrigger={!!customizeIcon}
                >
                  {customizeIcon ?? (
                    <BrushCleaningIcon className={styles.icon} />
                  )}
                </ToolbarButton>
              </div>
            ) : (
              <div className={styles.toolbarRow} data-open="">
                <ToolbarButton
                  onClick={() => setIsOpen(false)}
                  ariaLabel="Back"
                  expanded
                >
                  <ArrowLeftIcon className={styles.icon} />
                </ToolbarButton>
                <div className={styles.toolbarColors}>
                  {colors.map((c) => (
                    <ColorSwatch
                      key={c.name}
                      color={c}
                      activeColor={activeColor}
                      onSelect={setColor}
                      ring
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Default export - the pill variant
export { ThemeCustomizerPill as ThemeCustomizer }
