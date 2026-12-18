export async function runQueue(items, run, { concurrency = 1, shouldStop = () => false } = {}) {
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 4) throw new Error("Concurrency must be between 1 and 4")
  let next = 0
  const errors = []
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (next < items.length && !shouldStop() && !errors.length) {
      const item = items[next++]
      try { await run(item) } catch (error) { errors.push(error) }
    }
  }))
  if (errors.length) throw new AggregateError(errors, "Publication queue stopped; all active operations have settled")
}
