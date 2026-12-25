"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, BookOpen, Package, Phone, Heart, User } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { getWhatsAppUrl } from "@/lib/config/contact"

/** Account sections. `short` labels the phone tab bar; entries without one are desktop only. */
export const ACCOUNT_NAV = [
  { href: "/dashboard", exact: true, icon: LayoutDashboard, label: { gu: "ઓવરવ્યૂ", en: "Overview" }, short: { gu: "ઓવરવ્યૂ", en: "Overview" } },
  { href: "/dashboard/kundli", icon: BookOpen, label: { gu: "કુંડળી", en: "Kundli" }, short: { gu: "કુંડળી", en: "Kundli" } },
  { href: "/dashboard/consultations", icon: Phone, label: { gu: "પરામર્શ", en: "Consultations" }, short: { gu: "પરામર્શ", en: "Calls" } },
  { href: "/dashboard/orders", icon: Package, label: { gu: "ઓર્ડર્સ", en: "Orders" }, short: { gu: "ઓર્ડર્સ", en: "Orders" } },
  { href: "/dashboard/wishlist", icon: Heart, label: { gu: "વિશલિસ્ટ", en: "Wishlist" } },
  {
    href: "/dashboard/settings",
    also: ["/dashboard/addresses"],
    icon: User,
    label: { gu: "પ્રોફાઇલ અને સરનામાં", en: "Profile and addresses" },
    short: { gu: "પ્રોફાઇલ", en: "Profile" },
  },
]

export const isNavActive = (item, pathname) =>
  item.exact ? pathname === item.href : [item.href, ...(item.also || [])].some((href) => pathname.startsWith(href))

export function DashboardSidebar() {
  const pathname = usePathname()
  const { lang } = useLanguage()

  return (
    <nav aria-label={lang === "en" ? "My account" : "મારું એકાઉન્ટ"} className="flex flex-col gap-1">
      {ACCOUNT_NAV.map((item) => {
        const active = isNavActive(item, pathname)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-[15px] transition-colors ${
              active
                ? "bg-[#e3f0ed] font-bold text-[#00544b] dark:bg-[#12453e] dark:text-white"
                : "font-medium text-foreground/80 hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="size-5 shrink-0" />
            <span>{item.label[lang] || item.label.gu}</span>
          </Link>
        )
      })}
      <a
        href={getWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 border-t border-border px-3.5 pt-4 text-[15px] font-semibold text-[#00685d] underline underline-offset-4 dark:text-[#6ed8c8]"
      >
        {lang === "en" ? "Get help on WhatsApp" : "WhatsApp પર મદદ મેળવો"}
      </a>
    </nav>
  )
}
