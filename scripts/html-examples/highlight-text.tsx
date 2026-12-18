import { HighlightText } from "@/registry/gooseui/effects/highlight-text"

export default function Example() {
  return (
    <HighlightText
      text="Crème brûlée with fresh berries"
      query="creme berries"
      ignoreDiacritics
    />
  )
}
