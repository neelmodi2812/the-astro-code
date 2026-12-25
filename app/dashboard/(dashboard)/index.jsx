"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"

import { ChoghadiyaPanel } from "@/components/choghadiya-panel"
import { withDashboardData } from "@/components/dashboard-gate"
import { DashboardShell } from "@/components/dashboard-shell"
import { KundliForm } from "@/components/kundli-form"
import { useLanguage } from "@/components/language-provider"
import { Skeleton } from "@/components/ui/skeleton"
import { formatMoney, useConsultationConfig } from "@/lib/api/hooks/use-consultation-config"
import { OUTLINE_CTA, PANEL, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

const isBlank = (value) => !value || /^[-—–•]$/.test(value)

function KundliList({ kundlis, lang }) {
  const isEn = lang === "en"
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground">{isEn ? "Your kundlis" : "તમારી કુંડળીઓ"}</h2>
        <Link href="/dashboard/kundli" className={TEXT_LINK}>
          {isEn ? "See all or add one" : "બધી જુઓ અથવા ઉમેરો"}
        </Link>
      </div>
      <ul>
        {kundlis.slice(0, 4).map((k) => {
          const chart = k.rashiLagna[lang] || k.rashiLagna.gu
          return (
            <li key={k.id} className="border-t border-border">
              <Link href="/dashboard/kundli" className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3.5 text-foreground hover:text-[#00685d] dark:hover:text-[#6ed8c8]">
                <span className="text-base font-semibold">{k.name[lang] || k.name.gu}</span>
                <span className="text-[15px] text-muted-foreground">
                  {[k.relation[lang] || k.relation.gu, isBlank(chart) ? null : chart].filter(Boolean).join(", ")}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function ConsultationCard({ upcoming, lang }) {
  const isEn = lang === "en"
  const { durations, ready } = useConsultationConfig(lang)

  return (
    <section className={`${PANEL} flex flex-col gap-4 p-5 sm:p-7`}>
      <div className="flex items-center gap-3.5">
        <Image src="/images/dr-vishal-modi-portrait-avatar.webp" alt="" width={64} height={64} className="size-16 shrink-0 rounded-full object-cover" />
        <div>
          <h2 className="text-lg font-bold leading-snug text-foreground">{isEn ? "Dr. Vishal Modi" : "ડૉ. વિશાલ મોદી"}</h2>
          <p className="text-sm text-muted-foreground">{isEn ? "Phone calls, Monday to Saturday" : "ફોન કૉલ, સોમવારથી શનિવાર"}</p>
        </div>
      </div>
      {upcoming ? (
        <>
          <p className="border-t border-border pt-4 text-[15px] leading-relaxed text-foreground">
            <strong className="block text-base">{formatDigits(upcoming.heading, lang)}</strong>
            {upcoming.title[lang] || upcoming.title.gu}
          </p>
          <Link href="/dashboard/consultations" className={OUTLINE_CTA}>
            {isEn ? "See booking" : "બુકિંગ જુઓ"}
          </Link>
        </>
      ) : (
        <>
          <ul>
            {durations.map((d) => (
              <li key={d.minutes} className="flex justify-between border-t border-border py-2.5 text-[15px] text-foreground">
                <span>{isEn ? `${d.minutes} minutes` : `${formatDigits(d.minutes, lang)} મિનિટ`}</span>
                {ready ? <strong>{formatMoney(d.price, d.currency, lang)}</strong> : <Skeleton className="h-5 w-16" />}
              </li>
            ))}
          </ul>
          <Link href="/appointment" className={OUTLINE_CTA}>
            {isEn ? "Choose a time" : "સમય પસંદ કરો"}
          </Link>
        </>
      )}
    </section>
  )
}

function OrderStrip({ order, lang }) {
  const isEn = lang === "en"
  return (
    <section className={`${PANEL} flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7`}>
      <p className="min-w-0 text-[15px] text-foreground">
        {order.isPlaceholder ? (
          isEn ? "You have no active orders." : "હાલ કોઈ સક્રિય ઓર્ડર નથી."
        ) : (
          <>
            <strong>{order.statusBadge[lang] || order.statusBadge.gu}:</strong> {order.productName[lang] || order.productName.gu}{" "}
            <span className="text-muted-foreground">{order.orderNumber}</span>
          </>
        )}
      </p>
      <Link href={order.isPlaceholder ? "/myshop" : "/dashboard/orders"} className={TEXT_LINK}>
        {order.isPlaceholder ? (isEn ? "Browse the shop" : "શોપ જુઓ") : isEn ? "Track order" : "ઓર્ડર ટ્રેક કરો"}
      </Link>
    </section>
  )
}

function DashboardClient({ data, refresh }) {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const kundlis = data.savedKundlis.list
  const firstName = data.userProfile.name.en.split(" ")[0]

  // Mounts only after the account has loaded in the browser, so reading the clock here is safe
  const todayText = new Date().toLocaleDateString(isEn ? "en-IN" : "gu-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  })

  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-[26px] font-bold leading-tight text-foreground sm:text-[32px]">
            {isEn ? `Namaste, ${firstName}` : `નમસ્તે, ${firstName}`}
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {formatDigits(todayText, lang)}, {isEn ? "Ahmedabad" : "અમદાવાદ"}
          </p>
        </div>

        <ChoghadiyaPanel />

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section className={`${PANEL} p-5 sm:p-7`}>
            {kundlis.length === 0 ? <KundliForm isEn={isEn} onSaved={refresh} /> : <KundliList kundlis={kundlis} lang={lang} />}
          </section>
          <ConsultationCard upcoming={data.upcomingConsultation} lang={lang} />
        </div>

        <OrderStrip order={data.activeOrder} lang={lang} />
      </div>
    </DashboardShell>
  )
}

export default withDashboardData(DashboardClient)
