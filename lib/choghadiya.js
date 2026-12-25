/** "6:44 AM - 8:08 AM" → [start, end] in minutes since midnight, or null when it can't be parsed. */
export function parseSlot(time) {
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)?\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(String(time ?? ""))
  if (!m) return null
  const toMin = (h, min, ap) => (Number(h) % 12 + (ap?.toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(min)
  const hasMeridiem = Boolean(m[3] || m[6])
  const to24 = (h, min, ap) => (hasMeridiem ? toMin(h, min, ap) : Number(h) * 60 + Number(min))
  return [to24(m[1], m[2], m[3]), to24(m[4], m[5], m[6])]
}

/** Index of the slot running at `nowMin` (night slots run past midnight), or -1. */
export function activeSlotIndex(list, nowMin) {
  let prevStart = -1
  let offset = 0
  const spans = list.map((row) => {
    const s = parseSlot(row.time)
    if (!s) return null
    if (s[0] + offset < prevStart) offset += 1440
    prevStart = s[0] + offset
    return [s[0] + offset, (s[1] <= s[0] ? s[1] + 1440 : s[1]) + offset]
  })
  return spans.findIndex((s) => s && nowMin >= s[0] && nowMin < s[1])
}

/** Minutes since midnight in India, whatever the visitor's own time zone. */
export function istNowMinutes() {
  const ist = new Date(Date.now() + 330 * 60_000)
  return ist.getUTCHours() * 60 + ist.getUTCMinutes()
}

const GOOD = ["amrit", "shubh", "labh", "laabh"]

/** "good" | "neutral" | "avoid" for a choghadiya row. */
export function slotKind(slot) {
  const name = String(slot?.name?.en ?? "").toLowerCase()
  if (GOOD.includes(name)) return "good"
  return name === "chal" ? "neutral" : "avoid"
}
