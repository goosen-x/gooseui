import { unstable_cache } from "next/cache"

const pending = new Map<string, Promise<number | null>>()

async function fetchStars(repo: string): Promise<number | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: {
        Accept: "application/vnd.github.v3+json",
      },
      signal: AbortSignal.timeout(3000),
    })

    if (!res.ok) return null

    const data = await res.json()
    return data.stargazers_count ?? null
  } catch {
    return null
  }
}

/**
 * Stars of a GitHub repository, asked for once an hour. The header of every page
 * needs them, so a missing answer is cached as well: the browser then asks itself.
 */
export const getGitHubStars = unstable_cache(
  (owner: string, repo: string) => {
    const name = `${owner}/${repo}`
    // A build renders many pages at once, they share one request: GitHub allows 60 an hour
    const request =
      pending.get(name) ?? fetchStars(name).finally(() => pending.delete(name))
    pending.set(name, request)
    return request
  },
  ["github-stars"],
  { revalidate: 3600 },
)
