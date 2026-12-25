"use client"

import Image from "next/image"
import Link from "next/link"

import { useLanguage } from "@/components/language-provider"
import { formatMoney, useConsultationConfig } from "@/lib/api/hooks/use-consultation-config"
import { PRIMARY_CTA } from "@/lib/config/ui"

export function VedicPortalHero() {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const { durations, ready } = useConsultationConfig(lang)
  const from = formatMoney(durations[0].price, durations[0].currency, lang)

  return (
    <section className="bg-[#00544b] text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-x-12 px-4 sm:px-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:px-8">
        <div className="flex flex-col justify-center gap-5 py-12 lg:py-18">
          <p lang="gu" className="text-[17px] font-semibold text-[#fdc72d]">
            ॥ શ્રી ગણેશાય નમઃ ॥
          </p>
          <h1 className="text-balance text-4xl font-bold leading-[1.15] tracking-tight lg:text-[52px]">
            {isEn ? "Your kundli, read by Dr. Vishal Modi" : "ડૉ. વિશાલ મોદી દ્વારા તમારી કુંડળીનું વિશ્લેષણ"}
          </h1>
          <p className="max-w-[34em] text-lg leading-relaxed text-[#e3f0ed]">
            {isEn
              ? "Ph.D. in Vedic astrology and gold medalist. Book a phone call of 30 minutes or longer, Monday to Saturday"
              : "વૈદિક જ્યોતિષમાં Ph.D. અને ગોલ્ડ મેડાલિસ્ટ. ૩૦ મિનિટ કે વધુ સમયનો ફોન કૉલ બુક કરો, સોમવારથી શનિવાર"}
            {ready && (isEn ? `, from ${from}` : `, ${from} થી શરૂ`)}.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/appointment" className={`${PRIMARY_CTA} focus-visible:ring-white`}>
              {isEn ? "Book consultation" : "પરામર્શ બુક કરો"}
            </Link>
            <Link href="/dainik-panchang" className="inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4">
              {isEn ? "See today’s panchang" : "આજનું પંચાંગ જુઓ"}
            </Link>
          </div>
        </div>
        <div className="relative -mx-4 h-80 sm:-mx-6 md:mx-0 md:h-auto md:min-h-[480px]">
          <Image
            src="/images/dr-vishal-modi-hero-portrait.webp"
            alt={isEn ? "Dr. Vishal Modi" : "ડૉ. વિશાલ મોદી"}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover object-[50%_30%]"
          />
        </div>
      </div>
    </section>
  )
}
