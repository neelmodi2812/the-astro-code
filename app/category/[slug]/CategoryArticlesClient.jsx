"use client"

import * as React from "react"

import { ArticleCard } from "@/components/article-card"
import { CategoryLinks } from "@/components/category-links"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Skeleton } from "@/components/ui/skeleton"
import { contentService } from "@/lib/api/services/content"
import { fetchCategoryArticles } from "@/lib/api/services/category-articles"
import { OUTLINE_CTA } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

const PAGE_SIZE = 12
const GRID = "mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"

export default function CategoryArticlesClient({ slug }) {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const [shown, setShown] = React.useState(PAGE_SIZE)

  const [articleResult, setArticleResult] = React.useState(null)
  const [categoryResult, setCategoryResult] = React.useState(null)
  const [attempt, setAttempt] = React.useState(0)
  const isLoading = articleResult?.slug !== slug || articleResult?.lang !== lang || articleResult?.attempt !== attempt
  const articles = isLoading ? [] : articleResult.articles
  const failed = !isLoading && articleResult.failed
  const categories = categoryResult?.lang === lang ? categoryResult.categories : []
  const currentCategory = categories.find((category) => category.slug === slug)

  React.useEffect(() => {
    const controller = new AbortController()
    contentService.articles.categories(lang, { token: null, signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted && Array.isArray(result?.data)) {
          setCategoryResult({ lang, categories: result.data })
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [lang])

  React.useEffect(() => {
    const controller = new AbortController()
    fetchCategoryArticles(slug, lang, { signal: controller.signal })
      .then((articles) => {
        if (!controller.signal.aborted) {
          setArticleResult({ slug, lang, attempt, articles, failed: false })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setArticleResult({ slug, lang, attempt, articles: [], failed: true })
        }
      })
    return () => controller.abort()
  }, [slug, lang, attempt])

  const categoryTitle = React.useMemo(() => {
    if (currentCategory) {
      return lang === "en"
        ? currentCategory.name_en || currentCategory.name
        : currentCategory.name_gu || currentCategory.name
    }
    const FALLBACK_TITLES = {
      jyotirling: lang === "en" ? "Twelve Jyotirlingas" : "બાર જ્યોતિર્લિંગ",
      dharmik: lang === "en" ? "Religious" : "ધાર્મિક",
      jyotishshastra: lang === "en" ? "Astrology" : "જ્યોતિષશાસ્ત્ર",
      "bahuchar-maa-nu-rajwadu": lang === "en" ? "Shri Bahuchar Maa Rajwadu" : "શ્રી બહુચર માં નું રજવાડું",
      preranatmak: lang === "en" ? "Motivational" : "પ્રેરણાત્મક",
      ankashastra: lang === "en" ? "Numerology" : "અંકશાસ્ત્ર",
      navdurga: lang === "en" ? "Nine Forms of Navdurga" : "નવદુર્ગાના નવ સ્વરૂપો",
    }
    return FALLBACK_TITLES[slug] || slug
  }, [currentCategory, slug, lang])

  return (
    <PageShell activeCategory={slug}>
      <PageTitle title={categoryTitle} intro={currentCategory?.description}>
        {!isLoading && !failed && articles.length > 0 && (
          <p className="text-base text-muted-foreground">
            {formatDigits(articles.length, lang)} {isEn ? "articles" : "લેખ"}
          </p>
        )}
      </PageTitle>
      {categories.length > 0 && (
        <div className="mt-6">
          <CategoryLinks
            label={isEn ? "Topics" : "વિષયો"}
            items={categories.map((cat) => ({
              href: `/category/${cat.slug}`,
              label: (isEn ? cat.name_en : cat.name_gu) || cat.name,
              active: cat.slug === slug,
            }))}
          />
        </div>
      )}

      {isLoading ? (
        <div role="status" className={GRID}>
          <span className="sr-only">{isEn ? "Loading articles…" : "લેખો લોડ થઈ રહ્યા છે…"}</span>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i}>
              <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
              <Skeleton className="mt-3 h-6 w-4/5" />
              <Skeleton className="mt-2 h-4 w-28" />
            </div>
          ))}
        </div>
      ) : failed ? (
        <div role="alert" className="mt-8 flex flex-col items-start gap-4">
          <p className="text-base">{isEn ? "The articles did not load." : "લેખો લોડ થઈ શક્યા નથી."}</p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className={OUTLINE_CTA}>
            {isEn ? "Try again" : "ફરી પ્રયાસ કરો"}
          </button>
        </div>
      ) : articles.length === 0 ? (
        <p className="mt-8 text-base text-muted-foreground">
          {isEn ? "There are no articles in this topic yet." : "આ વિષયમાં હજુ કોઈ લેખ નથી."}
        </p>
      ) : (
        <>
          <div className={GRID}>
            {articles.slice(0, shown).map((article) => (
              <ArticleCard key={article.slug || article.id} article={article} lang={lang} />
            ))}
          </div>
          {shown < articles.length && (
            <button type="button" onClick={() => setShown((n) => n + PAGE_SIZE)} className={`${OUTLINE_CTA} mt-10`}>
              {isEn ? "Show more articles" : "વધુ લેખો બતાવો"}
            </button>
          )}
        </>
      )}
    </PageShell>
  )
}
