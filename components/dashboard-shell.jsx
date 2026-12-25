"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AstroHeader } from "@/components/astro-header"
import { AstroFooter } from "@/components/astro-footer"
import { useLanguage } from "@/components/language-provider"
import { useHomeData } from "@/lib/api/hooks/use-home-data"
import { ACCOUNT_NAV, DashboardSidebar, isNavActive } from "@/components/dashboard-sidebar"

const PROFILE_LINKS = [
  { href: "/dashboard/settings", label: { gu: "પ્રોફાઇલ", en: "Profile" } },
  { href: "/dashboard/addresses", label: { gu: "સરનામાં", en: "Addresses" } },
  { href: "/dashboard/wishlist", label: { gu: "વિશલિસ્ટ", en: "Wishlist" }, phoneOnly: true },
]

export function DashboardShell({ children }) {
  const pathname = usePathname()
  const { lang, setLang } = useLanguage()
  const siteData = useHomeData(lang)
  const showProfileLinks = PROFILE_LINKS.some((link) => !link.phoneOnly && pathname.startsWith(link.href))

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] dark:bg-[#1e201b] text-foreground selection:bg-[#fdc72d]/30">
      
      <AstroHeader
        navLinks={siteData.navLinks}
        config={siteData.config}
        topBar={siteData.topBar}
        activeCategory="login"
        lang={lang}
        onToggleLang={(newLang) => setLang(newLang)}
      />

      <main className="w-full flex-1 bg-background pb-14 pt-6 lg:pt-9">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10 lg:px-8">
          <div className="hidden lg:block">
            <DashboardSidebar />
          </div>
          <div className="min-w-0">
            {showProfileLinks && (
              <nav aria-label={lang === "en" ? "Profile sections" : "પ્રોફાઇલ વિભાગો"} className="mb-6 flex flex-wrap gap-2">
                {PROFILE_LINKS.map((link) => {
                  const active = pathname.startsWith(link.href)
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex min-h-11 items-center rounded-xl px-4 text-[15px] ${link.phoneOnly ? "lg:hidden" : ""} ${
                        active
                          ? "bg-[#e3f0ed] font-bold text-[#00544b] dark:bg-[#12453e] dark:text-white"
                          : "border border-border bg-card font-medium text-foreground hover:bg-muted"
                      }`}
                    >
                      {link.label[lang] || link.label.gu}
                    </Link>
                  )
                })}
              </nav>
            )}
            {children}
          </div>
        </div>
      </main>

      {/* Bottom padding keeps the footer clear of the phone tab bar */}
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <AstroFooter />
      </div>

      <nav
        aria-label={lang === "en" ? "My account" : "મારું એકાઉન્ટ"}
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {ACCOUNT_NAV.filter((item) => item.short).map((item) => {
          const active = isNavActive(item, pathname)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs ${
                active ? "font-bold text-[#00685d] dark:text-[#6ed8c8]" : "font-medium text-foreground/80"
              }`}
            >
              <Icon className="size-5" />
              <span>{item.short[lang] || item.short.gu}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
