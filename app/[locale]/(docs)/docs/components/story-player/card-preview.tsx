export default function CardPreview() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="relative aspect-9/16 h-28 overflow-hidden rounded-lg border bg-muted shadow-xs">
        <img
          src="/demo/story-player/dawn-clouds.webp"
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-x-0 top-0 h-10 bg-linear-to-b from-black/50 to-transparent" />
        <div className="absolute inset-x-1.5 top-1.5 flex gap-0.5">
          <span className="h-[2px] flex-1 rounded-full bg-white" />
          <span className="h-[2px] flex-1 rounded-full bg-white/80" />
          <span className="h-[2px] flex-1 rounded-full bg-white/35" />
          <span className="h-[2px] flex-1 rounded-full bg-white/35" />
        </div>
        <div className="absolute top-3.5 left-1.5 size-3.5 rounded-full bg-white/30 ring-1 ring-white/60" />
      </div>
    </div>
  )
}
