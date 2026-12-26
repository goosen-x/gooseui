import { HeaderFloating } from "@/registry/gooseui/blocks/headers/header-floating"
import { HeaderReveal } from "@/registry/gooseui/blocks/headers/header-reveal"

/** A sketched page, so that a header has something to float over and scroll by. */
export function DemoPage({ hint }: { hint?: string }) {
  return (
    <div data-demo-page aria-hidden="true">
      {hint && (
        <p className="pb-6 text-center text-sm text-muted-foreground">{hint}</p>
      )}
      <img
        src="/demo/carousel/hills.webp"
        alt=""
        className="h-[34rem] w-full object-cover"
      />
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-14 lg:px-8">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="grid gap-5 pb-14">
            <div className="h-10 w-1/2 rounded-lg bg-muted" />
            <div className="h-4 w-2/3 rounded bg-muted/70" />
            <div className="grid grid-cols-3 gap-5">
              <div className="h-48 rounded-xl bg-muted" />
              <div className="h-48 rounded-xl bg-muted" />
              <div className="h-48 rounded-xl bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function HeaderFloatingDemo() {
  return (
    <>
      <HeaderFloating overlay />
      <DemoPage />
    </>
  )
}

export function HeaderFloatingSplitDemo() {
  return (
    <>
      <HeaderFloating overlay split />
      <DemoPage />
    </>
  )
}

export function HeaderRevealDemo() {
  return (
    <>
      <HeaderReveal revealAfter="24rem" />
      <DemoPage hint="↓ Scroll down, then a little up ↑" />
    </>
  )
}
