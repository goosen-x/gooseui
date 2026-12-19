import { type CSSProperties, type ReactNode, useId } from "react"
import {
  CookieConsentStore,
  type CookieConsentValue,
} from "./cookie-consent.client"
import styles from "./cookie-consent.module.css"

export {
  type CookieConsentStatus,
  type CookieConsentValue,
  useCookieConsent,
} from "./cookie-consent.client"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type CookieCategory = {
  id: string
  label: string
  description?: string
  /** Always enabled, the switch is locked */
  required?: boolean
  /** Initial switch state in the settings panel */
  defaultEnabled?: boolean
}

export type CookieConsentLabels = {
  title: ReactNode
  description: ReactNode
  accept: string
  decline: string
  customize: string
  save: string
  close: string
}

export type CookieConsentProps = {
  /** localStorage key used to store the choice */
  storageKey?: string
  /** "bar" is a strip along the bottom edge, "card" sits in a corner */
  variant?: "bar" | "card"
  /** "fixed" pins to the viewport, "absolute" stays inside the nearest positioned parent */
  position?: "fixed" | "absolute"
  /** Corner for the card variant */
  side?: "left" | "right"
  /** Optional cookie categories with switches */
  categories?: CookieCategory[]
  labels?: Partial<CookieConsentLabels>
  /** Delay before the banner appears, ms */
  delay?: number
  /** Show the cookie icon */
  showIcon?: boolean
  /** Client components only: called after the choice is stored */
  onAccept?: (value: CookieConsentValue) => void
  onDecline?: (value: CookieConsentValue) => void
  className?: string
}

const defaultLabels: CookieConsentLabels = {
  title: "We use cookies",
  description:
    "Cookies help us keep the site working and understand how it is used. You can accept all of them or decline the optional ones.",
  accept: "Accept all",
  decline: "Decline",
  customize: "Customize",
  save: "Save choice",
  close: "Close",
}

// Non-modal <dialog open> + <form method="dialog">: the buttons close it without JS.
// Entry and exit are CSS transitions on [open] with @starting-style.
function CookieIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
      <path d="M8.5 8.5v.01" />
      <path d="M16 15.5v.01" />
      <path d="M12 12v.01" />
      <path d="M11 17v.01" />
      <path d="M7 14v.01" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

export function CookieConsent({
  storageKey = "cookie-consent",
  variant = "bar",
  position = "fixed",
  side = "right",
  categories,
  labels: labelsProp,
  delay = 0,
  showIcon = true,
  onAccept,
  onDecline,
  className,
}: CookieConsentProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const id = useId()
  const dialogId = `${id}-cookie`
  const titleId = `${id}-title`
  const descId = `${id}-desc`
  const hasCategories = Boolean(categories?.length)

  // Runs while the HTML is parsed: hides the banner before the first paint if a choice is stored
  const hideIfAnswered =
    `try{localStorage.getItem(${JSON.stringify(storageKey)})&&document.getElementById(${JSON.stringify(dialogId)}).removeAttribute("open")}catch(e){}`.replace(
      /</g,
      "\\u003c",
    )

  return (
    <>
      <dialog
        id={dialogId}
        open
        // The inline script may remove "open" before hydration
        suppressHydrationWarning
        aria-labelledby={titleId}
        aria-describedby={descId}
        data-slot="cookie-consent"
        data-variant={variant}
        data-position={position}
        data-side={side}
        style={{ "--cc-delay": `${delay}ms` } as CSSProperties}
        className={cx(styles.root, className)}
      >
        <script dangerouslySetInnerHTML={{ __html: hideIfAnswered }} />
        <form method="dialog" className={styles.panel}>
          <button
            type="submit"
            value="declined"
            aria-label={labels.close}
            className={styles.close}
          >
            <XIcon className={styles.icon} />
          </button>

          <div className={styles.row}>
            {showIcon && (
              <div aria-hidden className={styles.badge}>
                <CookieIcon className={styles.badgeIcon} />
              </div>
            )}

            <div className={styles.text}>
              <p id={titleId} className={styles.title}>
                {labels.title}
              </p>
              <div id={descId} className={styles.description}>
                {labels.description}
              </div>
            </div>

            <div className={styles.actions}>
              <button
                type="submit"
                value="accepted"
                className={styles.button}
                data-variant="primary"
              >
                {labels.accept}
              </button>
              <button
                type="submit"
                value="declined"
                className={styles.button}
                data-variant="outline"
              >
                {labels.decline}
              </button>
              {hasCategories && (
                <details className={styles.settings}>
                  <summary className={styles.button} data-variant="ghost">
                    {labels.customize}
                  </summary>
                  <div className={styles.settingsBody}>
                    <ul className={styles.categories}>
                      {categories?.map((c) => (
                        <CategorySwitch key={c.id} category={c} />
                      ))}
                    </ul>
                    <div className={styles.settingsActions}>
                      <button
                        type="submit"
                        value="custom"
                        className={styles.button}
                        data-variant="primary"
                      >
                        {labels.save}
                      </button>
                      <button
                        type="submit"
                        value="accepted"
                        className={styles.button}
                        data-variant="outline"
                      >
                        {labels.accept}
                      </button>
                    </div>
                  </div>
                </details>
              )}
            </div>
          </div>
        </form>
      </dialog>
      <CookieConsentStore
        dialogId={dialogId}
        storageKey={storageKey}
        onAccept={onAccept}
        onDecline={onDecline}
      />
    </>
  )
}

function CategorySwitch({ category }: { category: CookieCategory }) {
  const id = useId()
  return (
    <li className={styles.category}>
      <div className={styles.categoryText}>
        <label htmlFor={id} className={styles.categoryLabel}>
          {category.label}
        </label>
        {category.description && (
          <p className={styles.categoryDescription}>{category.description}</p>
        )}
      </div>
      <span className={styles.switch}>
        <input
          id={id}
          type="checkbox"
          role="switch"
          name={category.id}
          // No form owner: Enter in a switch must not submit and accept everything
          form=""
          data-cc-category=""
          data-required={category.required ? "" : undefined}
          defaultChecked={Boolean(category.required || category.defaultEnabled)}
          disabled={category.required}
          className={styles.switchInput}
        />
        <span aria-hidden className={styles.track}>
          <span className={styles.thumb} />
        </span>
      </span>
    </li>
  )
}
