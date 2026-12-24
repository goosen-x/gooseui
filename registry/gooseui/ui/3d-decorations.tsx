import { cn } from "@/lib/utils"

export const decorationShapes = [
  "spiral",
  "trefoil",
  "wave",
  "links",
  "star",
  "knot",
  "infinity",
  "curl",
  "bloom",
  "chain",
] as const

export type DecorationShape = (typeof decorationShapes)[number]

export interface Decoration3DProps {
  shape?: DecorationShape
  still?: boolean
  baseUrl?: string
  className?: string
  alt?: string
  loading?: "eager" | "lazy"
}

export function Decoration3D({
  shape = "spiral",
  still = false,
  baseUrl = "https://skillquiz.ru/images",
  className,
  alt = "",
  loading = "lazy",
}: Decoration3DProps) {
  const coil = shape === "spiral"
  const root = baseUrl.replace(/\/$/, "")
  const path = coil ? root + "/spiral" : root + "/figures/" + shape
  const poster = path + "-still.webp"
  return (
    <picture
      data-slot="3d-decorations"
      data-shape={shape}
      className={cn("pointer-events-none block w-full select-none", className)}
    >
      {!still && (
        <>
          <source media="(prefers-reduced-motion: reduce)" srcSet={poster} />
          <source
            media="(max-width: 40rem)"
            srcSet={path + (coil ? "-216.webp" : "-180.webp")}
          />
        </>
      )}
      <img
        className={"block h-auto w-full object-contain"}
        alt={alt}
        loading={loading}
        decoding="async"
        width={coil ? 540 : shape === "chain" ? 1000 : 384}
        height={coil ? 640 : shape === "chain" ? 400 : 384}
        src={still ? poster : path + (coil ? "-540.webp" : ".webp")}
      />
    </picture>
  )
}
