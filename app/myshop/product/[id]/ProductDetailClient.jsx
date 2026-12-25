"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Heart } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Price, ProductGrid, useShopActions } from "@/components/product-card"
import { QuantityControl } from "@/components/quantity-control"
import { SafeImage } from "@/components/ui/safe-image"
import { Skeleton } from "@/components/ui/skeleton"
import { useProduct } from "@/lib/api/hooks/use-product"
import { getWhatsAppUrl } from "@/lib/config/contact"
import { OUTLINE_CTA, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

const H2 = "text-2xl font-bold leading-snug"

function Gallery({ images, name, lang }) {
  const [index, setIndex] = React.useState(0)
  const isEn = lang === "en"
  return (
    <div className="min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
        <SafeImage src={images[index]} alt={name} fallbackSrc="/logo.png" fill loading="eager" fetchPriority="high" sizes="(min-width: 768px) 50vw, 100vw" className="object-contain" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((image, i) => (
            <button
              key={image}
              type="button"
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
              aria-label={isEn ? `Photo ${i + 1}` : `ફોટો ${formatDigits(i + 1, lang)}`}
              className={`relative size-20 cursor-pointer overflow-hidden rounded-xl border-2 ${i === index ? "border-[#00685d] dark:border-[#6ed8c8]" : "border-transparent"}`}
            >
              <SafeImage src={image} alt="" fallbackSrc="/logo.png" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ProductDetailClient({ productId, initialBundle }) {
  const router = useRouter()
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const { product, related, loading } = useProduct(productId, lang, initialBundle)
  const actions = useShopActions(lang)
  const [qty, setQty] = React.useState(1)

  if (!product) {
    return (
      <PageShell activeCategory="myshop">
        {loading ? (
          <div role="status" className="grid gap-8 md:grid-cols-2 lg:gap-14">
            <span className="sr-only">{isEn ? "Loading product…" : "પ્રોડક્ટ લોડ થઈ રહી છે…"}</span>
            <Skeleton className="aspect-square rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-8 w-32" />
            </div>
          </div>
        ) : (
          <>
            <PageTitle
              title={isEn ? "This product is not here" : "આ પ્રોડક્ટ અહીં નથી"}
              intro={isEn ? "It may have been removed from the shop." : "તે શોપમાંથી દૂર કરાઈ હોઈ શકે છે."}
            />
            <Link href="/myshop" className={`${PRIMARY_CTA} mt-6`}>
              {isEn ? "Go to the shop" : "શોપ પર જાઓ"}
            </Link>
          </>
        )}
      </PageShell>
    )
  }

  const soldOut = product.stockStatus === "out_of_stock"
  const wished = actions.isWishlisted(product.id)
  // Many products have only their own name as the description
  const description = product.description && product.description !== product.name ? product.description : ""
  const facts = [
    [isEn ? "Deity or planet" : "દેવ અથવા ગ્રહ", product.deityOrPlanet],
    [isEn ? "Origin" : "મૂળ સ્થાન", product.origin],
    [isEn ? "Mantra" : "મંત્ર", product.beejMantra],
    [isEn ? "Day to wear" : "ધારણ કરવાનો દિવસ", product.wearingDay],
    [isEn ? "Where to wear" : "ક્યાં ધારણ કરવું", product.fingerOrPosition],
    [isEn ? "Consecration" : "પ્રાણ-પ્રતિષ્ઠા", product.consecrationProcess],
    [isEn ? "Certificate" : "પ્રમાણપત્ર", product.authenticityDetails],
    [isEn ? "Product code" : "પ્રોડક્ટ કોડ", product.sku],
  ].filter(([, value]) => value)

  return (
    <PageShell activeCategory="myshop">
      <div className="grid items-start gap-8 md:grid-cols-2 lg:gap-14">
        <Gallery key={product.id} images={product.images} name={product.name} lang={lang} />

        <div className="min-w-0">
          {product.categoryName && (
            <Link href={`/myshop/${product.category}`} className={TEXT_LINK}>
              {product.categoryName}
            </Link>
          )}
          <h1 className="mt-1 text-[28px] font-bold leading-tight sm:text-4xl sm:leading-tight">{product.name}</h1>
          {product.subtitle && <p className="mt-2 text-lg text-muted-foreground">{product.subtitle}</p>}
          <Price product={product} lang={lang} className="mt-4 text-3xl" />
          <p className="mt-1 text-base text-muted-foreground">
            {soldOut
              ? isEn ? "Out of stock" : "સ્ટોકમાં નથી"
              : isEn ? "In stock. Delivery is free." : "સ્ટોકમાં છે. ડિલિવરી મફત છે."}
          </p>

          {!soldOut && (
            <div className="mt-6 flex flex-col gap-4">
              <QuantityControl value={qty} onChange={setQty} lang={lang} />
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => actions.add(product, qty) && router.push("/myshop/cart")} className={`${PRIMARY_CTA} flex-[1_1_12rem]`}>
                  {isEn ? "Buy now" : "હમણાં ખરીદો"}
                </button>
                <button type="button" onClick={() => actions.add(product, qty)} className={`${OUTLINE_CTA} flex-[1_1_12rem]`}>
                  {isEn ? "Add to cart" : "કાર્ટમાં ઉમેરો"}
                </button>
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-6">
            <button type="button" onClick={() => actions.toggleWish(product)} aria-pressed={wished} className={`${TEXT_LINK} inline-flex min-h-11 cursor-pointer items-center gap-2`}>
              <Heart className={`size-[18px] ${wished ? "fill-current" : ""}`} aria-hidden="true" />
              {wished ? (isEn ? "In your wishlist" : "વિશલિસ્ટમાં છે") : isEn ? "Add to wishlist" : "વિશલિસ્ટમાં ઉમેરો"}
            </button>
            <a
              href={getWhatsAppUrl(isEn ? `I have a question about this product: ${product.name}` : `મારે આ પ્રોડક્ટ વિશે પૂછવું છે: ${product.name}`)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${TEXT_LINK} inline-flex min-h-11 items-center`}
            >
              {isEn ? "Ask on WhatsApp" : "WhatsApp પર પૂછો"}
            </a>
          </div>

          {(description || product.benefits.length > 0) && (
            <div className="mt-6 flex max-w-[65ch] flex-col gap-4 border-t border-border pt-6 text-base leading-relaxed">
              {description && <p className="whitespace-pre-line">{description}</p>}
              {product.benefits.length > 0 && (
                <ul className="list-disc space-y-1 pl-5">
                  {product.benefits.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {facts.length > 0 && (
            <dl className="mt-6">
              {facts.map(([label, value]) => (
                <div key={label} className="grid gap-x-6 gap-y-0.5 border-t border-border py-3 text-base sm:grid-cols-[11rem_1fr]">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <Link href="/privacy-policy#shop-refunds" className={`${TEXT_LINK} mt-4 inline-flex min-h-11 items-center`}>
            {isEn ? "Returns and refunds" : "પરત અને રિફંડ"}
          </Link>
        </div>
      </div>

      {product.faqs.length > 0 && (
        <section className="mt-16 max-w-3xl">
          <h2 className={H2}>{isEn ? "Questions" : "પ્રશ્નો"}</h2>
          <div className="mt-4">
            {product.faqs.map((faq, i) => (
              <details key={i} className="border-t border-border py-4">
                <summary className="cursor-pointer text-base font-semibold">{faq.q}</summary>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {product.reviews.length > 0 && (
        <section className="mt-16 max-w-3xl">
          <h2 className={H2}>{isEn ? "Reviews" : "પ્રતિભાવ"}</h2>
          <ul className="mt-4">
            {product.reviews.map((review, i) => (
              <li key={review.id ?? i} className="border-t border-border py-4 text-base">
                <p className="font-semibold">
                  {review.name}
                  {review.rating > 0 && (
                    <span className="ml-3 font-normal text-muted-foreground">{formatDigits(isEn ? `${review.rating} out of 5` : `5 માંથી ${review.rating}`, lang)}</span>
                  )}
                </p>
                {review.title && <p className="mt-1 font-semibold">{review.title}</p>}
                <p className="mt-1 leading-relaxed">{review.comment}</p>
                {review.date && <p className="mt-1 text-sm text-muted-foreground">{review.date}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {related?.length > 0 && (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className={H2}>{isEn ? "More from the shop" : "શોપમાંથી વધુ"}</h2>
          <div className="mt-6">
            <ProductGrid products={related.slice(0, 4)} lang={lang} />
          </div>
        </section>
      )}
    </PageShell>
  )
}
