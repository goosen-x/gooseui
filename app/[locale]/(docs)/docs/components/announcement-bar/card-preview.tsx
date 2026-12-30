export default function CardPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center p-3">
      <div className="w-full max-w-[230px] overflow-hidden rounded-lg border bg-background shadow-sm">
        <div className="flex h-7 items-center gap-1.5 bg-[color-mix(in_oklab,var(--primary)_78%,black)] px-2 text-primary-foreground dark:bg-primary">
          <span className="rounded-full bg-primary-foreground px-1.5 text-[9px] leading-4 font-semibold text-[color-mix(in_oklab,var(--primary)_78%,black)] dark:text-primary">
            −30%
          </span>
          <span className="min-w-0 flex-1 truncate text-[10px] font-medium">
            Sale
          </span>
          <span className="text-[10px] font-semibold tabular-nums">
            02d 14h
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="size-3 shrink-0"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </div>
        <div aria-hidden className="flex h-8 items-center gap-2 border-b px-2">
          <div className="size-3.5 rounded-full bg-primary" />
          <div className="h-1.5 w-8 rounded bg-muted" />
          <div className="h-1.5 w-8 rounded bg-muted" />
          <div className="ms-auto h-3.5 w-9 rounded bg-muted" />
        </div>
        <div aria-hidden className="space-y-1.5 p-3">
          <div className="h-2 w-1/2 rounded bg-muted" />
          <div className="h-1.5 w-3/4 rounded bg-muted/70" />
        </div>
      </div>
    </div>
  )
}
