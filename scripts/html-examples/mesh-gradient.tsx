import { MeshGradient } from "@/registry/gooseui/effects/mesh-gradient"

export default function Hero() {
  return (
    <section className="relative h-96 overflow-hidden bg-background">
      <MeshGradient />
      <h1 className="relative">Your headline</h1>
    </section>
  )
}
