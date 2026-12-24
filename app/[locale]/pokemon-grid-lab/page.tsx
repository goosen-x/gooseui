import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { BLOCKS_ENABLED } from "@/lib/config/features"
import { PokemonGrid } from "./pokemon-grid"

export const metadata = {
  title: { absolute: "Pokémon Grid" },
  robots: { index: false },
}
export const revalidate = 86400

const LAST_ID = 1025

/** Species come sorted by number. Without the API the grid still works, with numbers for names. */
async function pokemonNames() {
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species?limit=${LAST_ID}`,
      { signal: AbortSignal.timeout(10_000) },
    )
    if (!response.ok) throw new Error(`PokeAPI: ${response.status}`)
    const { results } = (await response.json()) as {
      results: { name: string }[]
    }
    return results.map(({ name }) => name)
  } catch (error) {
    console.error(error)
    return Array.from({ length: LAST_ID }, (_, index) => `#${index + 1}`)
  }
}

/** Preview only: the pictures belong to Nintendo and are loaded through PokeAPI. */
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  if (!BLOCKS_ENABLED) notFound()
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <main>
      <h1 className="sr-only">Pokémon</h1>
      <PokemonGrid names={await pokemonNames()} ru={locale === "ru"} />
    </main>
  )
}
