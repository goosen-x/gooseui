// GooseUI Baseline Status: the Baseline icon and label are static markup (a snapshot of
// web-features data). Panels with data-check also test the visitor's browser and add a row:
// "Your browser supports …" in green or "does not support" in red. The row is added only after
// the check ran, so no wrong answer flashes first.
const CHECKS = {
  "view-transitions": { label: "View Transitions", test: () => typeof document.startViewTransition === "function" },
  popover: { label: "Popover API", test: () => "popover" in HTMLElement.prototype },
  has: { label: ":has()", test: () => CSS.supports("selector(:has(*))") },
  "container-queries": { label: "Container Queries", test: () => CSS.supports("container-type", "inline-size") },
  "web-share": { label: "Web Share", test: () => "share" in navigator },
}

for (const panel of document.querySelectorAll(".goose-baseline-status__panel")) {
  const check = CHECKS[panel.dataset.check]
  if (!check) continue
  let supported = false
  try {
    supported = Boolean(check.test())
  } catch {
    supported = false
  }
  const row = document.createElement("div")
  row.className = "goose-baseline-status__check"
  row.dataset.supported = String(supported)
  row.innerHTML = `<svg class="goose-baseline-status__check-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#goose-baseline-check-${supported ? "yes" : "no"}"/></svg><span>${supported ? "Your browser supports" : "Your browser does not support"} ${check.label}</span>`
  panel.append(row)
}
