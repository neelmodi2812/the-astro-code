"use client"

import * as React from "react"
import Link from "next/link"

import { FormField } from "@/components/form-field"
import { useLanguage } from "@/components/language-provider"
import { OrderSummary } from "@/components/order-summary"
import { PageShell, PageTitle } from "@/components/page-shell"
import { RazorpayPaymentForm } from "@/components/razorpay-payment-form"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { shopService } from "@/lib/api"
import { cartText, cartWhatsAppText, useCart } from "@/lib/api/hooks/use-cart"
import { userStore } from "@/lib/api/token-store"
import { getWhatsAppUrl } from "@/lib/config/contact"
import { FIELD, OUTLINE_CTA, PANEL, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits, formatRupees } from "@/lib/utils"

const PAYMENT_METHODS = [
  { id: "cod", gu: "ડિલિવરી વખતે રોકડ", en: "Cash on delivery" },
  { id: "online", gu: "હમણાં ઓનલાઇન ચૂકવો (UPI, કાર્ડ, નેટબેન્કિંગ)", en: "Pay online now (UPI, card, net banking)" },
  { id: "whatsapp", gu: "WhatsApp પર ઓર્ડર નક્કી કરો", en: "Confirm the order on WhatsApp" },
]

function ItemLines({ items, lang }) {
  return (
    <ul className="mt-3 flex flex-col gap-2 text-base">
      {items.map((item) => (
        <li key={item.id} className="flex justify-between gap-4">
          <span className="min-w-0">
            {cartText(item.name, lang)}
            {(item.qty || 1) > 1 && ` × ${formatDigits(item.qty, lang)}`}
          </span>
          <span>{formatRupees(item.price * (item.qty || 1), lang)}</span>
        </li>
      ))}
    </ul>
  )
}

