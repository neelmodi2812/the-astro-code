"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { usePanchangData } from "@/lib/api/hooks/use-panchang-data"
import { activeSlotIndex, istNowMinutes, slotKind } from "@/lib/choghadiya"
import { FIELD, OUTLINE_CTA, PANEL, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

const pad = (n) => String(n).padStart(2, "0")
const toIsoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Move an ISO day by `days` (noon local time keeps DST shifts from skipping a day). */
function shiftIsoDate(iso, days) {
  const [y, m, d] = iso.split("-").map(Number)
  return toIsoDate(new Date(y, m - 1, d + days, 12))
}

const LIMB_LABELS = [
  { gu: "તિથિ", en: "Tithi" },
  { gu: "નક્ષત્ર", en: "Nakshatra" },
  { gu: "યોગ", en: "Yoga" },
  { gu: "કરણ", en: "Karana" },
  { gu: "વાર", en: "Day" },
]

const SKY_LABELS = {
  sunrise: { gu: "સૂર્યોદય", en: "Sunrise" },
  sunset: { gu: "સૂર્યાસ્ત", en: "Sunset" },
  moonrise: { gu: "ચંદ્રોદય", en: "Moonrise" },
  moonset: { gu: "ચંદ્રાસ્ત", en: "Moonset" },
}

const KIND = {
  good: { gu: "શુભ", en: "Good", tag: "bg-[#d5eae6] text-[#00443c] dark:bg-[#12453e] dark:text-[#d5eae6]" },
  neutral: { gu: "સામાન્ય", en: "Neutral", tag: "bg-muted text-foreground" },
  avoid: { gu: "ટાળો", en: "Avoid", tag: "bg-[#f9e1df] text-[#8d1017] dark:bg-[#4a1f1f] dark:text-[#ffd9d6]" },
}

/** The API repeats a word in brackets after some values, in Gujarati on both languages. */
const withoutNote = (value) => String(value ?? "").replace(/\s*\([^)]*\)\s*$/, "")

