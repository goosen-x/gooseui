import MorphingHeader from "@/components/ui/morphing-header"

const SECTIONS = [
  "Fast by default",
  "Themes out of the box",
  "Accessible",
  "Composable",
  "Typed props",
  "Zero config",
]

export default function Demo() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-6">
      <div className="h-[480px] w-full max-w-3xl overflow-y-auto rounded-lg border bg-background">
        <MorphingHeader
          brand="Acme"
          links={[
            { label: "Features", href: "#features" },
            { label: "Pricing", href: "#pricing" },
            { label: "Docs", href: "#docs" },
          ]}
          cta="Get started"
          compactThreshold={80}
        />
        <div className="space-y-4 p-6">
          <p className="rounded-md bg-muted px-3 py-2 text-center text-sm text-muted-foreground">
            Scroll down inside this frame: the header shrinks, the logo gets
            smaller and a border with a shadow appears.
          </p>
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="rounded-lg border bg-card p-4">
              <h3 className="mb-2 font-medium text-card-foreground">
                {SECTIONS[i % SECTIONS.length]}
              </h3>
              <div className="mb-2 h-3 w-3/4 rounded bg-muted" />
              <div className="h-3 w-1/2 rounded bg-muted/60" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
