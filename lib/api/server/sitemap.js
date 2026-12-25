import { cacheLife, cacheTag } from "next/cache"
import { contentService } from "../services/content"
import { fetchWithRetry } from "./retry"

/** Every public slug with its last update time. Throws when the API is unreachable. */
export async function getSitemapData() {
  "use cache"
  cacheLife("minutes")
  cacheTag("articles-sitemap", "articles", "catalog-sitemap", "catalog", "products")

  const res = await fetchWithRetry((signal) => contentService.sitemap({ token: null, signal }))
  const pick = (list) => (list || []).map((x) => ({ slug: x.slug, updatedAt: x.updated_at || null }))
  return {
    articles: pick(res.data.articles),
    products: pick(res.data.products),
    categories: pick(res.data.categories),
  }
}

/** Article category slugs and names, as published in the admin. */
export async function getArticleCategories() {
  "use cache"
  cacheLife("minutes")
  cacheTag("articles")

  const res = await fetchWithRetry((signal) => contentService.articles.categories("gu", { token: null, signal }))
  return (res.data || []).map((c) => ({ slug: c.slug, name: c.name }))
}
