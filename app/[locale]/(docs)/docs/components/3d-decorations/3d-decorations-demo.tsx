import {
  Decoration3D,
  decorationShapes,
} from "@/registry/gooseui/ui/3d-decorations"

const names = [
  "Спираль",
  "Трилистник",
  "Волна",
  "Звенья",
  "Звезда",
  "Узел",
  "Восьмёрка",
  "Завиток",
  "Цветок",
  "Цепь",
]
const colors = [
  "#FFBE00",
  "#C9B6FF",
  "#9ADCFF",
  "#FFB0CF",
  "#FFBE00",
  "#9CE6C3",
  "#FF9E7D",
  "#CBE56B",
  "#F3F0EA",
  "#FFBE00",
]
export function DecorationsDemo({ ru = false }: { ru?: boolean }) {
  return (
    <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
      {decorationShapes.map((shape, i) => (
        <figure
          key={shape}
          className={shape === "chain" ? "col-span-full" : ""}
        >
          <div
            style={{ backgroundColor: colors[i] }}
            className={
              "grid place-items-center overflow-hidden rounded-2xl border-2 border-neutral-950 " +
              (shape === "chain" ? "aspect-[3/1]" : "aspect-square")
            }
          >
            <Decoration3D
              shape={shape}
              className={
                shape === "chain"
                  ? "w-4/5"
                  : shape === "spiral"
                    ? "w-[84%] self-start"
                    : ""
              }
            />
          </div>
          <figcaption className="mt-1.5 text-sm font-medium">
            {ru ? names[i] : shape[0].toUpperCase() + shape.slice(1)}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
