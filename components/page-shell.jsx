"use client"

import { AstroFooter } from "@/components/astro-footer"
import { AstroHeader } from "@/components/astro-header"
import { useLanguage } from "@/components/language-provider"
import { useHomeData } from "@/lib/api/hooks/use-home-data"

/** Header, page body and footer, the same on every page. `width` is the Tailwind max-width of the body. */
export function PageShell({ activeCategory = "", width = "max-w-7xl", className = "", children }) {
  const { lang, setLang } = useLanguage()
  const site = useHomeData(lang)

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AstroHeader config={site.config} topBar={site.topBar} navLinks={site.navLinks} activeCategory={activeCategory} lang={lang} onToggleLang={setLang} />
      <main className={`mx-auto w-full flex-1 px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-12 ${width} ${className}`}>{children}</main>
      <AstroFooter config={site.config} footer={site.footer} lang={lang} />
    </div>
  )
}

/** The one h1 of a page, a short line under it, and room for an action on the right. */
export function PageTitle({ title, intro, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-balance text-[28px] font-bold leading-tight text-foreground sm:text-4xl sm:leading-tight">{title}</h1>
        {intro && <p className="mt-2 max-w-[42em] text-base leading-relaxed text-muted-foreground sm:text-lg">{intro}</p>}
      </div>
      {children}
    </div>
  )
}
