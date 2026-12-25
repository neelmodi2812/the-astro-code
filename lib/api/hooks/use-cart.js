"use client"

import * as React from "react"

import { shopService } from "@/lib/api"
import { loadLiveCatalog } from "@/lib/api/hooks/use-shop-data"
import { CART_KEY, readCoupon, readList, writeCart, writeCoupon } from "@/lib/cart"

/** The cart in this browser with live prices and the coupon, shared by the cart and checkout pages. */
export function useCart(lang) {
  const [items, setItems] = React.useState([])
  const [coupon, setCoupon] = React.useState(null)
  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    const read = () => setItems(readList(CART_KEY))
    const first = setTimeout(() => {
      read()
      setCoupon(readCoupon())
      setReady(true)
    }, 0)
    window.addEventListener("astro_cart_updated", read)
    window.addEventListener("storage", read)
    return () => {
      clearTimeout(first)
      window.removeEventListener("astro_cart_updated", read)
      window.removeEventListener("storage", read)
    }
  }, [])

  const saveItems = React.useCallback((next) => {
    setItems(next)
    try {
      writeCart(next)
    } catch {
      // Storage is blocked: the cart lasts for this page only
    }
  }, [])

  const saveCoupon = React.useCallback((next) => {
    setCoupon(next)
    writeCoupon(next)
  }, [])

  // Refresh stored prices from the live catalog (the server charges catalog prices anyway)
  React.useEffect(() => {
    if (!ready) return
    let cancelled = false
    loadLiveCatalog(lang)
      .then(({ products }) => {
        if (cancelled) return
        const bySlug = new Map(products.map((p) => [p.slug, p]))
        const stored = readList(CART_KEY)
        let changed = false
        const next = stored.map((item) => {
          const live = bySlug.get(item.productId)
          if (!live || live.price === item.price) return item
          changed = true
          return { ...item, price: live.price, originalPrice: live.originalPrice }
        })
        if (changed) saveItems(next)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [ready, lang, saveItems])

  const subtotal = items.reduce((sum, item) => sum + item.price * (item.qty || 1), 0)

  // Check the coupon again whenever the subtotal changes (caps and minimum order)
  const code = coupon?.code
  React.useEffect(() => {
    if (!ready || !code || subtotal <= 0) return
    let cancelled = false
    shopService
      .validateCoupon(code, subtotal, lang)
      .then((res) => {
        if (!cancelled) saveCoupon({ code: res.data.code, discountPercent: res.data.discount_percent, discountAmount: res.data.discount_amount })
      })
      .catch((error) => {
        // Only a definite rejection removes the coupon; network errors keep the estimate
        if (!cancelled && error.status === 422) saveCoupon(null)
      })
    return () => {
      cancelled = true
    }
  }, [ready, code, subtotal, lang, saveCoupon])

  const discount = !coupon
    ? 0
    : Math.round(coupon.discountAmount !== undefined ? coupon.discountAmount : subtotal * (coupon.discountPercent / 100))

  return {
    ready,
    items,
    saveItems,
    coupon,
    saveCoupon,
    subtotal,
    discount,
    total: Math.max(0, subtotal - discount),
    count: items.reduce((sum, item) => sum + (item.qty || 1), 0),
  }
}

/** Cart names are plain text, or { gu, en } in carts saved by older versions of the site. */
export function cartText(field, lang) {
  if (!field) return ""
  return typeof field === "object" ? field[lang] || field.gu || field.en || "" : String(field)
}

export function cartWhatsAppText({ items, coupon, discount, total, orderNumber, lang }) {
  const isEn = lang === "en"
  return [
    isEn ? "Namaste The Astro Code, I want to order:" : "નમસ્તે The Astro Code, મારે આ ઓર્ડર કરવો છે:",
    orderNumber && (isEn ? `Order number: ${orderNumber}` : `ઓર્ડર નંબર: ${orderNumber}`),
    ...items.map((item, i) => `${i + 1}. ${cartText(item.name, lang)} x${item.qty || 1}: ₹${item.price * (item.qty || 1)}`),
    coupon && (isEn ? `Coupon ${coupon.code}: -₹${discount}` : `કૂપન ${coupon.code}: -₹${discount}`),
    isEn ? `Total: ₹${total}` : `કુલ: ₹${total}`,
  ]
    .filter(Boolean)
    .join("\n")
}