function Facts({ title, items }) {
  return (
    <section className="min-w-0">
      <h2 className="text-xl font-bold leading-snug">{title}</h2>
      <dl className="mt-3">
        {items.map((item) => (
          <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-border py-3">
            <dt className="text-base text-muted-foreground">{item.label}</dt>
            <dd className="text-base font-semibold">{item.value || "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Choghadiya({ title, slots, activeIndex, lang }) {
  const isEn = lang === "en"
  return (
    <section className="min-w-0">
      <h2 className="text-xl font-bold leading-snug">{title}</h2>
      <ol className="mt-3">
        {slots.map((slot, index) => {
          const kind = KIND[slotKind(slot)]
          const isNow = index === activeIndex
          return (
            <li
              key={slot.time}
              aria-current={isNow ? "time" : undefined}
              className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0.5 px-3 py-3 ${
                isNow ? "rounded-xl bg-[#00685d] text-white" : "border-t border-border"
              }`}
            >
              <strong className="text-base">
                {slot.name[lang]}
                {isNow && (isEn ? ", now" : ", હાલ")}
              </strong>
              <span className="text-base tabular-nums">{formatDigits(slot.time, lang)}</span>
              <span className={`text-sm ${isNow ? "text-[#e3f0ed]" : "text-muted-foreground"}`}>{slot.work[lang]}</span>
              <span className={`justify-self-end rounded-md px-2 py-0.5 text-sm font-semibold ${isNow ? "bg-white text-[#00443c]" : kind.tag}`}>{kind[lang]}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default function DainikPanchangClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"

  // Day being viewed: null = today. The clock is client-only so server and first client render match.
  const [selectedDate, setSelectedDate] = React.useState(null)
  const [now, setNow] = React.useState({ minutes: null, iso: null })
  React.useEffect(() => {
    const tick = () => setNow({ minutes: istNowMinutes(), iso: new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10) })
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 30_000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [])

  const viewedIso = selectedDate ?? now.iso
  const isToday = selectedDate == null || selectedDate === now.iso
  const panchang = usePanchangData(lang, viewedIso)
  const goToDate = (iso) => iso && setSelectedDate(iso === now.iso ? null : iso)

  const { dayList, nightList } = panchang.choghadiyaSection
  // A running slot only exists for today
  const running = (list) => (now.minutes == null || !isToday ? -1 : activeSlotIndex(list, now.minutes))

  const longDate =
    viewedIso &&
    formatDigits(
      new Date(`${viewedIso}T12:00:00`).toLocaleDateString(isEn ? "en-IN" : "gu-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      lang
    )
  const month = viewedIso && new Date(`${viewedIso}T12:00:00`).toLocaleDateString(isEn ? "en-IN" : "gu-IN", { month: "long", year: "numeric" })

  return (
    <PageShell activeCategory="dainik-panchang">
      <PageTitle title={isEn ? "Panchang for Ahmedabad" : "અમદાવાદનું પંચાંગ"} intro={longDate || (isEn ? "Daily panchang and choghadiya" : "દૈનિક પંચાંગ અને ચોઘડિયા")}>
        <div role="group" aria-label={isEn ? "Choose a date" : "તારીખ પસંદ કરો"} className="flex w-full items-center gap-2 sm:w-auto">
          <button type="button" onClick={() => goToDate(shiftIsoDate(viewedIso, -1))} disabled={!viewedIso} aria-label={isEn ? "Previous day" : "આગલો દિવસ"} className={`${OUTLINE_CTA} px-3.5`}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <Input type="date" value={viewedIso ?? ""} onChange={(e) => goToDate(e.target.value)} aria-label={isEn ? "Date" : "તારીખ"} className={`${FIELD} min-w-0 flex-1 bg-card sm:w-44`} />
          <button type="button" onClick={() => goToDate(shiftIsoDate(viewedIso, 1))} disabled={!viewedIso} aria-label={isEn ? "Next day" : "પછીનો દિવસ"} className={`${OUTLINE_CTA} px-3.5`}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </PageTitle>
      {!isToday && (
        <button type="button" onClick={() => setSelectedDate(null)} className={`${TEXT_LINK} mt-3 min-h-11 cursor-pointer`}>
          {isEn ? "Back to today" : "આજ પર પાછા જાઓ"}
        </button>
      )}

      {panchang.status === "loading" ? (
        <div role="status" className="mt-8 grid gap-6 lg:grid-cols-2">
          <span className="sr-only">{isEn ? "Loading the panchang…" : "પંચાંગ લોડ થઈ રહ્યું છે…"}</span>
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : panchang.status === "unavailable" ? (
        <p role="status" className={`${PANEL} mt-8 p-5 text-base sm:p-7`}>
          {isEn ? "The panchang for this date did not load. Choose another date, or try again in a minute." : "આ તારીખનું પંચાંગ લોડ થયું નથી. બીજી તારીખ પસંદ કરો અથવા થોડી વારમાં ફરી પ્રયાસ કરો."}
        </p>
      ) : (
        <>
          <div className={`${PANEL} mt-8 grid gap-8 p-5 sm:p-7 lg:grid-cols-2 lg:gap-14`}>
            <Facts
              title={formatDigits(panchang.samvat, lang) || (isEn ? "Panchang" : "પંચાંગ")}
              items={panchang.coreAngas.limbs.map((limb, i) => ({ label: LIMB_LABELS[i][lang], value: withoutNote(limb.name[lang]) }))}
            />
            <Facts
              title={isToday ? (isEn ? "Times today" : "આજના સમય") : isEn ? "Times" : "સમય"}
              items={[
                ...panchang.celestialTimings.items.map((item) => ({ label: SKY_LABELS[item.id]?.[lang] ?? item.label[lang], value: formatDigits(item.time, lang) })),
                { label: isEn ? "Abhijit muhurat (good)" : "અભિજિત મુહૂર્ત (શુભ)", value: formatDigits(withoutNote(panchang.muhuratSection.shubhList[0].time), lang) },
                { label: isEn ? "Rahu Kaal (avoid)" : "રાહુકાળ (ટાળો)", value: formatDigits(withoutNote(panchang.muhuratSection.inauspiciousList[0].time), lang) },
              ]}
            />
          </div>
          <div className={`${PANEL} mt-6 grid gap-8 p-5 sm:p-7 lg:grid-cols-2 lg:gap-14`}>
            <Choghadiya title={isEn ? "Day choghadiya" : "દિવસના ચોઘડિયા"} slots={dayList} activeIndex={running(dayList)} lang={lang} />
            <Choghadiya title={isEn ? "Night choghadiya" : "રાત્રિના ચોઘડિયા"} slots={nightList} activeIndex={running(nightList)} lang={lang} />
          </div>
        </>
      )}

      {viewedIso && (
        <details className={`${PANEL} mt-6 p-5 sm:p-7`}>
          <summary className="cursor-pointer text-lg font-bold">
            {isEn ? `Choose a day in ${month}` : `${formatDigits(month, lang)} માંથી દિવસ પસંદ કરો`}
          </summary>
          <div className="mt-4 grid max-w-xl grid-cols-7 gap-1 text-center text-base">
            {panchang.monthlyCalendar.daysOfWeek.map((day) => (
              <span key={day.id} className="py-2 text-sm text-muted-foreground">
                {day[lang]}
              </span>
            ))}
            {Array.from({ length: new Date(Number(viewedIso.slice(0, 4)), Number(viewedIso.slice(5, 7)), 0).getDate() }, (_, index) => {
              const iso = viewedIso.slice(0, 8) + pad(index + 1)
              const isViewed = iso === viewedIso
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => goToDate(iso)}
                  aria-pressed={isViewed}
                  style={index === 0 ? { gridColumnStart: new Date(`${iso}T12:00:00`).getDay() + 1 } : undefined}
                  className={`min-h-11 cursor-pointer rounded-lg font-semibold ${isViewed ? "bg-[#00685d] text-white" : "hover:bg-muted"}`}
                >
                  {formatDigits(index + 1, lang)}
                </button>
              )
            })}
          </div>
        </details>
      )}

      <p className="mt-8 text-base text-muted-foreground">
        {isEn ? "Need a muhurat for your own chart? " : "તમારી કુંડળી પ્રમાણે મુહૂર્ત જોઈએ છે? "}
        <Link href="/appointment" className={TEXT_LINK}>
          {isEn ? "Book a consultation" : "પરામર્શ બુક કરો"}
        </Link>
      </p>
    </PageShell>
  )
}
