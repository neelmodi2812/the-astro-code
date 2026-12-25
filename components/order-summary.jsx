"use client"

import * as React from "react"

import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/sonner"
import { shopService } from "@/lib/api"
import { FIELD, OUTLINE_CTA, PANEL, TEXT_LINK } from "@/lib/config/ui"
import { formatRupees } from "@/lib/utils"

/** Totals and coupon for the cart and checkout. `cart` comes from useCart. */
export function OrderSummary({ cart, lang, items, children }) {
  const isEn = lang === "en"
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState("")
  const [checking, setChecking] = React.useState(false)

  const applyCoupon = async (e) => {
    e.preventDefault()
    const clean = code.trim().toUpperCase()
    if (!clean) return
    setChecking(true)
    setError("")
    try {
      const res = await shopService.validateCoupon(clean, cart.subtotal, lang)
      cart.saveCoupon({ code: res.data.code, discountPercent: res.data.discount_percent, discountAmount: res.data.discount_amount })
      setCode("")
      toast.success(isEn ? `Coupon ${res.data.code} applied` : `કૂપન ${res.data.code} લાગુ થઈ`)
    } catch (err) {
      setError(err.status === 422 ? err.message : isEn ? "The coupon could not be checked. Try again." : "કૂપન તપાસી શકાઈ નથી. ફરી પ્રયાસ કરો.")
    } finally {
      setChecking(false)
    }
  }

  return (
    <aside className={`${PANEL} p-5 text-base sm:p-6 lg:sticky lg:top-28`}>
      <h2 className="text-xl font-bold">{isEn ? "Your order" : "તમારો ઓર્ડર"}</h2>
      {items}
      <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
        <div className="flex justify-between gap-4">
          <dt>{isEn ? "Items" : "વસ્તુઓ"}</dt>
          <dd>{formatRupees(cart.subtotal, lang)}</dd>
        </div>
        {cart.coupon && (
          <div className="flex justify-between gap-4">
            <dt>
              {isEn ? "Coupon" : "કૂપન"} {cart.coupon.code}{" "}
              <button type="button" onClick={() => cart.saveCoupon(null)} className={`${TEXT_LINK} cursor-pointer`}>
                {isEn ? "Remove" : "દૂર કરો"}
              </button>
            </dt>
            <dd>-{formatRupees(cart.discount, lang)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt>{isEn ? "Delivery" : "ડિલિવરી"}</dt>
          <dd>{isEn ? "Free" : "મફત"}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3 font-bold">
          <dt>{isEn ? "Total" : "કુલ"}</dt>
          <dd className="text-2xl">{formatRupees(cart.total, lang)}</dd>
        </div>
      </dl>
      {!cart.coupon && (
        <form onSubmit={applyCoupon} className="mt-4">
          <div className="flex gap-2">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              aria-label={isEn ? "Coupon code" : "કૂપન કોડ"}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "coupon-error" : undefined}
              placeholder={isEn ? "Coupon code" : "કૂપન કોડ"}
              className={`${FIELD} min-w-0 flex-1`}
            />
            <button type="submit" disabled={checking} className={`${OUTLINE_CTA} px-4`}>
              {isEn ? "Apply" : "લાગુ કરો"}
            </button>
          </div>
          {error && (
            <p id="coupon-error" role="alert" className="mt-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </form>
      )}
      {children}
    </aside>
  )
}
