"use client"

import Link from "next/link"

import { SafeImage } from "@/components/ui/safe-image"
import { formatDate } from "@/lib/api/adapters/home"

/** One article from the API: picture, title, date. */
export function ArticleCard({ article, lang, showCategory = false }) {
  const isEn = lang === "en"
  const title = (isEn ? article.title_en : article.title_gu) || article.title
  const category = showCategory && ((isEn ? article.tag_en : article.tag_gu) || article.tag)
  const date = article.published_at ? formatDate(article.published_at, lang) : ""

  return (
    <Link href={`/article/${article.slug || article.id}`} className="group block min-w-0 text-foreground">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
        <SafeImage src={article.image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-normal group-hover:text-[#00685d] dark:group-hover:text-[#6ed8c8]">{title}</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">{[category, date].filter(Boolean).join(", ")}</p>
    </Link>
  )
}
