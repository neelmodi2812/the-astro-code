"use client"

import * as React from "react"
import Link from "next/link"

import { AstroFooter } from "@/components/astro-footer"
import { AstroHeader } from "@/components/astro-header"
import { ChoghadiyaPanel } from "@/components/choghadiya-panel"
import { useLanguage } from "@/components/language-provider"
import { SafeImage } from "@/components/ui/safe-image"
import { Skeleton } from "@/components/ui/skeleton"
import { VedicPortalHero } from "@/components/vedic-portal-hero"
import { useHomeData } from "@/lib/api/hooks/use-home-data"
import { TEXT_LINK } from "@/lib/config/ui"

const LIST_SIZE = 5

/** The feed repeats articles across its sections, so show each one once: a lead, then the list. */
function pickArticles(data) {
  const seen = new Set()
  const unique = (items) =>
    items.filter((item) => {
      if (!item.id || seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  const latest = unique([
    ...(data.heroStories || []),
    ...(data.featuredArticles || []),
    ...(data.astroInsights || []).map((a) => ({ ...a, date: a.timeAgo })),
  ])
  const jyotirlingas = unique((data.jyotirlingas || []).map((a) => ({ ...a, title: a.heading, tag: a.title })))
  const [lead, ...rest] = latest
  // Keep two places for the Jyotirlinga stories
  const list = [...rest.slice(0, LIST_SIZE - 2), ...jyotirlingas.slice(0, 2), ...rest.slice(LIST_SIZE - 2)].slice(0, LIST_SIZE)
  return { lead, list }
}

const meta = (article) => [article.tag, article.date].filter(Boolean).join(", ")

function SectionHeading({ title, href, linkText }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3">
      <h2 className="text-2xl font-bold leading-snug text-foreground sm:text-[28px]">{title}</h2>
      <Link href={href} className={TEXT_LINK}>
        {linkText}
      </Link>
    </div>
  )
}

function Articles({ data, lang }) {
  const isEn = lang === "en"
  const { lead, list } = React.useMemo(() => pickArticles(data), [data])
  if (data.failed) {
    return (
      <section className="flex flex-col gap-4">
        <SectionHeading title={isEn ? "Latest articles" : "નવા લેખો"} href="/categories" linkText={isEn ? "All articles" : "બધા લેખો"} />
        <p className="text-base text-muted-foreground">
          {isEn ? "Articles did not load. Reload the page to try again." : "લેખો લોડ થઈ શક્યા નથી. ફરી પ્રયાસ કરવા પૃષ્ઠ રીલોડ કરો."}
        </p>
      </section>
    )
  }
  if (!data.isLoading && !lead) return null

  return (
    <section className="flex flex-col gap-6">
      <SectionHeading title={isEn ? "Latest articles" : "નવા લેખો"} href="/categories" linkText={isEn ? "All articles" : "બધા લેખો"} />
      {data.isLoading ? (
        <div role="status" className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
          <span className="sr-only">{isEn ? "Loading articles…" : "લેખો લોડ થઈ રહ્યા છે…"}</span>
          <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
          <div className="flex flex-col gap-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
          <Link href={`/article/${lead.id}`} className="group min-w-0 text-foreground">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-muted">
              <SafeImage src={lead.image} alt={lead.imageAlt || ""} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
            </div>
            <h3 className="mt-4 text-[22px] font-bold leading-normal group-hover:text-[#00685d] sm:text-2xl sm:leading-normal dark:group-hover:text-[#6ed8c8]">{lead.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{meta(lead)}</p>
          </Link>
          <ul className="min-w-0">
            {list.map((article) => (
              <li key={article.id} className="border-t border-border">
                <Link href={`/article/${article.id}`} className="block py-4 text-foreground hover:text-[#00685d] dark:hover:text-[#6ed8c8]">
                  <h3 className="text-lg font-semibold leading-normal">{article.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{meta(article)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Shop({ data, lang }) {
  const isEn = lang === "en"
  const products = data.products || []
  if (products.length === 0) return null

  return (
    <section className="flex flex-col gap-6">
      <SectionHeading title={isEn ? "From the shop" : "શોપમાંથી"} href="/myshop" linkText={isEn ? "All products" : "બધી વસ્તુઓ"} />
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        {products.slice(0, 4).map((product) => (
          <li key={product.id} className="min-w-0">
            <Link href={`/myshop/product/${product.id}`} className="group block text-foreground">
              <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-white">
                <SafeImage
                  src={product.image}
                  fallbackSrc="/images/silver-capped-rudraksha-mala.jpg"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-contain p-2"
                />
              </div>
              <h3 className="mt-3 text-base font-semibold leading-normal group-hover:text-[#00685d] dark:group-hover:text-[#6ed8c8]">{product.name}</h3>
              <p className="mt-0.5 text-base font-bold">{product.price}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function HomeClient({ initialFeed = null, initialFetchedAt = 0 }) {
  const { lang, setLang } = useLanguage()
  const data = useHomeData(lang, initialFeed, initialFetchedAt)

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AstroHeader config={data.config} topBar={data.topBar} navLinks={data.navLinks} activeCategory="home" lang={lang} onToggleLang={setLang} />
      <main className="flex-1">
        <VedicPortalHero />
        <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 py-10 sm:px-6 lg:gap-18 lg:px-8 lg:pb-18">
          <ChoghadiyaPanel />
          <Articles data={data} lang={lang} />
          <Shop data={data} lang={lang} />
        </div>
      </main>
      <AstroFooter config={data.config} footer={data.footer} />
    </div>
  )
}
