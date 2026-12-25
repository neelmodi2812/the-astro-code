"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/sonner"
import { useAuth } from "@/lib/api/hooks/use-auth"
import { subscriptionService } from "@/lib/api/services/subscription"
import { PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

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

export function ArticlePaywall({ lang = "gu", onUnlocked }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, user } = useAuth()

  const [plans, setPlans] = React.useState([])
  const [selectedPlanId, setSelectedPlanId] = React.useState(null)
  const [loadingPlans, setLoadingPlans] = React.useState(true)
  const [planLoadFailed, setPlanLoadFailed] = React.useState(false)
  const [planLoadAttempt, setPlanLoadAttempt] = React.useState(0)
  const [submitting, setSubmitting] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState("")

  React.useEffect(() => {
    const controller = new AbortController()
    subscriptionService
      .plans({ lang, token: null, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return
        if (!Array.isArray(res?.data)) throw new Error("Invalid subscription plans response")
        setPlans(res.data)
        const popular = res.data.find((plan) => plan.is_popular) || res.data[0]
        setSelectedPlanId((current) => res.data.some((plan) => plan.id === current) ? current : popular?.id ?? null)
        setPlanLoadFailed(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) setPlanLoadFailed(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPlans(false)
      })

    return () => controller.abort()
  }, [lang, planLoadAttempt])

  React.useEffect(() => {
    loadRazorpayScript()
  }, [])

  const retryPlans = () => {
    setLoadingPlans(true)
    setPlanLoadFailed(false)
    setPlanLoadAttempt((attempt) => attempt + 1)
  }

  const selectedPlan = plans.find((p) => p.id === selectedPlanId) || plans[0]

  const handleSubscribe = async () => {
    setErrorMessage("")

    if (!isAuthenticated) {
      toast.info(
        lang === "gu"
          ? "સબસ્ક્રિપ્શન લેવા માટે કૃપા કરીને પહેલાં લૉગિન કરો."
          : "Please log in first to subscribe."
      )
      router.push(`/login?redirect=${encodeURIComponent(pathname || "/")}`)
      return
    }

    const hasLoaded = await loadRazorpayScript()
    if (!hasLoaded || !window.Razorpay) {
      setErrorMessage(
        lang === "gu"
          ? "પેમેન્ટ ગેટવે લોડ કરવામાં સમસ્યા આવી. કૃપા કરીને થોડીવાર પછી પ્રયાસ કરો."
          : "Failed to initialize payment gateway. Please try again."
      )
      return
    }

    setSubmitting(true)

    try {
      const checkoutRes = await subscriptionService.checkout(selectedPlan.id)
      const data = checkoutRes?.data

      if (!data?.razorpay_order_id) {
        throw new Error(checkoutRes?.message || "Order initialization failed.")
      }

      const options = {
        key: data.key_id,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "The Astro Code",
        description: `${selectedPlan.name_en || selectedPlan.name_gu} - Subscription`,
        image: "/images/logo-mark.png",
        order_id: data.razorpay_order_id,
        prefill: {
          name: data.user?.name || user?.name || "",
          email: data.user?.email || user?.email || "",
          contact: data.user?.phone || user?.phone || "",
        },
        theme: {
          color: "#00685d",
        },
        handler: async function (response) {
          try {
            toast.loading(
              lang === "gu"
                ? "ચુકવણી ચકાસવામાં આવી રહી છે..."
                : "Verifying your subscription payment..."
            )

            await subscriptionService.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            })

            toast.dismiss()
            toast.success(
              lang === "gu"
                ? "ધન્યવાદ! તમારી સભ્યપદ સફળતાપૂર્વક સક્રિય થઈ ગઈ છે. લેખ અનલોક થયો!"
                : "Membership activated successfully! Full article unlocked."
            )

            if (onUnlocked) {
              onUnlocked()
            }
          } catch (err) {
            toast.dismiss()
            toast.error(
              err?.message ||
                (lang === "gu"
                  ? "વેરિફિકેશન નિષ્ફળ ગયું. અમારો સંપર્ક કરો."
                  : "Payment verification failed. Please contact support.")
            )
          } finally {
            setSubmitting(false)
          }
        },
        modal: {
          ondismiss: function () {
            setSubmitting(false)
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on("payment.failed", function (resp) {
        setErrorMessage(
          resp.error?.description ||
            (lang === "gu" ? "ચુકવણી નિષ્ફળ થઈ." : "Payment failed.")
        )
        setSubmitting(false)
      })
      rzp.open()
    } catch (err) {
      setErrorMessage(
        err?.message ||
          (lang === "gu"
            ? "ઓર્ડર શરૂ કરવામાં અસમર્થ. ફરી પ્રયાસ કરો."
            : "Could not initiate payment. Please try again.")
      )
      setSubmitting(false)
    }
  }

  const isEn = lang === "en"

  return (
    <section className="article-paywall mt-3 rounded-2xl border border-border bg-card p-5 text-base leading-relaxed sm:p-7" aria-labelledby="paywall-title">
      <h2 id="paywall-title" className="text-xl font-bold leading-snug sm:text-2xl">
        {isEn ? "Become a member to read the rest" : "આગળ વાંચવા માટે સભ્ય બનો"}
      </h2>

      {(planLoadFailed || errorMessage) && (
        <p role="alert" className="mt-4 text-base font-semibold text-destructive">
          {planLoadFailed ? (isEn ? "The plans did not load." : "યોજનાઓ લોડ થઈ નથી.") : errorMessage}
        </p>
      )}

      <fieldset className="mt-5 grid min-w-0 gap-3 sm:grid-cols-2" disabled={submitting}>
        <legend className="sr-only">{isEn ? "Choose a plan" : "યોજના પસંદ કરો"}</legend>
        {loadingPlans && plans.length === 0 && [0, 1].map((index) => <Skeleton key={index} className="h-40 rounded-xl" />)}
        {plans.map((plan) => {
          const isSelected = plan.id === selectedPlanId
          const features = (isEn ? plan.features_en : plan.features_gu) || plan.features || []
          const name = isEn ? plan.name_en : plan.name_gu
          return (
            <label
              key={plan.id}
              className={`flex min-w-0 cursor-pointer gap-3 rounded-xl border p-4 focus-within:ring-3 focus-within:ring-[#00685d]/40 ${
                isSelected ? "border-[#00685d] ring-1 ring-[#00685d] dark:border-[#6ed8c8] dark:ring-[#6ed8c8]" : "border-foreground/25"
              }`}
            >
              <input
                type="radio"
                name="article-subscription-plan"
                value={plan.id}
                checked={isSelected}
                onChange={() => setSelectedPlanId(plan.id)}
                aria-label={name}
                className="mt-1 size-5 shrink-0 accent-[#00685d]"
              />
              <span className="min-w-0">
                <span className="block font-semibold">{name}</span>
                <span className="mt-1 block">
                  <strong className="text-2xl">{formatDigits(`₹${Math.round(plan.price)}`, lang)}</strong>{" "}
                  <span className="text-muted-foreground">/ {isEn ? plan.duration_label_en : plan.duration_label_gu}</span>
                </span>
                {features.length > 0 && (
                  <span className="mt-2 block text-[15px] text-muted-foreground">
                    {features.slice(0, 3).map((feature) => (
                      <span key={feature} className="block">
                        {feature}
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="button"
          onClick={planLoadFailed ? retryPlans : handleSubscribe}
          disabled={submitting || loadingPlans || (!selectedPlan && !planLoadFailed)}
          className={`${PRIMARY_CTA} w-full sm:w-auto`}
        >
          {planLoadFailed
            ? isEn ? "Try again" : "ફરી પ્રયાસ કરો"
            : !selectedPlan
              ? loadingPlans ? (isEn ? "Loading plans…" : "લોડ થઈ રહ્યું છે…") : isEn ? "No plans right now" : "હાલ કોઈ યોજના નથી"
              : submitting
                ? isEn ? "Opening payment…" : "ચુકવણી ખૂલી રહી છે…"
                : formatDigits(isEn ? `Pay ₹${Math.round(selectedPlan.price)} and read` : `₹${Math.round(selectedPlan.price)} ચૂકવીને વાંચો`, lang)}
        </button>
        {!isAuthenticated && (
          <Link href={`/login?redirect=${encodeURIComponent(pathname || "/")}`} className={TEXT_LINK}>
            {isEn ? "Already a member? Sign in" : "પહેલેથી સભ્ય છો? લૉગિન કરો"}
          </Link>
        )}
      </div>
    </section>
  )
}
