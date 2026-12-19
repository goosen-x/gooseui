// Each visitor gets a separate demo calendar. Never save contact fields.
export async function demoSchedule<T extends { date: string; time: string }>(
  site: string,
  slots: Record<string, string[]>,
  change?: T | null,
) {
  const key = `gooseui:${site}:reservation`
  const current: T | null = JSON.parse(localStorage.getItem(key) || "null")
  const available = (item: T) => slots[item.date]?.includes(item.time)
  const conflict = Boolean(change && !available(change))
  let appointment = current && available(current) ? current : null
  if (change !== undefined && !conflict) {
    appointment = change
    if (change) localStorage.setItem(key, JSON.stringify(change))
    else localStorage.removeItem(key)
  }
  return { data: { slots, appointment }, conflict }
}
