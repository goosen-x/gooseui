import { ArrowRight } from "lucide-react"
import type { ComponentType } from "react"
import { HeaderCapsule } from "@/registry/gooseui/blocks/headers/header-capsule"
import { HeaderFloating } from "@/registry/gooseui/blocks/headers/header-floating"
import { HeaderMegaMenu } from "@/registry/gooseui/blocks/headers/header-mega-menu"
import { HeaderReveal } from "@/registry/gooseui/blocks/headers/header-reveal"

/** A page under the header: a photo to lie over and enough length to scroll. */
export function DemoPage({ hint }: { hint?: string }) {
  return (
    <div data-demo-page aria-hidden="true">
      <div className="relative">
        <img
          src="/demo/carousel/hills.webp"
          alt=""
          className="h-[40rem] w-full object-cover"
        />
        {hint && (
          <p
            data-demo-hint
            className="absolute inset-x-0 top-1/2 mx-auto w-fit rounded-full bg-background/85 px-4 py-2 text-sm text-foreground"
          >
            {hint}
          </p>
        )}
      </div>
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

/** A block preview: the header with a page under it. */
export function onDemoPage(Header: ComponentType, hint?: string) {
  return function HeaderOnDemoPage() {
    return (
      <>
        <Header />
        <DemoPage hint={hint} />
      </>
    )
  }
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

/** The capsule hangs over the photo, so the page starts under it */
export function HeaderCapsuleDemo() {
  return (
    <>
      <HeaderCapsule />
      <div className="md:-mt-[4.625rem]">
        <DemoPage />
      </div>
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

const SECTIONS = {
  Cities: [
    "The night bus that changed a district",
    "What happens when a street goes quiet",
    "Tomatoes on the ninth floor",
    "A railway station becomes a library",
  ],
  Science: [
    "Life three kilometres under water",
    "How birds remember the way home",
    "A lab where light almost stops",
  ],
  Food: [
    "Why bread smells better in the morning",
    "One soup, eleven countries",
    "Tea that grows in the fog",
  ],
  Design: ["A chair you can post in an envelope", "Road signs drawn by hand"],
  Travel: ["Across the mountains by night train", "Paper maps are back"],
}

export function HeaderMegaMenuFullDemo() {
  return (
    <>
      <HeaderMegaMenu
        panel="full"
        labels={{ menu: "Sections", cta: "Subscribe" }}
        signInHref={null}
        links={[
          { label: "Photo", href: "#photo" },
          { label: "Podcasts", href: "#podcasts" },
        ]}
        categories={Object.entries(SECTIONS).map(([label, titles]) => ({
          id: label.toLowerCase(),
          label,
          links: titles.map((title) => ({
            label: title,
            href: `#${title.toLowerCase().replaceAll(" ", "-")}`,
          })),
          footer: (
            <a
              href={`#${label.toLowerCase()}`}
              className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Go to section
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </a>
          ),
        }))}
      />
      <DemoPage />
    </>
  )
}
