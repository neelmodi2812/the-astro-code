"use client"

import ArticleLoading from "../loading"
import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Share2 } from "lucide-react"

import { ArticlePaywall } from "@/components/article-paywall"
import { AudioArticlePlayer } from "@/components/audio-article-player"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { SafeImage } from "@/components/ui/safe-image"
import { toast } from "@/components/ui/sonner"
import { useArticle } from "@/lib/api/hooks/use-article"
import { useAuth } from "@/lib/api/hooks/use-auth"
import { useHomeData } from "@/lib/api/hooks/use-home-data"
import { subscriptionService } from "@/lib/api/services/subscription"
import { MEMBERSHIP_ENABLED } from "@/lib/config/membership"
import { OUTLINE_CTA, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"

function ArticleUnavailable({ lang, onRetry }) {
  const isEn = lang === "en"
  return (
    <PageShell width="max-w-3xl">
      <PageTitle
        title={onRetry ? (isEn ? "The article did not load" : "લેખ લોડ થયો નથી") : isEn ? "This article is not here" : "આ લેખ અહીં નથી"}
        intro={
          onRetry
            ? isEn ? "Check your internet connection and try again." : "ઇન્ટરનેટ કનેક્શન તપાસીને ફરી પ્રયાસ કરો."
            : isEn ? "It may have been moved or removed." : "તે ખસેડાયો કે દૂર કરાયો હોઈ શકે છે."
        }
      />
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        {onRetry && (
          <button type="button" onClick={onRetry} className={PRIMARY_CTA}>
            {isEn ? "Try again" : "ફરી પ્રયાસ કરો"}
          </button>
        )}
        <Link href="/categories" className={onRetry ? TEXT_LINK : PRIMARY_CTA}>
          {isEn ? "All articles" : "બધા લેખ"}
        </Link>
      </div>
    </PageShell>
  )
}

export default function ArticleDetailClient({ initialId, initialArticle }) {
  const params = useParams()
  const rawId = params?.id || initialId || ""
  const articleId = React.useMemo(() => {
    if (!rawId) return ""
    try {
      return decodeURIComponent(String(rawId))
    } catch {
      return String(rawId)
    }
  }, [rawId])

  const { lang } = useLanguage()
  const isEn = lang === "en"
  const t = (value) => value?.[lang] || value?.gu || value?.en || (typeof value === "string" ? value : "")
  const data = useHomeData(lang)
  const { article, loading, notFound, failed, reload } = useArticle(articleId, initialArticle)

  const { isAuthenticated } = useAuth()
  const [subscribed, setSubscribed] = React.useState(false)
  React.useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    subscriptionService
      .status()
      .then((res) => {
        if (!cancelled && res?.data?.has_active_subscription) setSubscribed(true)
      })
      .catch(() => {})
    return () => {
      cancelled = true
      setSubscribed(false)
    }
  }, [isAuthenticated])
  const hasActiveSub = isAuthenticated && subscribed
  const isLocked = MEMBERSHIP_ENABLED && (article?.isLocked !== undefined ? article.isLocked && !hasActiveSub : !hasActiveSub)

  // The phone's own share sheet where there is one, else copy the link
  const handleShare = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: t(article.title), text: t(article.subtitle), url })
      } catch {
        // The reader closed the share sheet
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success(isEn ? "Link copied" : "લિંક કૉપિ થઈ")
    } catch {
      toast.error(isEn ? "The link could not be copied" : "લિંક કૉપિ થઈ શકી નથી")
    }
  }

  // The article's own related articles when the API provides them, else home hero stories (minus this one)
  const related = article?.related
  const heroStories = data.heroStories
  const relatedStories = React.useMemo(() => {
    if (related?.length) {
      return related.slice(0, 3).map((r) => ({
        id: r.id,
        image: r.image,
        title: r.title?.[lang] ?? r.title?.gu ?? "",
        date: r.date?.[lang] ?? r.date?.gu ?? "",
      }))
    }
    return (heroStories || []).filter((s) => s.id !== articleId).slice(0, 3)
  }, [related, heroStories, articleId, lang])

  // Determine current active navigation category based on article data
  const currentCategoryNavId = React.useMemo(() => {
    if (article?.categorySlug) {
      return article.categorySlug === "jyotirlinga" ? "jyotirling" : article.categorySlug
    }

    const rawId = String(articleId || "").toLowerCase()
    const rawSlug = String(article?.slug || "").toLowerCase()
    const catGu = String(article?.category?.gu || "").toLowerCase()
    const catEn = String(article?.category?.en || "").toLowerCase()

    if (
      rawSlug.includes("bahuchar") ||
      catGu.includes("બહુચર") ||
      catEn.includes("bahuchar") ||
      rawSlug.includes("anand-no-garbo")
    ) {
      return "bahuchar-maa-nu-rajwadu"
    }

    if (
      rawId.startsWith("jyotirling") ||
      rawSlug.includes("jyotirling") ||
      rawSlug.includes("somnath") ||
      rawSlug.includes("mahakal") ||
      rawSlug.includes("dwarka") ||
      catGu.includes("જ્યોતિર્લિંગ") ||
      catEn.includes("jyotirling")
    ) {
      return "jyotirling"
    }

    if (
      rawSlug.includes("navdurga") ||
      catGu.includes("નવદુર્ગા") ||
      catEn.includes("navdurga")
    ) {
      return "navdurga"
    }

    if (
      rawSlug.includes("kaal-sarp") ||
      rawSlug.includes("kundli") ||
      catGu.includes("જ્યોતિષ") ||
      catEn.includes("astrology")
    ) {
      return "jyotishshastra"
    }

    if (
      rawSlug.includes("moolank") ||
      rawSlug.includes("numerology") ||
      catGu.includes("અંક") ||
      catEn.includes("numerology")
    ) {
      return "ankashastra"
    }

    if (
      rawSlug.includes("preranatmak") ||
      catGu.includes("પ્રેરણાત્મક") ||
      catEn.includes("motivational")
    ) {
      return "preranatmak"
    }

    if (
      rawId.startsWith("feat") ||
      rawSlug.includes("bhakto") ||
      catGu.includes("ધાર્મિક") ||
      catEn.includes("dharmik")
    ) {
      return "dharmik"
    }

    return "dharmik"
  }, [articleId, article])

  if (loading) return <ArticleLoading />
  if (notFound || failed) return <ArticleUnavailable lang={lang} onRetry={failed ? reload : undefined} />

  const author = t(article.author?.name)
  const meta = [author && (isEn ? `By ${author}` : author), t(article.date), t(article.readTime)].filter(Boolean).join(", ")
  const audioText = t(article.audioText)

  return (
    <PageShell activeCategory={currentCategoryNavId}>
      <article className="mx-auto max-w-3xl">
        {t(article.category) && (
          <Link href={article.categorySlug ? `/category/${article.categorySlug}` : "/categories"} className={TEXT_LINK}>
            {t(article.category)}
          </Link>
        )}
        <h1 className="mt-2 text-[28px] font-bold leading-snug sm:text-4xl sm:leading-snug">{t(article.title)}</h1>
        {t(article.subtitle) && <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{t(article.subtitle)}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-base text-muted-foreground">{meta}</p>
          <button type="button" onClick={handleShare} className={`${OUTLINE_CTA} min-h-11 px-4`}>
            <Share2 className="size-[18px]" aria-hidden="true" />
            {isEn ? "Share" : "શેર કરો"}
          </button>
        </div>

        {article.heroImage && (
          <div className="relative mt-6 aspect-[16/10] overflow-hidden rounded-2xl bg-muted">
            <SafeImage src={article.heroImage} alt={article.heroImageAlt || t(article.title)} fill loading="eager" fetchPriority="high" sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
          </div>
        )}

        {hasActiveSub && audioText && (
          <div className="mt-6">
            <AudioArticlePlayer articleText={audioText} lang={lang} title={isEn ? "Listen to this article" : "આ લેખ સાંભળો"} />
          </div>
        )}

        <div className="mt-8 flex flex-col gap-5 text-[17px] leading-[1.8] sm:text-lg sm:leading-[1.8]">
          {t(article.lead) && <p className="whitespace-pre-line">{t(article.lead)}</p>}
          {isLocked ? (
            <ArticlePaywall
              lang={lang}
              onUnlocked={() => {
                setSubscribed(true)
                reload()
              }}
            />
          ) : (
            (article.sections || []).flatMap((section) => section.paragraphs || []).map((paragraph, index) => (
              <p key={index} className="whitespace-pre-line">
                {t(paragraph)}
              </p>
            ))
          )}
        </div>
      </article>

      {relatedStories.length > 0 && (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="text-2xl font-bold leading-snug">{isEn ? "Read next" : "આગળ વાંચો"}</h2>
          <div className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-3">
            {relatedStories.map((story) => (
              <Link key={story.id} href={`/article/${story.id}`} className="group block min-w-0">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                  <SafeImage src={story.image} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
                </div>
                <h3 className="mt-3 text-lg font-semibold leading-normal group-hover:text-[#00685d] dark:group-hover:text-[#6ed8c8]">{story.title}</h3>
                {story.date && <p className="mt-0.5 text-sm text-muted-foreground">{story.date}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </PageShell>
  )
}
