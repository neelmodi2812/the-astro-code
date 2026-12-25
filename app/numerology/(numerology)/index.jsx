"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"

import { FormField } from "@/components/form-field"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Input } from "@/components/ui/input"
import { astrologyService } from "@/lib/api"
import { FIELD, PANEL, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

const emptySubscribe = () => () => {}
const getMaxDate = () => new Date().toISOString().slice(0, 10)

export default function NumerologyClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"

  const [birthDate, setBirthDate] = React.useState("")
  const [result, setResult] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const maxDate = React.useSyncExternalStore(emptySubscribe, getMaxDate, () => "")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const res = await astrologyService.numerology({ birthDate }, lang)
      setResult(res)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const rows = result
    ? [
        { label: isEn ? "Ruling planet" : "શાસક ગ્રહ", value: result.ruling_planet },
        { label: isEn ? "Lucky colour" : "શુભ રંગ", value: result.lucky_color },
        { label: isEn ? "Lucky day" : "શુભ દિવસ", value: result.lucky_day },
      ]
    : []

  return (
    <PageShell activeCategory="ankashastra" width="max-w-3xl">
      <PageTitle
        title={isEn ? "Find your birth number" : "તમારો મૂલાંક જાણો"}
        intro={
          isEn
            ? "In numerology the birth number (moolank) comes from the day you were born."
            : "અંકશાસ્ત્રમાં મૂલાંક તમારા જન્મના દિવસ પરથી નીકળે છે."
        }
      />

      <form onSubmit={handleSubmit} className={`${PANEL} mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:p-7`}>
        <FormField id="numerology-date" label={isEn ? "Birth date" : "જન્મ તારીખ"} className="flex-1">
          <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required max={maxDate || undefined} className={FIELD} />
        </FormField>
        <button type="submit" disabled={isLoading} className={PRIMARY_CTA}>
          {isLoading ? (isEn ? "Finding…" : "શોધી રહ્યા છીએ…") : isEn ? "Find my number" : "મારો મૂલાંક જાણો"}
        </button>
      </form>

      {result && (
        <section aria-live="polite" className={`${PANEL} mt-6 grid gap-6 p-5 sm:grid-cols-[auto_1fr] sm:gap-10 sm:p-7`}>
          <div>
            <h2 className="text-base text-muted-foreground">{isEn ? "Your birth number" : "તમારો મૂલાંક"}</h2>
            <p className="text-7xl font-bold leading-tight text-[#00685d] dark:text-[#6ed8c8]">{formatDigits(result.moolank, lang)}</p>
          </div>
          <div className="min-w-0">
            <dl className="flex flex-wrap gap-x-10 gap-y-3">
              {rows.map((row) => (
                <div key={row.label}>
                  <dt className="text-sm text-muted-foreground">{row.label}</dt>
                  <dd className="text-base font-semibold">{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 max-w-[60ch] text-base leading-relaxed">{result.guidance}</p>
          </div>
        </section>
      )}

      <p className="mt-6">
        <Link href="/category/ankashastra" className={TEXT_LINK}>
          {isEn ? "Read articles on numerology" : "અંકશાસ્ત્રના લેખો વાંચો"}
        </Link>
      </p>
    </PageShell>
  )
}
