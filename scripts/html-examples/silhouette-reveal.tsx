import { readFileSync } from "node:fs"
import { SilhouetteReveal } from "@/registry/gooseui/ui/silhouette-reveal"

// Силуэт рисуется CSS-маской, а маска с чужого домена грузится только с CORS (у gooseui.pro его нет).
// Поэтому в примере картинка встроена как data: URL — копия работает где угодно, в том числе в CodePen.
const owl = readFileSync("public/demo/silhouette-reveal/owl.svg", "utf8").trim()
const src = `data:image/svg+xml,${encodeURIComponent(owl)}`

export default function Example() {
  return <SilhouetteReveal src={src} alt="Owl" className="size-48" />
}
