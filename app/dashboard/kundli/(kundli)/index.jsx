"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"

import { withDashboardData } from "@/components/dashboard-gate"
import { DashboardShell } from "@/components/dashboard-shell"
import { KundliForm } from "@/components/kundli-form"
import { useLanguage } from "@/components/language-provider"
import { userService } from "@/lib/api"
import { OUTLINE_CTA, PANEL, TEXT_LINK } from "@/lib/config/ui"

const isBlank = (value) => !value || /^[-—–•]$/.test(value)

function KundliClient({ data, refresh }) {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const kundlis = data.savedKundlis.list
  const [adding, setAdding] = React.useState(false)
  const [editingId, setEditingId] = React.useState(null)
  const showForm = adding || kundlis.length === 0

  const remove = async (kundli) => {
    if (!window.confirm(isEn ? `Delete the kundli of ${kundli.name.en}? This cannot be undone.` : `${kundli.name.gu}ની કુંડળી કાઢી નાખવી છે? તે પાછી નહીં આવે.`)) return
    try {
      await userService.kundlis.remove(kundli.id)
      await refresh()
      toast.success(isEn ? "Kundli deleted" : "કુંડળી કાઢી નાખી")
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <DashboardShell>
      <div className="flex flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[26px] font-bold leading-tight sm:text-[32px]">{isEn ? "Kundlis" : "કુંડળી"}</h1>
          {kundlis.length > 0 && (
            <button type="button" onClick={() => { setAdding(!adding); setEditingId(null) }} aria-expanded={adding} className={OUTLINE_CTA}>
              {adding ? (isEn ? "Cancel" : "રદ કરો") : isEn ? "Add a kundli" : "કુંડળી ઉમેરો"}
            </button>
          )}
        </div>

        {showForm && (
          <section className={`${PANEL} p-5 sm:p-7`}>
            <KundliForm
              isEn={isEn}
              title={kundlis.length > 0 ? (isEn ? "New kundli" : "નવી કુંડળી") : undefined}
              onSaved={() => {
                setAdding(false)
                refresh()
              }}
            />
          </section>
        )}

        {kundlis.length > 0 && (
          <ul>
            {kundlis.map((kundli) => {
              if (editingId === kundli.id) {
                return (
                  <li key={kundli.id} className="border-t border-border py-5">
                    <section className={`${PANEL} p-5 sm:p-7`}>
                      <KundliForm
                        isEn={isEn}
                        title={isEn ? "Correct the birth details" : "જન્મ વિગતો સુધારો"}
                        kundli={kundli}
                        onCancel={() => setEditingId(null)}
                        onSaved={() => {
                          setEditingId(null)
                          refresh()
                        }}
                      />
                    </section>
                  </li>
                )
              }
              const facts = [
                [isEn ? "Birth" : "જન્મ", kundli.dob[lang]],
                [isEn ? "Place" : "સ્થળ", kundli.city[lang]],
                [isEn ? "Rashi and lagna" : "રાશિ અને લગ્ન", kundli.rashiLagna[lang]],
                [isEn ? "Nakshatra" : "નક્ષત્ર", kundli.nakshatra[lang]],
              ].filter(([, value]) => !isBlank(value))
              return (
                <li key={kundli.id} className="border-t border-border py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h2 className="text-lg font-semibold leading-normal">
                      {kundli.name[lang]} <span className="font-normal text-muted-foreground">({kundli.relation[lang]})</span>
                    </h2>
                    <div className="flex gap-5">
                    <button
                      type="button"
                      onClick={() => { setEditingId(kundli.id); setAdding(false) }}
                      aria-label={isEn ? `Edit the kundli of ${kundli.name.en}` : `${kundli.name.gu}ની કુંડળી સુધારો`}
                      className={`${TEXT_LINK} min-h-11 cursor-pointer`}
                    >
                      {isEn ? "Edit" : "સુધારો"}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(kundli)}
                      aria-label={isEn ? `Delete the kundli of ${kundli.name.en}` : `${kundli.name.gu}ની કુંડળી કાઢી નાખો`}
                      className={`${TEXT_LINK} min-h-11 cursor-pointer`}
                    >
                      {isEn ? "Delete" : "કાઢી નાખો"}
                    </button>
                    </div>
                  </div>
                  <dl className="mt-1 grid gap-x-8 gap-y-3 text-base sm:grid-cols-2">
                    {facts.map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-sm text-muted-foreground">{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  {!kundli.hasPlace && (
                    <p className="mt-3 text-[15px] text-muted-foreground">
                      {isEn ? "The birth place is missing. It is needed to read this kundli." : "જન્મ સ્થળ બાકી છે. આ કુંડળી જોવા માટે તે જરૂરી છે."}
                    </p>
                  )}
                  <Link href={`/appointment?kundli=${kundli.id}`} className={`${OUTLINE_CTA} mt-4 w-full sm:w-auto`}>
                    {isEn ? "Book a call for this kundli" : "આ કુંડળી માટે કૉલ બુક કરો"}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </DashboardShell>
  )
}

export default withDashboardData(KundliClient)
