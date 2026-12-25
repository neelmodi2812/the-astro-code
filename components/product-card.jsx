"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Heart } from "lucide-react"

import { SafeImage } from "@/components/ui/safe-image"
import { toast } from "@/components/ui/sonner"
import { useWishlist } from "@/lib/api/hooks/use-wishlist"
import { addToCart } from "@/lib/cart"
import { OUTLINE_CTA } from "@/lib/config/ui"
import { formatRupees } from "@/lib/utils"

/** Add-to-cart and wishlist actions with their messages, the same on every shop page. */
export function useShopActions(lang) {
  const router = useRouter()
  const isEn = lang === "en"
  const { isWishlisted, toggle } = useWishlist(lang)

  const add = (product, qty = 1) => {
    if (product.stockStatus === "out_of_stock") return false
    try {
      addToCart(product, qty)
    } catch {
      toast.error(isEn ? "Could not add this to your cart" : "કાર્ટમાં ઉમેરી શકાયું નથી")
      return false
    }
    toast.success(isEn ? `${product.name} is in your cart` : `${product.name} કાર્ટમાં ઉમેરાયું`, {
      action: { label: isEn ? "View cart" : "કાર્ટ જુઓ", onClick: () => router.push("/myshop/cart") },
    })
    return true
  }

  const toggleWish = async (product) => {
    try {
      const added = await toggle(product)
      toast.success(added ? (isEn ? "Added to wishlist" : "વિશલિસ્ટમાં ઉમેરાયું") : isEn ? "Removed from wishlist" : "વિશલિસ્ટમાંથી દૂર કરાયું")
    } catch (error) {
      toast.error(error.message)
    }
  }

  return { add, toggleWish, isWishlisted }
}

export function Price({ product, lang, className = "text-base" }) {
  const isEn = lang === "en"
  return (
    <p className={className}>
      <strong>{formatRupees(product.price, lang)}</strong>
      {product.originalPrice > product.price && (
        <>
          {" "}
          <span className="sr-only">{isEn ? "Earlier price" : "અગાઉની કિંમત"}</span>
          <s className="text-[0.85em] text-muted-foreground">{formatRupees(product.originalPrice, lang)}</s>
        </>
      )}
    </p>
  )
}

export function ProductCard({ product, lang, actions }) {
  const isEn = lang === "en"
  const soldOut = product.stockStatus === "out_of_stock"
  const wished = actions?.isWishlisted(product.id)
  return (
    <div className="group relative flex min-w-0 flex-col">
      <Link href={`/myshop/product/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
          <SafeImage src={product.image} alt="" fallbackSrc="/logo.png" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
        </div>
        <h3 className="mt-3 text-base font-semibold leading-normal group-hover:text-[#00685d] sm:text-lg dark:group-hover:text-[#6ed8c8]">{product.name}</h3>
      </Link>
      {product.subtitle && <p className="text-sm text-muted-foreground">{product.subtitle}</p>}
      <Price product={product} lang={lang} className="mt-0.5 text-base" />
      {actions && (
        <>
          <button
            type="button"
            onClick={() => actions.toggleWish(product)}
            aria-pressed={wished}
            aria-label={isEn ? `Wishlist: ${product.name}` : `વિશલિસ્ટ: ${product.name}`}
            className="absolute right-2 top-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-card/95 text-foreground"
          >
            <Heart className={`size-5 ${wished ? "fill-[#b3261e] text-[#b3261e]" : ""}`} aria-hidden="true" />
          </button>
          <div className="mt-auto pt-3">
            <button type="button" onClick={() => actions.add(product)} disabled={soldOut} className={`${OUTLINE_CTA} w-full px-3`}>
              {soldOut ? (isEn ? "Out of stock" : "સ્ટોકમાં નથી") : isEn ? "Add to cart" : "કાર્ટમાં ઉમેરો"}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export function ProductGrid({ products, lang, actions }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} lang={lang} actions={actions} />
      ))}
    </div>
  )
}
