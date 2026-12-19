"use client"

import * as React from "react"
import styles from "./otp-input.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

type InputOTPStatus = "idle" | "pending" | "success" | "error"

type InputOTPContextValue = {
  value: string
  maxLength: number
  focused: boolean
}

const InputOTPContext = React.createContext<InputOTPContextValue>({
  value: "",
  maxLength: 0,
  focused: false,
})

type InputOTPProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "maxLength" | "pattern"
> & {
  /** Number of cells. */
  maxLength: number
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Called once when every cell is filled. */
  onComplete?: (value: string) => void
  /** Regular expression a single character has to match. Digits only by default. */
  pattern?: string
  containerClassName?: string
  /** Result of checking the code: pending locks the input, success and error colour the group. Success is green, override it with the --gooseui-otp-success CSS variable. */
  status?: InputOTPStatus
}

const DIGITS = "^[0-9]+$"

const InputOTP = React.forwardRef<HTMLInputElement, InputOTPProps>(
  (
    {
      className,
      containerClassName,
      status = "idle",
      maxLength,
      value: valueProp,
      defaultValue = "",
      onChange,
      onComplete,
      pattern = DIGITS,
      onFocus,
      onBlur,
      children,
      ...props
    },
    ref,
  ) => {
    const [inner, setInner] = React.useState(defaultValue)
    const [focused, setFocused] = React.useState(false)
    const value = valueProp ?? inner
    const allowed = React.useMemo(() => new RegExp(pattern), [pattern])
    const innerRef = React.useRef<HTMLInputElement>(null)
    React.useImperativeHandle(ref, () => innerRef.current as HTMLInputElement)

    const update = (raw: string) => {
      const next = Array.from(raw)
        .filter((char) => allowed.test(char))
        .join("")
        .slice(0, maxLength)
      if (valueProp === undefined) setInner(next)
      if (next !== value) {
        onChange?.(next)
        if (next.length === maxLength) onComplete?.(next)
      }
    }

    // the caret always stays at the end, cells are not editable one by one
    const toEnd = (el: HTMLInputElement) => {
      const end = el.value.length
      el.setSelectionRange(end, end)
    }

    const numeric = pattern === DIGITS

    return (
      <InputOTPContext.Provider value={{ value, maxLength, focused }}>
        <div data-status={status} className={styles.scope}>
          <div
            data-slot="input-otp"
            className={cx(styles.root, containerClassName)}
          >
            {children}
            <input
              ref={innerRef}
              data-slot="input-otp-input"
              type="text"
              inputMode={numeric ? "numeric" : "text"}
              autoComplete="one-time-code"
              spellCheck={false}
              autoCapitalize="off"
              {...props}
              value={value}
              maxLength={maxLength}
              onChange={(e) => update(e.target.value)}
              onSelect={(e) => toEnd(e.currentTarget)}
              onFocus={(e) => {
                setFocused(true)
                toEnd(e.currentTarget)
                onFocus?.(e)
              }}
              onBlur={(e) => {
                setFocused(false)
                onBlur?.(e)
              }}
              disabled={status === "pending" || props.disabled}
              aria-invalid={status === "error" ? true : props["aria-invalid"]}
              className={cx(styles.input, className)}
            />
          </div>
        </div>
      </InputOTPContext.Provider>
    )
  },
)
InputOTP.displayName = "InputOTP"

function InputOTPGroup({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cx(styles.group, className)}
      {...props}
    >
      {children}
    </div>
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const { value, maxLength, focused } = React.useContext(InputOTPContext)
  const char = value[index]
  const isActive =
    focused && index === Math.min(value.length, Math.max(maxLength - 1, 0))
  const hasFakeCaret = isActive && index === value.length

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cx(styles.slot, className)}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className={styles.caretBox}>
          <div className={styles.caret} />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      className={styles.separator}
      role="separator"
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={styles.separatorIcon}
      >
        <path d="M5 12h14" />
      </svg>
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
