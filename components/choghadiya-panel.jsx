"use client"

import Link from "next/link"

import { useLanguage } from "@/components/language-provider"
import { Skeleton } from "@/components/ui/skeleton"
import { useTodayPanchang } from "@/lib/api/hooks/use-today-panchang"
import { slotKind } from "@/lib/choghadiya"
import { PANEL, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

const KIND_CLASS = {
  good: "bg-[#d5eae6] text-[#00443c] dark:bg-[#12453e] dark:text-[#d5eae6]",
  neutral: "bg-muted text-foreground",
  avoid: "bg-[#f9e1df] text-[#8d1017] dark:bg-[#4a1f1f] dark:text-[#ffd9d6]",
  now: "bg-[#00685d] text-white",
}

const KIND_LABEL = {
  good: { gu: "શુભ", en: "Good" },
  neutral: { gu: "સામાન્ય", en: "Neutral" },
  avoid: { gu: "ટાળો", en: "Avoid" },
}

const startOf = (slot) => String(slot.time).split(" - ")[0]
// Non-breaking space, so a heading never splits "2:00" from "PM"
const endOf = (slot) => (String(slot.time).split(" - ")[1] ?? "").replace(/\s+/g, "\u00a0")

function Fact({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-base font-semibold text-foreground">{value}</dd>
    </div>
  )
}

/** The choghadiya running now, the rest of the day or night, and today's key panchang facts. */
export function ChoghadiyaPanel({ className = "" }) {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const today = useTodayPanchang(lang)

  if (today.status === "loading") {
    return (
      <section className={`${PANEL} space-y-5 p-5 sm:p-7 ${className}`} role="status">
        <span className="sr-only">{isEn ? "Loading today's panchang…" : "આજનું પંચાંગ લોડ થઈ રહ્યું છે…"}</span>
        <Skeleton className="h-8 w-72 max-w-full" />
        <Skeleton className="h-20 w-full" />
      </section>
    )
  }

  if (today.status === "unavailable") {
    return (
      <section className={`${PANEL} flex flex-wrap items-center justify-between gap-3 p-5 sm:px-7 ${className}`}>
        <p className="text-[15px] text-foreground">
          {isEn ? "Today's panchang did not load." : "આજનું પંચાંગ લોડ થઈ શક્યું નથી."}
        </p>
        <Link href="/dainik-panchang" className={TEXT_LINK}>
          {isEn ? "Open the panchang page" : "પંચાંગ પૃષ્ઠ ખોલો"}
        </Link>
      </section>
    )
  }

  const { slots, activeIndex, isNight } = today
  const active = slots[activeIndex]
  const upcoming = slots.slice(activeIndex + 1, activeIndex + 4)

  return (
    <section className={`${PANEL} flex flex-col gap-5 p-5 sm:p-7 ${className}`}>
      <div className="flex flex-wrap justify-between gap-x-10 gap-y-4">
        <div className="min-w-0 flex-[1_1_20rem]">
          <h2 className="text-xl font-bold leading-snug text-foreground sm:text-2xl">
            {active
              ? isEn
                ? `${active.name.en} choghadiya until ${endOf(active)}`
                : `${formatDigits(endOf(active), lang)} સુધી ${active.name.gu} ચોઘડિયું`
              : isEn
                ? "Today's panchang"
                : "આજનું પંચાંગ"}
          </h2>
          {active?.work?.[lang] && <p className="mt-1 text-[15px] text-muted-foreground">{active.work[lang]}</p>}
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          <Fact label={isEn ? "Tithi" : "તિથિ"} value={today.tithi} />
          <Fact label={isEn ? "Nakshatra" : "નક્ષત્ર"} value={today.nakshatra} />
          <Fact label={isEn ? "Rahu Kaal" : "રાહુકાળ"} value={formatDigits(today.rahuKaal, lang)} />
        </dl>
      </div>

      {slots.length > 0 && (
        <ol
          aria-label={isNight ? (isEn ? "Night choghadiya" : "રાત્રિ ચોઘડિયા") : isEn ? "Day choghadiya" : "દિવસના ચોઘડિયા"}
          className="hidden grid-cols-8 gap-1 lg:grid"
        >
          {slots.map((slot, index) => {
            const kind = slotKind(slot)
            const isNow = index === activeIndex
            return (
              <li key={slot.time} aria-current={isNow ? "time" : undefined} className={`rounded-lg px-3 py-2.5 ${KIND_CLASS[isNow ? "now" : kind]}`}>
                <span className="block text-[15px] font-bold">{slot.name[lang]}</span>
                <span className="block text-[13px]">{formatDigits(startOf(slot), lang)}</span>
                <span className="block text-[13px]">
                  {KIND_LABEL[kind][lang]}
                  {isNow && (isEn ? ", now" : ", હાલ")}
                </span>
              </li>
            )
          })}
        </ol>
      )}

      {upcoming.length > 0 && (
        <ol aria-label={isEn ? "Next choghadiya" : "હવે પછીના ચોઘડિયા"} className="flex flex-col gap-1 lg:hidden">
          {upcoming.map((slot) => {
            const kind = slotKind(slot)
            return (
              <li key={slot.time} className={`grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] ${KIND_CLASS[kind]}`}>
                <strong>{slot.name[lang]}</strong>
                <span>{formatDigits(slot.time, lang)}</span>
                <span>{KIND_LABEL[kind][lang]}</span>
              </li>
            )
          })}
        </ol>
      )}

      <Link href="/dainik-panchang" className={`${TEXT_LINK} self-start`}>
        {isEn ? "See the full panchang" : "સંપૂર્ણ પંચાંગ જુઓ"}
      </Link>
    </section>
  )
}
