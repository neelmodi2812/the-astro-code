"use client"

import { Suspense } from "react"
import { AstroHeader } from "@/components/astro-header"
import { AstroFooter } from "@/components/astro-footer"
import { Skeleton } from "@/components/ui/skeleton"
import { useLanguage } from "@/components/language-provider"
import { getSiteShell } from "@/lib/config/site"

export default function ArticleLoading() {
  const { lang, setLang } = useLanguage()
  const site = getSiteShell(lang)

  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<Skeleton className="h-16 w-full rounded-none" />}>
        <AstroHeader config={site.config} topBar={site.topBar} navLinks={site.navLinks} lang={lang} onToggleLang={setLang} />
      </Suspense>
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 pb-16 pt-8 sm:px-6 lg:pt-12" role="status">
        <span className="sr-only">{lang === "gu" ? "લેખ લોડ થઈ રહ્યો છે…" : "Loading article…"}</span>
        <Skeleton className="h-10 w-11/12" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
      </main>
      <AstroFooter config={site.config} footerLinks={site.footerLinks} social={site.social} lang={lang} />
    </div>
  )
}
