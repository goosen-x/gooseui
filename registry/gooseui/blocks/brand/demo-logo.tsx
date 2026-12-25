/**
 * Logo of Arkelmo, an invented company used in the example data of every block.
 * Pass your own mark through the `logo` prop or replace this file.
 */
export function DemoLogo({ className = "size-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      fill="var(--header-accent, var(--primary))"
    >
      <path d="M11.25 0v11.25H0A11.25 11.25 0 0 1 11.25 0z" />
      <path d="M12.75 0A11.25 11.25 0 0 1 24 11.25H12.75z" opacity=".55" />
      <path d="M0 12.75h11.25V24H0z" opacity=".55" />
      <path d="M12.75 12.75H24V24a11.25 11.25 0 0 1-11.25-11.25z" />
    </svg>
  )
}
