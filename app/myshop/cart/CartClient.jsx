"use client"

import * as React from "react"
import Link from "next/link"

import { useLanguage } from "@/components/language-provider"
import { OrderSummary } from "@/components/order-summary"
import { PageShell, PageTitle } from "@/components/page-shell"
import { QuantityControl } from "@/components/quantity-control"
import { SafeImage } from "@/components/ui/safe-image"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/sonner"
import { cartText, cartWhatsAppText, useCart } from "@/lib/api/hooks/use-cart"
import { readList } from "@/lib/cart"
import { getWhatsAppUrl } from "@/lib/config/contact"
import { PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatRupees } from "@/lib/utils"

const SAVED_KEY = "astro_saved_items"
const ACTION = `${TEXT_LINK} inline-flex min-h-11 cursor-pointer items-center`

function CartRow({ item, lang, children }) {
  const name = cartText(item.name, lang)
  const href = `/myshop/product/${item.productId || item.id}`
  return (
    <li className="flex gap-4 border-t border-border py-5">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-28">
        <SafeImage src={item.image} alt="" fallbackSrc="/logo.png" fill sizes="112px" className="object-cover" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-lg font-semibold leading-normal">
            <Link href={href} className="hover:underline">
              {name}
            </Link>
          </h3>
          <strong className="text-lg">{formatRupees(item.price * (item.qty || 1), lang)}</strong>
        </div>
        {children}
      </div>
    </li>
  )
}

export default function CartClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const cart = useCart(lang)
  const [saved, setSaved] = React.useState([])

  React.useEffect(() => {
    const id = setTimeout(() => setSaved(readList(SAVED_KEY)), 0)
    return () => clearTimeout(id)
  }, [])

  const saveSaved = (next) => {
    setSaved(next)
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next))
    } catch {
      // Storage is blocked: the list lasts for this page only
    }
  }

  const setQty = (id, qty) => cart.saveItems(cart.items.map((item) => (item.id === id ? { ...item, qty } : item)))
  const remove = (item) => {
    const before = cart.items
    cart.saveItems(before.filter((i) => i.id !== item.id))
    toast(isEn ? "Removed from cart" : "કાર્ટમાંથી દૂર કરાયું", {
      action: { label: isEn ? "Undo" : "પાછું લાવો", onClick: () => cart.saveItems(before) },
    })
  }
  const saveForLater = (item) => {
    cart.saveItems(cart.items.filter((i) => i.id !== item.id))
    saveSaved([...saved.filter((i) => i.id !== item.id), item])
  }
  const moveToCart = (item) => {
    saveSaved(saved.filter((i) => i.id !== item.id))
    cart.saveItems([...cart.items.filter((i) => i.id !== item.id), { ...item, qty: 1 }])
  }

  return (
    <PageShell activeCategory="myshop">
      <PageTitle title={isEn ? "Your cart" : "તમારું કાર્ટ"} />

      {!cart.ready ? (
        <div role="status" className="mt-8 space-y-4">
          <span className="sr-only">{isEn ? "Loading cart…" : "કાર્ટ લોડ થઈ રહ્યું છે…"}</span>
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      ) : cart.items.length === 0 ? (
        <div className="mt-4">
          <p className="text-base text-muted-foreground sm:text-lg">{isEn ? "There is nothing in your cart yet." : "તમારા કાર્ટમાં હજી કંઈ નથી."}</p>
          <Link href="/myshop" className={`${PRIMARY_CTA} mt-6`}>
            {isEn ? "Go to the shop" : "શોપ પર જાઓ"}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
          <ul className="min-w-0">
            {cart.items.map((item) => (
              <CartRow key={item.id} item={item} lang={lang}>
                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
                  <QuantityControl value={item.qty || 1} onChange={(qty) => setQty(item.id, qty)} lang={lang} max={99} />
                  <button type="button" onClick={() => remove(item)} className={ACTION}>
                    {isEn ? "Remove" : "દૂર કરો"}
                  </button>
                  <button type="button" onClick={() => saveForLater(item)} className={ACTION}>
                    {isEn ? "Save for later" : "પછી માટે રાખો"}
                  </button>
                </div>
              </CartRow>
            ))}
          </ul>
          <OrderSummary cart={cart} lang={lang}>
            <Link href="/myshop/checkout" className={`${PRIMARY_CTA} mt-5 w-full`}>
              {isEn ? "Go to checkout" : "ચેકઆઉટ પર જાઓ"}
            </Link>
            <a href={getWhatsAppUrl(cartWhatsAppText({ ...cart, lang }))} target="_blank" rel="noopener noreferrer" className={`${ACTION} mt-2 w-full justify-center`}>
              {isEn ? "Order on WhatsApp instead" : "WhatsApp પર ઓર્ડર કરો"}
            </a>
          </OrderSummary>
        </div>
      )}

      {saved.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-2xl font-bold">{isEn ? "Saved for later" : "પછી માટે રાખેલું"}</h2>
          <ul>
            {saved.map((item) => (
              <CartRow key={item.id} item={{ ...item, qty: 1 }} lang={lang}>
                <div className="mt-1 flex flex-wrap gap-x-5">
                  <button type="button" onClick={() => moveToCart(item)} className={ACTION}>
                    {isEn ? "Move to cart" : "કાર્ટમાં લો"}
                  </button>
                  <button type="button" onClick={() => saveSaved(saved.filter((i) => i.id !== item.id))} className={ACTION}>
                    {isEn ? "Remove" : "દૂર કરો"}
                  </button>
                </div>
              </CartRow>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  )
}
