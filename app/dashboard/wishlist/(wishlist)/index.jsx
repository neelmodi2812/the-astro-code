"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"

import { withDashboardData } from "@/components/dashboard-gate"
import { DashboardShell } from "@/components/dashboard-shell"
import { useLanguage } from "@/components/language-provider"
import { ProductCard, useShopActions } from "@/components/product-card"
import { Skeleton } from "@/components/ui/skeleton"
import { userService } from "@/lib/api"
import { adaptListProduct } from "@/lib/api/adapters/shop"
import { PRIMARY_CTA } from "@/lib/config/ui"

function WishlistClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const [products, setProducts] = React.useState(null)
  const { add } = useShopActions(lang)

  React.useEffect(() => {
    let cancelled = false
    userService.wishlist
      .list(lang)
      .then((res) => {
        if (!cancelled) setProducts((res.data || []).map((product) => adaptListProduct(product, lang)))
      })
      .catch((error) => {
        if (!cancelled) {
          setProducts([])
          toast.error(error.message)
        }
      })
    return () => {
      cancelled = true
    }
  }, [lang])

  // Everything here is in the wishlist, so the heart removes
  const actions = {
    add,
    isWishlisted: () => true,
    toggleWish: async (product) => {
      try {
        await userService.wishlist.remove(product.apiId)
        setProducts((prev) => prev.filter((item) => item.apiId !== product.apiId))
        toast.success(isEn ? "Removed from wishlist" : "વિશલિસ્ટમાંથી દૂર કરાયું")
      } catch (error) {
        toast.error(error.message)
      }
    },
  }

  return (
    <DashboardShell>
      <h1 className="text-[26px] font-bold leading-tight sm:text-[32px]">{isEn ? "Wishlist" : "વિશલિસ્ટ"}</h1>
      {products === null ? (
        <div role="status" className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3">
          <span className="sr-only">{isEn ? "Loading wishlist…" : "વિશલિસ્ટ લોડ થઈ રહી છે…"}</span>
          <Skeleton className="aspect-square rounded-2xl" />
          <Skeleton className="aspect-square rounded-2xl" />
        </div>
      ) : products.length === 0 ? (
        <div className="mt-7">
          <p className="text-base text-muted-foreground">
            {isEn ? "Tap the heart on a product to keep it here." : "પ્રોડક્ટને અહીં રાખવા તેના હૃદયના નિશાન પર ટૅપ કરો."}
          </p>
          <Link href="/myshop" className={`${PRIMARY_CTA} mt-5`}>
            {isEn ? "Go to the shop" : "શોપ પર જાઓ"}
          </Link>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} lang={lang} actions={actions} />
          ))}
        </div>
      )}
    </DashboardShell>
  )
}

export default withDashboardData(WishlistClient)
