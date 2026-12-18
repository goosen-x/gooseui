import { GlitchText } from "@/registry/gooseui/effects/glitch-text"

export default function Page() {
  return (
    <div className="p-8">
      <GlitchText
        text="GLITCH"
        className="text-6xl text-foreground"
      />
    </div>
  )
}
