"use client"

import Link from "next/link"

import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { TEXT_LINK } from "@/lib/config/ui"
import { PRIVACY_POLICY_DATA } from "@/lib/data/privacy-policy-data"

function Point({ title, children }) {
  return (
    <div>
      <h3 className="text-lg font-semibold leading-normal">{title}</h3>
      <div className="mt-1 text-base leading-relaxed">{children}</div>
    </div>
  )
}

function Section({ id, title, intro, children }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-border pt-8">
      <h2 className="text-2xl font-bold leading-snug">{title}</h2>
      <p className="mt-3 text-base leading-relaxed">{intro}</p>
      <div className="mt-6 flex flex-col gap-6">{children}</div>
    </section>
  )
}

export default function PrivacyPolicyClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const t = (value) => value?.[lang] || value?.gu
  const { navPills, complianceBadge, hero, sections } = PRIVACY_POLICY_DATA
  const { sec1, sec2, sec3, sec4, sec5, sec6 } = sections
  const officer = sec6.officer

  return (
    <PageShell activeCategory="privacy-policy">
      <PageTitle title={t(hero.title)} intro={t(complianceBadge.lastUpdated)} />

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label={isEn ? "On this page" : "આ પૃષ્ઠ પર"} className="lg:sticky lg:top-28">
          <ul className="flex flex-col">
            {navPills.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="flex min-h-11 items-center text-base text-foreground hover:underline">
                  {t(item.label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex min-w-0 max-w-[70ch] flex-col gap-12">
          <Section id="privacy-policy" title={t(sec1.title)} intro={t(sec1.intro)}>
            {[sec1.collectCard, sec1.usageCard].map((card) => (
              <Point key={card.title.en} title={t(card.title)}>
                <ul className="list-disc space-y-1 pl-5">
                  {card.items.map((item) => (
                    <li key={item.en}>{t(item)}</li>
                  ))}
                </ul>
              </Point>
            ))}
            <Point title={t(sec1.cookieCallout.title)}>{t(sec1.cookieCallout.desc)}</Point>
          </Section>

          <Section id="kundali-security" title={t(sec2.title)} intro={t(sec2.intro)}>
            {sec2.pillars.map((item) => (
              <Point key={item.title.en} title={t(item.title)}>
                {t(item.desc)}
              </Point>
            ))}
            {sec2.dataCards.map((card) => (
              <Point key={card.title.en} title={t(card.title)}>
                <ul className="list-disc space-y-1 pl-5">
                  {card.items.map((item) => (
                    <li key={item.en}>{t(item)}</li>
                  ))}
                </ul>
              </Point>
            ))}
            <Point title={isEn ? "Deleting your details" : "તમારી વિગતો દૂર કરવી"}>
              {isEn ? "You can delete your account, saved kundlis and addresses from " : "તમારું એકાઉન્ટ, સાચવેલી કુંડળી અને સરનામાં અહીંથી દૂર કરી શકો છો: "}
              <Link href="/dashboard/settings" className={TEXT_LINK}>
                {isEn ? "your profile" : "તમારી પ્રોફાઇલ"}
              </Link>
              .
            </Point>
          </Section>

          <Section id="consultation-cancel" title={t(sec3.title)} intro={t(sec3.intro)}>
            {sec3.tiers.map((tier) => (
              <Point key={tier.timeline.en} title={`${t(tier.timeline)}: ${t(tier.refund)}`}>
                {t(tier.desc)}
              </Point>
            ))}
            <Point title={t(sec3.doctorAbsenceNote.title).replace(/:$/, "")}>{t(sec3.doctorAbsenceNote.desc)}</Point>
          </Section>

          <Section id="shop-refunds" title={t(sec4.title)} intro={t(sec4.intro)}>
            {sec4.rules.map((rule) => (
              <Point key={rule.title.en} title={t(rule.title)}>
                {t(rule.desc)}
              </Point>
            ))}
          </Section>

          <Section id="payment-dispute" title={t(sec5.title)} intro={t(sec5.intro)}>
            {sec5.steps.map((step, index) => (
              <Point key={step.title.en} title={`${isEn ? index + 1 : step.step}. ${t(step.title)}`}>
                {t(step.desc)} <span className="text-muted-foreground">{t(step.time)}</span>
              </Point>
            ))}
            <Point title={t(sec5.failedTxnNotice.title)}>{t(sec5.failedTxnNotice.desc)}</Point>
          </Section>

          <Section id="grievance" title={t(sec6.title)} intro={t(sec6.intro)}>
            <Point title={t(officer.name)}>
              <p>{t(officer.designation)}, {t(officer.company)}</p>
              <p>{t(officer.location)}</p>
              <p>
                <a href={`mailto:${officer.email}`} className={TEXT_LINK}>
                  {officer.email}
                </a>
              </p>
              <p className="mt-2 text-muted-foreground">{t(officer.resolutionTime)}</p>
            </Point>
          </Section>
        </div>
      </div>
    </PageShell>
  )
}
