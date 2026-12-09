import { HoverScrollScreenshot } from "./hover-scroll-screenshot"

import type { CSSProperties, ReactNode } from "react"

// Theme-driven artwork instead of photos: the preview sandbox blocks
// third-party image requests, and this way the page follows light and dark mode.
const chart = (n: number) => `var(--color-chart-${n}, var(--color-primary))`
const art = (a: number, b: number): CSSProperties => ({
  backgroundImage: `radial-gradient(circle at 20% 15%, ${chart(a)}, transparent 60%), radial-gradient(circle at 85% 90%, ${chart(b)}, transparent 55%)`,
})

function Art({ a, b, className, children }: { a: number; b: number; className?: string; children?: ReactNode }) {
  return (
    <div aria-hidden="true" className={`relative overflow-hidden bg-muted ${className ?? ""}`} style={art(a, b)}>
      {children}
    </div>
  )
}

/** A product dashboard drawn with divs, sitting in the hero artwork */
function AppMock() {
  const bars = [38, 62, 48, 80, 56, 92, 70, 84]
  return (
    <div className="absolute inset-x-[8%] top-[14%] bottom-0 flex rounded-t-xl border border-border bg-background/90 shadow-xl backdrop-blur">
      <div className="hidden w-1/5 flex-col gap-2 border-r border-border p-3 @md:flex">
        <div className="h-2 w-3/4 rounded-full bg-foreground/70" />
        <div className="mt-2 h-1.5 w-full rounded-full bg-muted-foreground/30" />
        <div className="h-1.5 w-2/3 rounded-full bg-muted-foreground/30" />
        <div className="h-1.5 w-5/6 rounded-full bg-primary/60" />
        <div className="h-1.5 w-1/2 rounded-full bg-muted-foreground/30" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="grid grid-cols-3 gap-2">
          {["$48.2k", "2,318", "4.6%"].map((v) => (
            <div key={v} className="rounded-md border border-border p-2">
              <div className="h-1 w-8 rounded-full bg-muted-foreground/30" />
              <div className="mt-1.5 text-xs font-semibold">{v}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-1 items-end gap-2">
          {bars.map((h, i) => (
            <div key={i} className="flex-1 rounded-t bg-primary/80" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </div>
  )
}

const features = [
  {
    title: "Brand systems",
    text: "Logos, type and color that hold up from a favicon to a billboard.",
    art: [1, 2],
  },
  {
    title: "Product design",
    text: "Flows tested with real users before a single line of code ships.",
    art: [3, 4],
  },
  {
    title: "Web development",
    text: "Fast, accessible sites your team can edit without calling us.",
    art: [5, 2],
  },
]

const plans = [
  { name: "Sprint", price: "$4,800", note: "Two-week design sprint" },
  { name: "Launch", price: "$12,000", note: "Site design and build", featured: true },
  { name: "Partner", price: "$6,500/mo", note: "Ongoing product team" },
]

// Inside the viewport @md:/@lg: respond to the frame width, not the window.
/** A full landing page rendered as tall content, so it stays crisp and follows the theme. */
function StudioLanding() {
  return (
    <div className="bg-background text-foreground">
      <header className="flex items-center justify-between px-5 @md:px-8 py-5">
        <span className="text-sm font-semibold tracking-tight">Northwind</span>
        <nav className="hidden gap-5 @md:flex text-xs text-muted-foreground">
          <span>Work</span>
          <span>Services</span>
          <span>Pricing</span>
        </nav>
        <span className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
          Book a call
        </span>
      </header>

      <section className="px-5 @md:px-8 pt-8 pb-10">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Design studio, est. 2016
        </p>
        <h1 className="mt-3 max-w-lg text-2xl @lg:text-4xl leading-[1.05] font-semibold tracking-tight">
          We design products people actually enjoy using.
        </h1>
        <p className="mt-4 max-w-md text-sm text-muted-foreground">
          A small senior team for startups that need a brand, a product and a
          site that ship on the same week.
        </p>
        <Art a={1} b={4} className="mt-8 aspect-[15/7] w-full rounded-xl">
          <AppMock />
        </Art>
      </section>

      <section className="grid grid-cols-2 gap-4 border-y @md:grid-cols-4 border-border px-5 @md:px-8 py-6 text-center text-xs font-semibold tracking-widest text-muted-foreground uppercase">
        <span>Lumen</span>
        <span>Orbital</span>
        <span>Fieldwork</span>
        <span>Kestrel</span>
      </section>

      <section className="px-5 @md:px-8 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">What we do</h2>
        <div className="mt-6 grid gap-4 @md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="overflow-hidden rounded-lg border border-border bg-card">
              <Art a={f.art[0]} b={f.art[1]} className="aspect-[3/2] w-full" />
              <div className="p-4">
                <p className="text-sm font-medium">{f.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-5 @md:mx-8 grid items-center @md:grid-cols-[1fr_1.2fr] gap-8 rounded-2xl bg-muted p-5 @md:p-8">
        <Art a={2} b={5} className="flex aspect-[5/4] w-full items-center justify-center rounded-xl">
          <span className="flex size-20 items-center justify-center rounded-full bg-background text-2xl font-semibold shadow-lg">
            MC
          </span>
        </Art>
        <blockquote>
          <p className="text-lg leading-snug font-medium">
            “They rebuilt our onboarding in three weeks. Activation went from
            31% to 54% the month after launch.”
          </p>
          <footer className="mt-4 text-xs text-muted-foreground">
            Maya Chen, Head of Product at Orbital
          </footer>
        </blockquote>
      </section>

      <section className="px-5 @md:px-8 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">Pricing</h2>
        <div className="mt-6 grid gap-4 @md:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={
                p.featured
                  ? "rounded-lg border border-primary bg-primary p-5 text-primary-foreground"
                  : "rounded-lg border border-border bg-card p-5"
              }
            >
              <p className="text-sm font-medium">{p.name}</p>
              <p className="mt-3 text-2xl font-semibold tracking-tight">{p.price}</p>
              <p className="mt-1 text-xs opacity-70">{p.note}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="flex items-center justify-between border-t border-border px-5 @md:px-8 py-6 text-xs text-muted-foreground">
        <span>© 2026 Northwind Studio</span>
        <span>Made in Lisbon</span>
      </footer>
    </div>
  )
}

export default function HoverScrollScreenshotDemo() {
  return (
    <div className="flex min-h-[520px] h-svh w-full items-center justify-center bg-background p-6 sm:p-10">
      <HoverScrollScreenshot
        alt="Northwind Studio landing page, scrolls on hover"
        browser
        url="northwind.studio"
        hint="Hover to scroll"
        duration={7000}
        className="max-w-3xl"
      >
        <StudioLanding />
      </HoverScrollScreenshot>
    </div>
  )
}
