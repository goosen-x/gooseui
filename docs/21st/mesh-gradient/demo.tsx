import { MeshGradient } from "./mesh-gradient"

export default function MeshGradientDemo() {
  return (
    <div className="flex min-h-[520px] h-svh w-full bg-background p-4 sm:p-6">
      <section className="relative flex w-full flex-1 items-center justify-center overflow-hidden rounded-3xl border border-border bg-background px-6 py-16">
        <MeshGradient blur={90} blobOpacity={0.75} grain={0.12} />

        <div className="relative flex max-w-xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 text-xs font-medium text-foreground backdrop-blur">
            <span className="size-1.5 rounded-full bg-primary" />
            Now in public beta
          </span>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-6xl">
            Ship your next launch in a weekend
          </h1>

          <p className="mt-4 max-w-md text-base text-pretty text-foreground/75 sm:text-lg">
            Hosting, auth and payments wired up for you. Write the product, we
            handle the plumbing.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#start"
              className="inline-flex h-11 cursor-pointer items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-[transform,opacity] outline-none hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98]"
            >
              Start building
            </a>
            <a
              href="#docs"
              className="inline-flex h-11 cursor-pointer items-center rounded-full border border-border bg-background/70 px-6 text-sm font-medium text-foreground backdrop-blur transition-colors outline-none hover:bg-background focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Read the docs
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
