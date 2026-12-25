"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { ArticleCard } from "@/components/article-card"
import { CategoryLinks } from "@/components/category-links"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useCategorySections } from "@/lib/api/hooks/use-nav-menu"
import { contentService } from "@/lib/api/services/content"
import { FIELD, OUTLINE_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

const GRID = "grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
const SEARCH_SIZE = 24

export default function CategoriesClient() {
  const router = useRouter()
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const sections = useCategorySections(lang)
  const [text, setText] = React.useState("")
  const [query, setQuery] = React.useState("")
  const [result, setResult] = React.useState(null)

  // /categories?q=… opens with a search; the old /categories?category=… links go to the topic page
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const category = params.get("category")
    if (category && category !== "all") {
      router.replace(`/category/${encodeURIComponent(category)}`)
      return
    }
    const q = params.get("q")?.trim()
    if (!q) return
    const timer = setTimeout(() => {
      setText(q)
      setQuery(q)
    }, 0)
    return () => clearTimeout(timer)
  }, [router])

  React.useEffect(() => {
    if (!query) return
    const controller = new AbortController()
    contentService.articles
      .list({ search: query, per_page: SEARCH_SIZE }, lang, { token: null, signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) setResult({ query, lang, articles: res?.data || [], total: res?.meta?.total ?? 0 })
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ query, lang, failed: true })
      })
    return () => controller.abort()
  }, [query, lang])

  const search = query && result?.query === query && result.lang === lang ? result : null
  const topics = (sections || []).filter(({ articles }) => articles.length > 0)

  const submit = (e) => {
    e.preventDefault()
    const next = text.trim()
    setQuery(next)
    window.history.replaceState(null, "", next ? `/categories?q=${encodeURIComponent(next)}` : "/categories")
  }

  const clear = () => {
    setText("")
    setQuery("")
    window.history.replaceState(null, "", "/categories")
  }

  return (
    <PageShell activeCategory="categories">
      <PageTitle title={isEn ? "Articles" : "લેખો"} />
      <form onSubmit={submit} role="search" className="mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <Input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label={isEn ? "Search articles" : "લેખો શોધો"}
          placeholder={isEn ? "Search in Gujarati, for example હનુમાન" : "શોધો, જેમ કે હનુમાન"}
          className={`${FIELD} bg-card`}
        />
        <button type="submit" className={OUTLINE_CTA}>
          {isEn ? "Search" : "શોધો"}
        </button>
      </form>

      {query ? (
        <section aria-live="polite" className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-2xl font-bold leading-snug sm:text-[28px]">
              {!search
                ? isEn ? "Searching…" : "શોધી રહ્યા છીએ…"
                : search.failed
                  ? isEn ? "The search did not work" : "શોધ થઈ શકી નથી"
                  : search.total === 0
                    ? isEn ? `Nothing found for “${query}”` : `“${query}” માટે કંઈ મળ્યું નથી`
                    : isEn ? `${search.total} articles for “${query}”` : `“${query}” માટે ${formatDigits(search.total, lang)} લેખ`}
            </h2>
            <button type="button" onClick={clear} className={`${TEXT_LINK} min-h-11 cursor-pointer`}>
              {isEn ? "Clear search" : "શોધ રદ કરો"}
            </button>
          </div>
          {search?.articles?.length > 0 && (
            <div className={`${GRID} mt-6`}>
              {search.articles.map((article) => (
                <ArticleCard key={article.slug || article.id} article={article} lang={lang} showCategory />
              ))}
            </div>
          )}
        </section>
      ) : sections === null ? (
        <div role="status" className={`${GRID} mt-10`}>
          <span className="sr-only">{isEn ? "Loading articles…" : "લેખો લોડ થઈ રહ્યા છે…"}</span>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="aspect-[4/3] w-full rounded-2xl" />
          ))}
        </div>
      ) : topics.length === 0 ? (
        <p className="mt-10 text-base text-muted-foreground">
          {isEn ? "The articles did not load. Reload the page to try again." : "લેખો લોડ થઈ શક્યા નથી. ફરી પ્રયાસ કરવા પૃષ્ઠ રીલોડ કરો."}
        </p>
      ) : (
        <>
          <div className="mt-6">
            <CategoryLinks
              label={isEn ? "Topics" : "વિષયો"}
              items={topics.map(({ category }) => ({
                href: `/category/${category.slug}`,
                label: (isEn ? category.name_en : category.name_gu) || category.name,
              }))}
            />
          </div>
          <div className="mt-12 flex flex-col gap-14">
            {topics.map(({ category, articles }) => (
              <section key={category.slug} className="flex flex-col gap-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="text-2xl font-bold leading-snug sm:text-[28px]">{(isEn ? category.name_en : category.name_gu) || category.name}</h2>
                  <Link href={`/category/${category.slug}`} className={TEXT_LINK}>
                    {category.articles_count
                      ? isEn ? `All ${category.articles_count} articles` : `બધા ${formatDigits(category.articles_count, lang)} લેખ`
                      : isEn ? "All articles" : "બધા લેખો"}
                  </Link>
                </div>
                <div className={GRID}>
                  {articles.slice(0, 3).map((article) => (
                    <ArticleCard key={article.slug || article.id} article={article} lang={lang} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </PageShell>
  )
}