/** Mounted once the cart is read from this browser, so the saved profile can fill the form. */
function DeliveryForm({ cart, lang, onPlaced }) {
  const isEn = lang === "en"
  const [form, setForm] = React.useState(() => {
    const user = userStore.get()
    return {
      fullName: user?.name || "",
      phone: user?.phone || "",
      address: user?.address || "",
      city: user?.city || "",
      pincode: user?.pincode || "",
      paymentMethod: "cod",
    }
  })
  const [placing, setPlacing] = React.useState(false)
  const [error, setError] = React.useState("")
  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), required: true, className: FIELD })

  const placeOrder = async (e) => {
    e.preventDefault()
    if (placing || cart.items.length === 0) return
    setPlacing(true)
    setError("")
    try {
      // Prices and the coupon discount are recalculated by the server from the catalog
      const res = await shopService.placeOrder({
        customer_name: form.fullName.trim(),
        customer_phone: form.phone.trim(),
        shipping_address: form.address.trim(),
        city: form.city.trim() || undefined,
        pincode: form.pincode.trim() || undefined,
        payment_method: form.paymentMethod === "online" ? "online" : "cod",
        coupon_code: cart.coupon?.code,
        notes: form.paymentMethod === "whatsapp" ? "Customer prefers WhatsApp confirmation" : undefined,
        items: cart.items.map((item) => ({
          product_slug: item.productId,
          product_name: cartText(item.name, lang),
          product_image: item.image,
          quantity: item.qty || 1,
        })),
      })

      const order = {
        number: res.data.order_number,
        total: Number(res.data.total_amount),
        items: cart.items,
        coupon: cart.coupon,
        discount: cart.discount,
        address: [form.address, form.city, form.pincode].map((part) => part.trim()).filter(Boolean).join(", "),
        phone: form.phone.trim(),
        paymentMethod: form.paymentMethod,
      }
      if (res.requires_payment) {
        try {
          const payment = await shopService.startPayment(order.number, order.phone)
          order.payment = {
            razorpayOrderId: payment.data?.razorpay_order_id,
            keyId: payment.data?.key_id,
            amount: payment.data?.amount,
            currency: payment.data?.currency,
            orderNumber: payment.data?.order_number,
            customerName: payment.data?.customer_name,
            customerPhone: payment.data?.customer_phone,
            customerEmail: payment.data?.customer_email,
          }
        } catch {
          // The order exists but is unpaid: the confirmation says so
          order.paymentFailed = true
        }
      }
      onPlaced(order)
    } catch (err) {
      setError((err.errors && Object.values(err.errors)[0]?.[0]) || err.message)
      setPlacing(false)
    }
  }

  return (
    <form onSubmit={placeOrder} className={`${PANEL} min-w-0 p-5 sm:p-7`}>
      <h2 className="text-xl font-bold">{isEn ? "Where should we send it?" : "ક્યાં મોકલવું?"}</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <FormField id="checkout-name" label={isEn ? "Full name" : "પૂરું નામ"}>
          <Input {...field("fullName")} autoComplete="name" />
        </FormField>
        <FormField id="checkout-phone" label={isEn ? "Mobile number" : "મોબાઇલ નંબર"}>
          <Input {...field("phone")} type="tel" autoComplete="tel" />
        </FormField>
        <FormField id="checkout-address" label={isEn ? "House number, street and area" : "ઘર નંબર, શેરી અને વિસ્તાર"} className="sm:col-span-2">
          <Input {...field("address")} autoComplete="street-address" />
        </FormField>
        <FormField id="checkout-city" label={isEn ? "City or village" : "શહેર કે ગામ"}>
          <Input {...field("city")} autoComplete="address-level2" />
        </FormField>
        <FormField id="checkout-pincode" label={isEn ? "PIN code" : "પિનકોડ"}>
          <Input {...field("pincode")} inputMode="numeric" autoComplete="postal-code" />
        </FormField>
      </div>

      <fieldset className="mt-8">
        <legend className="text-xl font-bold">{isEn ? "How will you pay?" : "કેવી રીતે ચૂકવશો?"}</legend>
        <div className="mt-3 flex flex-col gap-2">
          {PAYMENT_METHODS.map((method) => (
            <label
              key={method.id}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-base ${
                form.paymentMethod === method.id ? "border-[#00685d] ring-1 ring-[#00685d] dark:border-[#6ed8c8] dark:ring-[#6ed8c8]" : "border-foreground/25"
              }`}
            >
              <input
                type="radio"
                name="payment-method"
                value={method.id}
                checked={form.paymentMethod === method.id}
                onChange={() => setForm({ ...form, paymentMethod: method.id })}
                className="size-5 shrink-0 accent-[#00685d]"
              />
              {method[lang]}
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="mt-5 text-base font-semibold text-destructive">
          {error}
        </p>
      )}
      <button type="submit" disabled={placing} className={`${PRIMARY_CTA} mt-7 w-full`}>
        {placing
          ? isEn ? "Placing order…" : "ઓર્ડર નોંધાઈ રહ્યો છે…"
          : `${isEn ? "Place order" : "ઓર્ડર કરો"}, ${formatRupees(cart.total, lang)}`}
      </button>
    </form>
  )
}

function Confirmation({ order, lang, onPaid }) {
  const isEn = lang === "en"
  if (order.payment) {
    return (
      <>
        <PageTitle title={isEn ? "Pay for your order" : "ઓર્ડરની ચુકવણી કરો"} intro={`${isEn ? "Order number" : "ઓર્ડર નંબર"} ${order.number}`} />
        <div className={`${PANEL} mt-6 max-w-xl p-5 sm:p-7`}>
          <RazorpayPaymentForm {...order.payment} amountLabel={formatRupees(order.total, lang)} lang={lang} onPaid={onPaid} />
        </div>
      </>
    )
  }
  return (
    <>
      <PageTitle
        title={isEn ? "Your order is placed" : "તમારો ઓર્ડર નોંધાઈ ગયો"}
        intro={
          order.paymentFailed
            ? isEn ? "The online payment did not open, so this order is unpaid. Message us on WhatsApp to pay." : "ઓનલાઇન ચુકવણી ખૂલી નથી, તેથી આ ઓર્ડર ચૂકવાયો નથી. ચૂકવવા માટે WhatsApp પર મેસેજ કરો."
            : isEn ? "We will contact you on your mobile number about delivery." : "ડિલિવરી માટે અમે તમારા મોબાઇલ નંબર પર સંપર્ક કરીશું."
        }
      />
      <section className={`${PANEL} mt-6 max-w-2xl p-5 text-base sm:p-7`}>
        <h2 className="text-xl font-bold">
          {isEn ? "Order" : "ઓર્ડર"} {order.number}
        </h2>
        <ItemLines items={order.items} lang={lang} />
        <p className="mt-4 flex justify-between gap-4 border-t border-border pt-4 font-bold">
          <span>{order.paid ? (isEn ? "Paid" : "ચૂકવ્યા") : isEn ? "Total" : "કુલ"}</span>
          <span>{formatRupees(order.total, lang)}</span>
        </p>
        <p className="mt-4">
          <span className="text-muted-foreground">{isEn ? "Delivery to: " : "ડિલિવરી સરનામું: "}</span>
          {order.address}
        </p>
      </section>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href={getWhatsAppUrl(cartWhatsAppText({ ...order, orderNumber: order.number, lang }))} target="_blank" rel="noopener noreferrer" className={OUTLINE_CTA}>
          {isEn ? "Message us about this order" : "આ ઓર્ડર વિશે મેસેજ કરો"}
        </a>
        <Link href="/myshop" className={TEXT_LINK}>
          {isEn ? "Back to the shop" : "શોપ પર પાછા જાઓ"}
        </Link>
      </div>
    </>
  )
}

export default function CheckoutClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const cart = useCart(lang)
  const [order, setOrder] = React.useState(null)

  const handlePlaced = (placed) => {
    setOrder(placed)
    cart.saveItems([])
    cart.saveCoupon(null)
    window.scrollTo({ top: 0 })
  }

  return (
    <PageShell activeCategory="myshop">
      {order ? (
        <Confirmation order={order} lang={lang} onPaid={() => setOrder((prev) => ({ ...prev, payment: null, paid: true }))} />
      ) : !cart.ready ? (
        <div role="status" className="space-y-6">
          <span className="sr-only">{isEn ? "Loading checkout…" : "ચેકઆઉટ લોડ થઈ રહ્યું છે…"}</span>
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : cart.items.length === 0 ? (
        <>
          <PageTitle title={isEn ? "Checkout" : "ચેકઆઉટ"} intro={isEn ? "There is nothing in your cart yet." : "તમારા કાર્ટમાં હજી કંઈ નથી."} />
          <Link href="/myshop" className={`${PRIMARY_CTA} mt-6`}>
            {isEn ? "Go to the shop" : "શોપ પર જાઓ"}
          </Link>
        </>
      ) : (
        <>
          <PageTitle title={isEn ? "Checkout" : "ચેકઆઉટ"} />
          <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
            <DeliveryForm cart={cart} lang={lang} onPlaced={handlePlaced} />
            <OrderSummary cart={cart} lang={lang} items={<ItemLines items={cart.items} lang={lang} />}>
              <Link href="/myshop/cart" className={`${TEXT_LINK} mt-4 inline-flex min-h-11 items-center`}>
                {isEn ? "Change the cart" : "કાર્ટ બદલો"}
              </Link>
            </OrderSummary>
          </div>
        </>
      )}
    </PageShell>
  )
}
