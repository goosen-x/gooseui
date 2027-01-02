"use client"

import {
  MasonryGrid,
  MasonryItem,
  masonryRef,
} from "@/registry/gooseui/ui/masonry-grid"

export function OrderedExample() {
  return (
    <MasonryGrid
      layout="masonry"
      ref={masonryRef}
      minColumnWidth="14rem"
      className="rounded-lg bg-muted/30 p-4 sm:p-6"
    >
      {[7, 11, 6, 9, 6, 8, 5, 7].map((height, i) => (
        <MasonryItem
          key={i + "-" + height}
          className="rounded-md bg-muted p-3 font-mono text-sm"
          style={{ minHeight: height + "rem" }}
        >
          {i + 1}
        </MasonryItem>
      ))}
    </MasonryGrid>
  )
}
