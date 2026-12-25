import Image from "next/image"

const objects =
  "car wallet knot heart compass radio chest shield shell helmet eye calendar gamepad tools lottery".split(
    " ",
  )

export default function CardPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-muted">
      <div className="grid w-[130%] shrink-0 grid-cols-5 gap-4">
        {objects.map((name) => (
          <Image
            key={name}
            src={`/demo/infinite-grid/${name}.webp`}
            alt=""
            width={336}
            height={336}
            loading="lazy"
            unoptimized
            className="h-auto w-full"
          />
        ))}
      </div>
    </div>
  )
}
