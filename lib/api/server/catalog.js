import { cacheLife, cacheTag } from "next/cache"
import { shopService } from "../services/shop"
import { adaptListProduct, adaptProductDetail } from "../adapters/shop"
import { fetchWithRetry } from "./retry"
import { getSitemapData } from "./sitemap"

/**
 * Server-side catalog reads for SEO metadata, JSON-LD and static params.
 * Cached for a few minutes; `null` means the product does
 * not exist, while an API outage throws so it is never cached as "not found".
 */
export async function getProductBundle(slug, lang = "gu") {
  "use cache"
  cacheLife("minutes")
  cacheTag("products", "catalog", `product-${slug}`)

  try {
    const res = await fetchWithRetry((signal) => shopService.productDetail(slug, lang, { token: null, signal }))
    return {
      product: adaptProductDetail(res.data, lang),
      related: (res.related_products || []).map((p) => adaptListProduct(p, lang)),
    }
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

export async function getCatalogSlugs() {
  const live = await getSitemapData()
  return {
    products: live.products.map((p) => p.slug),
    categories: live.categories.map((c) => c.slug),
  }
}
