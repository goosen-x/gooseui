import { GlitchText } from "@/registry/gooseui/effects/glitch-text"

export default function CardPreview() {
  return (
    <div aria-hidden="true" className="isolate">
      <GlitchText
        text="GLITCH"
        intensity="medium"
        showGlow={false}
        className="font-mono text-4xl leading-none tracking-tight"
      />
    </div>
  )
}
