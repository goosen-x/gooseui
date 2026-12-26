const rows = [
  {
    image: "/demo/corner-badge/course.webp",
    title: "Web basics",
    price: "$180",
  },
  {
    image: "/demo/corner-badge/product-headphones.webp",
    title: "Workbook",
    price: "$48",
  },
]

export default function CardPreview() {
  return (
    <div className="flex w-full max-w-44 flex-col items-end gap-1">
      <div className="relative grid size-6 place-items-center rounded-md bg-accent text-accent-foreground">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-3.5 mask-[radial-gradient(circle_at_.875rem_0,transparent_.45rem,black_.48rem)]"
        >
          <path d="M9 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0M20 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
        <span className="absolute top-0 right-0 grid size-3 place-items-center rounded-full bg-[color-mix(in_oklab,var(--primary)_78%,black)] text-[.5rem] leading-none font-semibold text-primary-foreground dark:bg-primary">
          3
        </span>
      </div>
      <div className="w-full rounded-md border bg-popover text-popover-foreground shadow-md">
        <div className="space-y-1 p-1.5">
          {rows.map((row) => (
            <div key={row.title} className="flex items-center gap-1.5">
              <img
                src={row.image}
                alt=""
                className="size-4 shrink-0 rounded-sm object-cover"
              />
              <span className="min-w-0 flex-1 truncate text-[.625rem] leading-4 font-medium">
                {row.title}
              </span>
              <span className="text-[.625rem] leading-4 tabular-nums">
                {row.price}
              </span>
            </div>
          ))}
        </div>
        <div className="border-t p-1.5">
          <div className="rounded-sm bg-primary py-0.5 text-center text-[.625rem] leading-3 font-medium text-primary-foreground">
            Checkout
          </div>
        </div>
      </div>
    </div>
  )
}
