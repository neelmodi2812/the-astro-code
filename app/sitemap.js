import { getSitemapData, getArticleCategories } from "@/lib/api/server/sitemap"

/**
 * Next.js App Router - Dynamic Comprehensive Sitemap Generation
 *
 * Automatically generates and serves /sitemap.xml
 * Lists all public indexable pages, categories, consecrated store products, and editorial articles.
 * Strictly adheres to Google Search Central and Bing Webmaster guidelines by excluding private/auth pages.
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 */
export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://theastrocode.com"

  // Live slugs from the backend.
  const [live, articleCategories] = await Promise.all([getSitemapData(), getArticleCategories()])

  // 1. Core Primary Static Pages (High Authority Public Landing Pages)
  const staticPages = [
    {
      url: `${baseUrl}`,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/dainik-panchang`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/appointment`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/myshop`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/categories`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/numerology`,
      changeFrequency: "monthly",
      priority: 0.6
    },
    {
      url: `${baseUrl}/about-us`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact-us`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ]

  const toEntries = (items, prefix, priority = 0.8) =>
    [...new Map(items.map((item) => [item.slug, item])).values()].map(({ slug, updatedAt }) => ({
      url: `${baseUrl}${prefix}/${slug}`,
      ...(updatedAt ? { lastModified: updatedAt } : {}),
      changeFrequency: "weekly",
      priority,
    }))

  return [
    ...staticPages,
    ...toEntries(articleCategories, "/category", 0.7),
    ...toEntries(live.categories, "/myshop"),
    ...toEntries(live.products, "/myshop/product"),
    ...toEntries(live.articles, "/article"),
  ]
}
