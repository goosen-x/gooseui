// Only called for the local registry and the documentation server.
export async function localPageStatus(
  { port, name }: { port: number; name: string },
  timeout = 5000,
) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/`, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(timeout),
    })
    if (response.ok && (await response.text()).includes(`<title>${name}`)) {
      return "ready"
    }
  } catch (error) {
    const cause = error instanceof Error ? error.cause : null
    if (
      cause &&
      typeof cause === "object" &&
      "code" in cause &&
      cause.code === "ECONNREFUSED"
    ) {
      return "offline"
    }
  }
  return "unavailable"
}
