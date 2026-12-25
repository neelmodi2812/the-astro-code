"use client"

import * as React from "react"

import { shopService } from "@/lib/api/services/shop"
import { PRIMARY_CTA } from "@/lib/config/ui"

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false)
    if (window.Razorpay) return resolve(true)

    const existingScript = document.getElementById("razorpay-checkout-js")
    if (existingScript) {
      existingScript.onload = () => resolve(true)
      existingScript.onerror = () => resolve(false)
      return
    }

    const script = document.createElement("script")
    script.id = "razorpay-checkout-js"
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function RazorpayPaymentForm({
  razorpayOrderId,
  keyId,
  amount,
  currency = "INR",
  orderNumber,
  customerName = "",
  customerPhone = "",
  customerEmail = "",
  amountLabel,
  lang,
  onPaid,
}) {
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [scriptLoaded, setScriptLoaded] = React.useState(false)

  React.useEffect(() => {
    loadRazorpayScript().then((loaded) => setScriptLoaded(loaded))
  }, [])

  const handlePay = async () => {
    if (submitting) return
    setError("")

    const isLoaded = scriptLoaded || (await loadRazorpayScript())
    if (!isLoaded || !window.Razorpay) {
      setError(
        lang === "gu"
          ? "Razorpay લોડ થઈ શક્યું નથી. કૃપા કરીને થોડીવાર પછી પ્રયાસ કરો."
          : "Failed to load Razorpay SDK. Please check your connection."
      )
      return
    }

    setSubmitting(true)

    try {
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: "The Astro Code",
        description: `Order ${orderNumber}`,
        order_id: razorpayOrderId,
        handler: async function (response) {
          try {
            await shopService.verifyPayment(orderNumber, {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              customer_phone: customerPhone,
            })
            onPaid()
          } catch (err) {
            setError(
              err.message ||
                (lang === "gu" ? "ચુકવણી ચકાસણી નિષ્ફળ રહી." : "Payment verification failed.")
            )
            setSubmitting(false)
          }
        },
        prefill: {
          name: customerName,
          contact: customerPhone,
          email: customerEmail,
        },
        theme: {
          color: "#00685d",
        },
        modal: {
          ondismiss: function () {
            setSubmitting(false)
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on("payment.failed", function (response) {
        setError(
          response.error?.description ||
            (lang === "gu" ? "ચુકવણી નિષ્ફળ રહી." : "Payment failed.")
        )
        setSubmitting(false)
      })
      rzp.open()
    } catch (e) {
      setError(
        lang === "gu" ? "ચુકવણી વિન્ડો ખોલી શકાઈ નથી." : "Could not open payment window."
      )
      setSubmitting(false)
    }
  }

  // Auto trigger Razorpay popup once script is ready
  React.useEffect(() => {
    if (scriptLoaded && razorpayOrderId && keyId) {
      handlePay()
    }
  }, [scriptLoaded, razorpayOrderId, keyId])

  return (
    <div className="flex flex-col gap-5">
      <p className="flex items-baseline justify-between gap-4 text-base">
        <span>{lang === "gu" ? "ચૂકવવાની રકમ" : "Amount to pay"}</span>
        <strong className="text-2xl">{amountLabel}</strong>
      </p>

      {error && (
        <p role="alert" className="text-base font-semibold text-destructive">
          {error}
        </p>
      )}

      <button type="button" onClick={handlePay} disabled={submitting} className={`${PRIMARY_CTA} w-full`}>
        {submitting ? (lang === "gu" ? "ચુકવણી ખૂલી રહી છે…" : "Opening payment…") : lang === "gu" ? "હમણાં ચૂકવો" : "Pay now"}
      </button>
    </div>
  )
}
