"use client"

import * as React from "react"
import Link from "next/link"

import { CategoryLinks } from "@/components/category-links"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { ProductGrid, useShopActions } from "@/components/product-card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useShopData } from "@/lib/api/hooks/use-shop-data"
import { getWhatsAppUrl } from "@/lib/config/contact"
import { FIELD, OUTLINE_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

const PAGE_SIZE = 12

/** The product list: the whole shop, or one category of it. */
export function ShopCatalog({ category, title, intro }) {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const shop = useShopData(lang)
  const actions = useShopActions(lang)
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState("popular")
  const [shown, setShown] = React.useState(PAGE_SIZE)

  const inCategory = category ? shop.products.filter((p) => p.category === category) : shop.products
  const q = query.trim().toLowerCase()
  const products = inCategory.filter((p) => !q || [p.name, p.subtitle, p.details].some((text) => text?.toLowerCase().includes(q)))
  if (sort === "price-asc") products.sort((a, b) => a.price - b.price)
  if (sort === "price-desc") products.sort((a, b) => b.price - a.price)

  const categories = shop.quickCategories.filter((c) => c.count > 0)
  const heading = title || categories.find((c) => c.id === category)?.name || (isEn ? "Shop" : "શોપ")

  return (
    <PageShell activeCategory="myshop">
      <PageTitle title={heading} intro={intro} />

      {categories.length > 0 && (
        <div className="mt-6">
          <CategoryLinks
            label={isEn ? "Shop categories" : "શોપ વિભાગો"}
            items={[
              { href: "/myshop", label: isEn ? "All" : "બધું", active: !category },
              ...categories.map((c) => ({ href: `/myshop/${c.id}`, label: c.name, active: c.id === category })),
            ]}
          />
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setShown(PAGE_SIZE)
          }}
          aria-label={isEn ? "Search products" : "પ્રોડક્ટ શોધો"}
          placeholder={isEn ? "Search products" : "પ્રોડક્ટ શોધો"}
          className={`${FIELD} min-w-0 flex-[1_1_16rem] bg-card sm:max-w-sm`}
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={isEn ? "Sort by" : "ક્રમ"} className={`${FIELD} flex-[1_1_12rem] cursor-pointer border bg-card sm:max-w-60`}>
          <option value="popular">{isEn ? "Our order" : "સામાન્ય ક્રમ"}</option>
          <option value="price-asc">{isEn ? "Price: low to high" : "કિંમત: ઓછીથી વધુ"}</option>
          <option value="price-desc">{isEn ? "Price: high to low" : "કિંમત: વધુથી ઓછી"}</option>
        </select>
      </div>

      <div className="mt-8">
        {shop.loading ? (
          <div role="status" className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
            <span className="sr-only">{isEn ? "Loading products…" : "પ્રોડક્ટ લોડ થઈ રહી છે…"}</span>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-square rounded-2xl" />
            ))}
          </div>
        ) : shop.error ? (
          <div role="alert" className="flex flex-wrap items-center gap-4 text-base">
            <p>{isEn ? "The products did not load." : "પ્રોડક્ટ લોડ થઈ નથી."}</p>
            <button type="button" onClick={shop.reload} className={OUTLINE_CTA}>
              {isEn ? "Try again" : "ફરી પ્રયાસ કરો"}
            </button>
          </div>
        ) : products.length === 0 ? (
          <p role="status" className="text-base">
            {q
              ? isEn ? `No product matches “${query.trim()}”.` : `“${query.trim()}” માટે કોઈ પ્રોડક્ટ મળી નથી.`
              : isEn ? "There are no products here right now." : "હાલ અહીં કોઈ પ્રોડક્ટ નથી."}{" "}
            {category && (
              <Link href="/myshop" className={TEXT_LINK}>
                {isEn ? "See the whole shop" : "આખી શોપ જુઓ"}
              </Link>
            )}
          </p>
        ) : (
          <>
            <ProductGrid products={products.slice(0, shown)} lang={lang} actions={actions} />
            {products.length > shown && (
              <div className="mt-10 flex justify-center">
                <button type="button" onClick={() => setShown(shown + PAGE_SIZE)} className={OUTLINE_CTA}>
                  {isEn ? `Show ${Math.min(PAGE_SIZE, products.length - shown)} more` : `વધુ ${formatDigits(Math.min(PAGE_SIZE, products.length - shown), lang)} બતાવો`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <p className="mt-14 border-t border-border pt-6 text-base text-muted-foreground">
        {isEn ? "Not sure which one to choose? " : "કયું પસંદ કરવું તે નક્કી નથી? "}
        <a href={getWhatsAppUrl(isEn ? "I need help choosing a product from the shop." : "મને શોપમાંથી પ્રોડક્ટ પસંદ કરવામાં મદદ જોઈએ છે.")} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
          {isEn ? "Ask on WhatsApp" : "WhatsApp પર પૂછો"}
        </a>
      </p>
    </PageShell>
  )
}
