"use client"

import Image from "next/image"
import Link from "next/link"

import { useLanguage } from "@/components/language-provider"
import { PageShell } from "@/components/page-shell"
import { PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { ABOUT_DATA } from "@/lib/data/about-data"

const H2 = "text-2xl font-bold leading-snug sm:text-[28px]"

export default function AboutUsClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const { biography, pillarsSection, certificationsSection, pledge } = ABOUT_DATA

  return (
    <PageShell activeCategory="about-us">
      <section id="dr-vishal-modi" className="grid scroll-mt-28 items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-12">
        <div className="relative aspect-[4/5] w-full max-w-md overflow-hidden rounded-2xl bg-muted">
          <Image
            src="/images/dr-vishal-modi-hero-portrait.webp"
            alt={isEn ? "Dr. Vishal Modi" : "ડૉ. વિશાલ મોદી"}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 768px) 38vw, 100vw"
            className="object-cover object-[50%_25%]"
          />
        </div>
        <div className="min-w-0">
          <h1 className="text-[28px] font-bold leading-tight sm:text-4xl sm:leading-tight">{isEn ? "Dr. Vishal Modi" : "ડૉ. વિશાલ મોદી"}</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            {isEn ? "Founder of The Astro Code. Ph.D. in Vedic astrology, gold medalist." : "The Astro Code ના સંસ્થાપક. વૈદિક જ્યોતિષમાં Ph.D., ગોલ્ડ મેડાલિસ્ટ."}
          </p>
          <div className="mt-6 flex max-w-[65ch] flex-col gap-4 text-base leading-relaxed sm:text-[17px]">
            {biography.paragraphs.map((paragraph) => (
              <p key={paragraph.en}>{paragraph[lang] || paragraph.gu}</p>
            ))}
            <p>{pledge.description[lang] || pledge.description.gu}</p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/appointment" className={PRIMARY_CTA}>
              {isEn ? "Book consultation" : "પરામર્શ બુક કરો"}
            </Link>
            <Link href="/contact-us" className={TEXT_LINK}>
              {isEn ? "Address and phone" : "સરનામું અને ફોન"}
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className={H2}>{isEn ? "What he works on" : "કાર્યક્ષેત્ર"}</h2>
        <div className="mt-6 grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {pillarsSection.items.map((item) => (
            <div key={item.id} className="border-t border-border pt-4">
              <h3 className="text-lg font-semibold leading-normal">{item.title[lang] || item.title.gu}</h3>
              <p className="mt-1 text-base leading-relaxed text-muted-foreground">{item.desc[lang] || item.desc.gu}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className={H2}>{isEn ? "Degrees and recognition" : "પદવી અને સન્માન"}</h2>
        <ul className="mt-6">
          {certificationsSection.items.map((item) => (
            <li key={item.id} className="grid gap-x-8 gap-y-1 border-t border-border py-5 sm:grid-cols-[5rem_1fr]">
              <span className="text-base text-muted-foreground">{item.year[lang] || item.year.gu}</span>
              <div className="min-w-0">
                <h3 className="text-lg font-semibold leading-normal">{item.title[lang] || item.title.gu}</h3>
                <p className="text-base text-muted-foreground">{item.institution[lang] || item.institution.gu}</p>
                <p className="mt-2 max-w-[65ch] text-base leading-relaxed">{item.description[lang] || item.description.gu}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isEn ? "Reg. no. " : "નોંધણી નં. "}
                  {item.regNo}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  )
}
