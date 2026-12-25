"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"

import { withDashboardData } from "@/components/dashboard-gate"
import { DashboardShell } from "@/components/dashboard-shell"
import { useLanguage } from "@/components/language-provider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { userService } from "@/lib/api/services/user"
import { getWhatsAppUrl } from "@/lib/config/contact"
import { FIELD, OUTLINE_CTA, PANEL, PRIMARY_CTA } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

/** Up to three questions, saved with the booking so the astrologer reads them before the call. */
function QuestionsForm({ booking, lang, onSaved }) {
  const isEn = lang === "en"
  const [questions, setQuestions] = React.useState(() => [0, 1, 2].map((i) => booking.questions[i] ?? ""))
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await userService.saveConsultationQuestions(booking.id, questions.map((q) => q.trim()).filter(Boolean))
      toast.success(isEn ? "Your questions are saved." : "તમારા પ્રશ્નો સચવાઈ ગયા.")
      onSaved()
    } catch (error) {
      toast.error(error.message || (isEn ? "Could not save your questions. Try again." : "પ્રશ્નો સચવાયા નથી. ફરી પ્રયાસ કરો."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-5 sm:p-7">
      <div>
        <h2 className="text-xl font-bold text-foreground">{isEn ? "What do you want to ask?" : "તમારે શું પૂછવું છે?"}</h2>
        <p className="mt-1 text-[15px] text-muted-foreground">
          {isEn
            ? "Write up to three questions. You can change them until the call."
            : "ત્રણ પ્રશ્નો સુધી લખો. કૉલ સુધી તમે તેને બદલી શકો છો."}
        </p>
      </div>
      {questions.map((question, index) => {
        const id = `question-${booking.id}-${index}`
        return (
          <div key={index} className="flex flex-col gap-1.5">
            <Label htmlFor={id} className="text-sm font-semibold">
              {isEn ? `Question ${index + 1}` : `પ્રશ્ન ${formatDigits(index + 1, lang)}`}
            </Label>
            <Input
              id={id}
              value={question}
              maxLength={500}
              onChange={(e) => setQuestions((prev) => prev.map((q, i) => (i === index ? e.target.value : q)))}
              className={FIELD}
            />
          </div>
        )
      })}
      <button type="submit" disabled={saving} className={`${PRIMARY_CTA} w-full sm:w-auto sm:self-start`}>
        {saving ? (isEn ? "Saving…" : "સાચવી રહ્યા છીએ…") : isEn ? "Save questions" : "પ્રશ્નો સાચવો"}
      </button>
    </form>
  )
}

function UpcomingBooking({ booking, lang, onSaved }) {
  const isEn = lang === "en"
  return (
    <section className={`${PANEL} overflow-hidden`}>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-5 bg-[#00544b] p-5 text-white sm:p-7">
        <Image src="/images/dr-vishal-modi-portrait-avatar.webp" alt="" width={96} height={96} className="size-20 shrink-0 rounded-full object-cover sm:size-24" />
        <div className="min-w-0 flex-[1_1_18rem]">
          <h2 className="text-2xl font-bold leading-snug sm:text-[28px]">{formatDigits(booking.heading, lang)}</h2>
          <p className="mt-1.5 text-base leading-relaxed text-[#e3f0ed]">
            {booking.title[lang] || booking.title.gu}.{" "}
            {booking.isOffice
              ? isEn
                ? "Meet Dr. Vishal Modi at the office."
                : "ડૉ. વિશાલ મોદીને ઑફિસ પર મળો."
              : booking.isScheduled
              ? isEn
                ? "Dr. Vishal Modi will call the mobile number on your booking."
                : "ડૉ. વિશાલ મોદી તમારા બુકિંગના મોબાઇલ નંબર પર કૉલ કરશે."
              : isEn
                ? "We will contact you to confirm the time."
                : "સમય નક્કી કરવા અમે તમારો સંપર્ક કરીશું."}
          </p>
        </div>
        <a
          href={getWhatsAppUrl(
            isEn
              ? `I want to change my consultation booking (${booking.reference}).`
              : `મારે મારું પરામર્શ બુકિંગ (${booking.reference}) બદલવું છે.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center text-[15px] font-semibold underline underline-offset-4"
        >
          {isEn ? "Change this booking" : "આ બુકિંગ બદલો"}
        </a>
      </div>
      <QuestionsForm booking={booking} lang={lang} onSaved={onSaved} />
    </section>
  )
}

function ConsultationsClient({ data, refresh }) {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const upcoming = data.upcomingConsultations
  const past = data.consultationsHistory.filter((c) => c.status !== "upcoming")

  return (
    <DashboardShell>
      <div className="flex flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[26px] font-bold leading-tight text-foreground sm:text-[32px]">{isEn ? "Consultations" : "પરામર્શ"}</h1>
          {upcoming.length > 0 && (
            <Link href="/appointment" className={OUTLINE_CTA}>
              {isEn ? "Book another call" : "બીજો કૉલ બુક કરો"}
            </Link>
          )}
        </div>

        {upcoming.length > 0 ? (
          upcoming.map((booking) => <UpcomingBooking key={booking.id} booking={booking} lang={lang} onSaved={refresh} />)
        ) : (
          <section className={`${PANEL} flex flex-wrap items-center justify-between gap-5 p-5 sm:p-7`}>
            <div className="min-w-0 flex-[1_1_18rem]">
              <h2 className="text-xl font-bold text-foreground">{isEn ? "You have no call booked" : "હાલ કોઈ કૉલ બુક નથી"}</h2>
              <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
                {isEn
                  ? "Book a phone call with Dr. Vishal Modi for a kundli reading, Monday to Saturday."
                  : "કુંડળી વિશ્લેષણ માટે ડૉ. વિશાલ મોદી સાથે ફોન કૉલ બુક કરો, સોમવારથી શનિવાર."}
              </p>
            </div>
            <Link href="/appointment" className={`${PRIMARY_CTA} w-full sm:w-auto`}>
              {isEn ? "Choose a time" : "સમય પસંદ કરો"}
            </Link>
          </section>
        )}

        <section>
          <h2 className="text-xl font-bold text-foreground">{isEn ? "Past calls" : "અગાઉના કૉલ"}</h2>
          {past.length === 0 ? (
            <p className="mt-2 text-[15px] text-muted-foreground">
              {isEn ? "After your first call, notes and remedies appear here." : "પ્રથમ કૉલ પછી નોંધ અને ઉપાયો અહીં દેખાશે."}
            </p>
          ) : (
            <ul className="mt-3">
              {past.map((c) => (
                <li key={c.id} className="border-t border-border py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-base font-semibold text-foreground">{c.topic[lang] || c.topic.gu}</h3>
                    <span className="text-[15px] text-muted-foreground">
                      {c.date[lang]}, {c.statusText[lang]}
                    </span>
                  </div>
                  {c.prescriptionNote && (
                    <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-foreground">{c.prescriptionNote[lang] || c.prescriptionNote.gu}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}

export default withDashboardData(ConsultationsClient)
