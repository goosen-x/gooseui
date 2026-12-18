export async function readJSON(url, headers) {
  let failure
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(60000) })
      if (!response.ok) throw new Error(`Read HTTP ${response.status}`)
      return await response.json()
    } catch (error) { failure = error }
  }
  throw failure
}
