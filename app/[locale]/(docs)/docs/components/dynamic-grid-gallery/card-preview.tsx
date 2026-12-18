import { DynamicGridGallery } from "@/registry/gooseui/ui/dynamic-grid-gallery"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center p-4"
      inert
      aria-hidden="true"
    >
      <DynamicGridGallery
        className="max-w-64"
        items={["dunes", "coast", "forest", "mountain", "desert", "ocean"].map(
          (name) => ({
            src: `/demo/dynamic-grid-gallery/${name}.jpg`,
            alt: name,
          }),
        )}
      />
    </div>
  )
}
