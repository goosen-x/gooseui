// Pick a kit by the visitor's task. Each entry describes a working interaction,
// leaving branding, page structure and the choice of individual controls open.
export const siteKits = {
  booking: {
    focus:
      "Show the service, duration and next availability together. Put time selection next to the thing being booked.",
    components: ["booking-calendar", "field", "select", "input", "button"],
    integration:
      "Use Select for a service dropdown and Dialog for a modal flow. Supply slots keyed by local YYYY-MM-DD dates, locale and translated labels. Keep selection across validation errors. Connect onBook in a client boundary.",
    verify:
      "Choose an available time, change it and check the final summary. Handle unavailable days and a rejected submission.",
  },
  store: {
    focus:
      "Let visitors compare the products that matter. Use product-specific attributes for selection, and keep the running order visible.",
    components: ["option-picker", "sheet", "button", "select"],
    integration:
      "Derive item counts, prices and the order summary from one basket. Distinguish variants. Give the sheet an accessible title and keep the return focus on its trigger.",
    verify:
      "Add two variants, edit quantities, remove the last item and check totals and the empty basket.",
  },
  portfolio: {
    focus:
      "Lead with one complete project and a strong crop. Vary the rhythm of subsequent work using scale, captions and negative space.",
    components: ["masonry-grid", "image-viewer", "button"],
    integration:
      "Pair each image with a real caption and intrinsic dimensions. Keep original aspect ratios in the viewer and provide a direct contact path.",
    verify:
      "Open a project by keyboard, inspect it on a phone, close the viewer and check focus returns to its opener.",
  },
  dashboard: {
    focus:
      "Open with the answer in one sentence: is everything fine, or what needs attention, with links to it. Then the relevant trend, then the records.",
    components: [
      "data-table",
      "chart",
      "badge",
      "alert",
      "progress",
      "relative-time",
      "empty",
      "select",
    ],
    integration:
      "Derive the chart and rows from the same filtered records. Match every series.values length to categories. Show units and time range. Say in words how old the data is and what a colour means. Keep raw errors folded under a plain sentence.",
    verify:
      "Change the range, sort records and trigger an empty result. Check that the summary and detail still agree. Run check_screen on every screen at phone and desktop width.",
  },
  product: {
    focus:
      "Demonstrate the actual product benefit in the first screen. Let a visitor change an input and see the output before committing.",
    components: ["tabs", "button", "details-accordion"],
    integration:
      "Make each tab reveal a real scenario. Use a single primary action, lead it to a working trial or request form and answer specific objections near it.",
    verify:
      "Switch scenarios by keyboard and complete the primary action on mobile. Check validation and the resulting state.",
  },
  editorial: {
    focus:
      "Give the lead story a clear typographic hierarchy. Alternate short summaries with sustained reading and image captions.",
    components: ["searchbar", "toc-scrollspy", "share-buttons"],
    integration:
      "Use stable heading IDs, keep anchors clear of the header and supply a search fetcher that respects cancellation. Link results to the right story.",
    verify:
      "Open a search result, follow an anchor, navigate back and check a no-results query.",
  },
} as const
