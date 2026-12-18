import { ScrollProgress } from "@/registry/gooseui/ui/scroll-progress"

const chapters = ["Getting started", "Installation", "Theming", "Components", "Accessibility", "FAQ"]

export default function Example() {
  return (
    <div className="h-64 overflow-y-auto rounded-lg border">
      <ScrollProgress target="nearest" className="bg-background px-4 py-2" />
      <div className="space-y-6 p-4">
        {chapters.map((title) => (
          <section key={title} className="space-y-2">
            <h3 className="font-medium">{title}</h3>
            <p className="text-sm text-muted-foreground">
              Scroll inside this box: the bar at the top shows how far you are.
            </p>
          </section>
        ))}
      </div>
    </div>
  )
}
