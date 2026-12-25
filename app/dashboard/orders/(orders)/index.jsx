"use client"

import Link from "next/link"

import { withDashboardData } from "@/components/dashboard-gate"
import { DashboardShell } from "@/components/dashboard-shell"
import { useLanguage } from "@/components/language-provider"
import { getWhatsAppUrl } from "@/lib/config/contact"
import { OUTLINE_CTA, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

const STEPS = [
  { gu: "ઓર્ડર મળ્યો", en: "Received" },
  { gu: "તૈયાર થાય છે", en: "Preparing" },
  { gu: "રવાના", en: "Sent" },
  { gu: "ડિલિવર", en: "Delivered" },
]

function Progress({ stage, lang }) {
  return (
    <ol className="mt-4 grid max-w-xl grid-cols-4 gap-1.5 text-sm">
      {STEPS.map((step, index) => {
        const reached = index < stage
        return (
          <li key={step.en} aria-current={index === stage - 1 ? "step" : undefined} className={index === stage - 1 ? "font-bold" : reached ? "" : "text-muted-foreground"}>
            <span className={`mb-1.5 block h-1.5 rounded-full ${reached ? "bg-[#00685d] dark:bg-[#6ed8c8]" : "bg-foreground/15"}`} />
            {step[lang]}
          </li>
        )
      })}
    </ol>
  )
}

function OrdersClient({ data }) {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const orders = data.ordersHistory

  return (
    <DashboardShell>
      <div className="flex flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[26px] font-bold leading-tight sm:text-[32px]">{isEn ? "Orders" : "ઓર્ડર"}</h1>
          {orders.length > 0 && (
            <Link href="/myshop" className={OUTLINE_CTA}>
              {isEn ? "Go to the shop" : "શોપ પર જાઓ"}
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div>
            <p className="text-base text-muted-foreground">{isEn ? "You have not ordered anything yet." : "તમે હજી કોઈ ઓર્ડર કર્યો નથી."}</p>
            <Link href="/myshop" className={`${PRIMARY_CTA} mt-5`}>
              {isEn ? "Go to the shop" : "શોપ પર જાઓ"}
            </Link>
          </div>
        ) : (
          <ul>
            {orders.map((order) => (
              <li key={order.id} className="border-t border-border py-5 text-base">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h2 className="text-lg font-semibold leading-normal">{order.product[lang]}</h2>
                  <strong className="text-lg">{isEn ? order.priceEn : order.price}</strong>
                </div>
                <p className="text-muted-foreground">
                  {formatDigits(order.date[lang], lang)}, {isEn ? "order" : "ઓર્ડર"} {order.id}
                </p>
                {order.status === "in-transit" ? (
                  <>
                    <Progress stage={order.stage} lang={lang} />
                    {order.address && (
                      <p className="mt-4">
                        <span className="text-muted-foreground">{isEn ? "Delivery to: " : "ડિલિવરી સરનામું: "}</span>
                        {order.address}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-1 font-semibold">{order.statusText[lang]}</p>
                )}
                {order.courier && (
                  <p className="mt-1">
                    <span className="text-muted-foreground">{isEn ? "Courier: " : "કુરિયર: "}</span>
                    {order.courier}
                  </p>
                )}
                <a
                  href={getWhatsAppUrl(isEn ? `I have a question about my order ${order.id}.` : `મારે મારા ઓર્ડર ${order.id} વિશે પૂછવું છે.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${TEXT_LINK} mt-2 inline-flex min-h-11 items-center`}
                >
                  {isEn ? "Ask about this order" : "આ ઓર્ડર વિશે પૂછો"}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashboardShell>
  )
}

export default withDashboardData(OrdersClient)
