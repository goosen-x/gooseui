import { MasonryGrid, MasonryItem } from "@/registry/gooseui/ui/masonry-grid"

const notes = [
  "Ship the pricing page before Friday.",
  "Interview notes: people want a dark theme, an export to CSV and a way to share a read-only link with clients.",
  "Coffee with Mei.",
  "Release checklist: changelog, screenshots, version bump, tag, announcement.",
  "Idea: keyboard shortcuts for the editor.",
  "Fix the flaky upload test. It fails about once in twenty runs on CI, never locally.",
]

export default function Example() {
  return (
    <MasonryGrid as="ul" minColumnWidth={180} gap={12} aria-label="Notes">
      {notes.map((note) => (
        <MasonryItem as="li" key={note}>
          <p className="rounded-xl border bg-card p-4 text-sm">{note}</p>
        </MasonryItem>
      ))}
    </MasonryGrid>
  )
}
