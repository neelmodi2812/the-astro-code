"use client"

import * as React from "react"
import { PANCHANG_DATA } from "@/lib/data/panchang-data"
import { activeSlotIndex, istNowMinutes } from "@/lib/choghadiya"
import { contentService } from "../services/content"
import { mergePanchang } from "../adapters/panchang"

const CACHE_TTL_MS = 10 * 60_000
const cache = new Map()

function loadToday(lang) {
  const hit = cache.get(lang)
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.promise
  const promise = contentService.panchang.today(lang, { token: null }).then((res) => res.data)
  cache.set(lang, { at: Date.now(), promise })
  promise.catch(() => cache.delete(lang))
  return promise
}

/**
 * Today's tithi, nakshatra, Rahu Kaal and the choghadiya half (day or night) that is running now.
 * status: "loading" | "ready" | "unavailable"
 */
export function useTodayPanchang(lang) {
  const [live, setLive] = React.useState(null)
  const [nowMin, setNowMin] = React.useState(null)

  React.useEffect(() => {
    let cancelled = false
    loadToday(lang)
      .then((panchang) => !cancelled && setLive({ lang, panchang }))
      .catch(() => !cancelled && setLive({ lang, panchang: null }))
    return () => {
      cancelled = true
    }
  }, [lang])

  // Client-only clock, so the prerendered HTML and the first client render match
  React.useEffect(() => {
    const tick = () => setNowMin(istNowMinutes())
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 30_000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [])

  return React.useMemo(() => {
    if (!live || live.lang !== lang || nowMin === null) return { status: "loading" }
    if (!live.panchang) return { status: "unavailable" }

    const merged = mergePanchang(PANCHANG_DATA, { panchang: live.panchang }, lang)
    const { dayList, nightList } = merged.choghadiyaSection
    const dayIndex = activeSlotIndex(dayList, nowMin)
    const nightIndex = activeSlotIndex(nightList, nowMin)
    const isNight = dayIndex < 0 && nightIndex >= 0

    return {
      status: "ready",
      slots: isNight ? nightList : dayList,
      activeIndex: isNight ? nightIndex : dayIndex,
      isNight,
      tithi: merged.coreAngas.limbs[0].name[lang],
      nakshatra: merged.coreAngas.limbs[1].name[lang],
      // The API appends a Gujarati "(અશુભ)" to the time in every language
      rahuKaal: merged.muhuratSection.inauspiciousList[0].time?.replace(/\s*\([^)]*\)\s*$/, ""),
    }
  }, [live, lang, nowMin])
}
