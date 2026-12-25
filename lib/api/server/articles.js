import { cacheLife, cacheTag } from "next/cache"
import { contentService } from "../services/content"
import { adaptArticleDetail } from "../adapters/article"
import { fetchWithRetry } from "./retry"
import { getSitemapData } from "./sitemap"

/**
 * Server-side article read for SEO metadata / JSON-LD. `track: 0` keeps crawlers and
 * renders from inflating the view counter. Resolves to null only when the article does not exist; an API outage throws.
 */
export async function getArticleBundle(slug) {
  "use cache"
  cacheLife("minutes")
  cacheTag("articles", `article-${slug}`)

  try {
    const res = await fetchWithRetry((signal) =>
      contentService.articles.detail(slug, "gu", { token: null, query: { track: 0 }, signal })
    )
    return adaptArticleDetail(res.data)
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

export async function getArticleSlugs() {
  return (await getSitemapData()).articles.map((a) => a.slug)
}

export async function getCategoryArticleList(slug, lang, size) {
  "use cache"
  cacheLife({ stale: 30, revalidate: 60, expire: 3600 })
  cacheTag("articles", `category-articles-${slug}`)

  for (const delay of [0, 350, 900]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay))

    try {
      const response = await contentService.articles.list(
        { category: slug, per_page: size },
        lang,
        { token: null, signal: AbortSignal.timeout(3500) },
      )
      if (!Array.isArray(response?.data)) throw new Error("Invalid category response")
      return response.data
    } catch (error) {
      if (error.status >= 400 && error.status < 500 && error.status !== 429) throw error
    }
  }

  throw new Error("Category article service unavailable")
}
