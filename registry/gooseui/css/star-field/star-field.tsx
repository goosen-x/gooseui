import styles from "./star-field.module.css"

/** Place inside a positioned, isolated container. */
export function StarField({ className }: { className?: string }) {
  return (
    <div
      data-slot="star-field"
      aria-hidden="true"
      className={[styles.field, className].filter(Boolean).join(" ")}
    >
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  )
}
