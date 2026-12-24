"use client"

import Image from "next/image"
import { useMemo, useState } from "react"
import { InfiniteGrid } from "@/registry/gooseui/ui/infinite-grid"

const SPRITES =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home"

function Artwork({ id }: { id: number }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <Image
      // A picture from the server HTML can finish loading before React attaches onLoad.
      ref={(image) => {
        if (image?.complete && image.naturalWidth) setLoaded(true)
      }}
      src={`${SPRITES}/${id}.png`}
      alt=""
      width={512}
      height={512}
      sizes="(min-width: 50rem) 13vw, 90px"
      loading="eager"
      onLoad={() => setLoaded(true)}
      data-loaded={loaded || undefined}
      className="scale-75 opacity-0 transition-[opacity,scale] duration-500 ease-out data-loaded:scale-100 data-loaded:opacity-100 motion-reduce:transition-none"
    />
  )
}

export function PokemonGrid({ names, ru }: { names: string[]; ru: boolean }) {
  const items = useMemo(
    () =>
      names.map((name, index) => ({
        id: String(index + 1),
        label: name[0].toUpperCase() + name.slice(1),
        content: <Artwork id={index + 1} />,
      })),
    [names],
  )
  return (
    <InfiniteGrid
      items={items}
      wheel
      className="h-svh max-h-none rounded-none"
      label={ru ? "Покемоны" : "Pokémon"}
      instructions={
        ru
          ? "Тяните сетку или двигайте её стрелками."
          : "Drag or use the arrow keys to move the grid."
      }
    />
  )
}
