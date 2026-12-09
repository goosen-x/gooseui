"use client"

import { MorphingHeader, MorphingLogo, MorphingNav } from "./morphing-header"

const links = [
  { label: "Product", href: "#product" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
  { label: "Changelog", href: "#changelog" },
]

const features = [
  {
    title: "Realtime sync",
    text: "Every edit lands on every device in under 100 ms, even on a slow connection.",
  },
  {
    title: "Offline first",
    text: "Keep working on a plane. Changes merge cleanly when you are back online.",
  },
  {
    title: "Granular access",
    text: "Share a single page, a folder or the whole workspace with view or edit rights.",
  },
  {
    title: "Version history",
    text: "Scroll back through every change and restore any version in one click.",
  },
  {
    title: "Fast search",
    text: "Find any note, file or comment across the workspace as you type.",
  },
  {
    title: "Open API",
    text: "Automate the boring parts with webhooks and a typed REST API.",
  },
]

function Mark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 17 10 7l4 6 2-3 4 7" />
    </svg>
  )
}

export default function MorphingHeaderDemo() {
  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-8">
      <div
        tabIndex={0}
        aria-label="Scrollable page preview"
        className="h-[min(640px,calc(100svh-4rem))] min-h-[440px] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border bg-background shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MorphingHeader compactThreshold={120}>
          <a
            href="#"
            className="flex cursor-pointer items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MorphingLogo fullSize={44} compactSize={30}>
              <Mark />
            </MorphingLogo>
            <span className="text-lg font-semibold tracking-tight text-foreground">
              Northwind
            </span>
          </a>
          <div className="flex items-center gap-6">
            <MorphingNav className="hidden md:flex">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="cursor-pointer rounded-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {link.label}
                </a>
              ))}
            </MorphingNav>
            <a
              href="#start"
              className="inline-flex h-9 cursor-pointer items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm outline-none transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:bg-primary/80"
            >
              Start free
            </a>
          </div>
        </MorphingHeader>

        <main className="px-6 pb-16 sm:px-10">
          <section className="mx-auto max-w-2xl pb-12 pt-14 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              Scroll inside this frame to see the header morph
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              The workspace that keeps up with your team
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Notes, docs and tasks in one calm place. Northwind syncs in real time and works offline.
            </p>
          </section>

          <section className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-xl border border-border bg-card p-5 text-card-foreground"
              >
                <h2 className="font-medium">{feature.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.text}
                </p>
              </article>
            ))}
          </section>
        </main>
      </div>
    </div>
  )
}
