"use client"

import { useLanguage } from "@/components/language-provider"
import { ShopCatalog } from "@/components/shop-catalog"
import { useLiveCategories } from "@/lib/api/hooks/use-shop-data"
import { getCategoryMeta } from "@/lib/data/shop-data"

export default function CategoryClient({ categorySlug }) {
  const { lang } = useLanguage()
  const live = useLiveCategories(lang)?.find((c) => c.slug === categorySlug)
  return <ShopCatalog category={categorySlug} title={live?.name || getCategoryMeta(categorySlug, lang)?.name} />
}
