"use client"

import * as React from "react"
import { APPOINTMENT_DATA } from "@/lib/data/appointment-data"
import { formatNumber } from "@/lib/utils"
import { astrologyService } from "../services/astrology"

export const formatMoney = (amount, currency = "INR", lang = "en") =>
  `${currency === "USD" ? "$" : "₹"}${formatNumber(Number(amount), lang)}`

/**
 * Consultation durations with the price for the visitor's country.
 * The country is edge-detected and the backend decides the price from it (INR in India, USD elsewhere).
 * `ready` turns true once the backend has answered or failed; show no price before that.
 */
export function useConsultationConfig(lang) {
  const [country, setCountry] = React.useState(null)
  const [configData, setConfigData] = React.useState(null)
  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    let isMounted = true
    fetch("/api/region", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => isMounted && setCountry((data?.country || "").toUpperCase()))
      .catch(() => isMounted && setCountry(""))
    return () => {
      isMounted = false
    }
  }, [])

  React.useEffect(() => {
    if (country === null) return
    let isMounted = true
    astrologyService
      .consultationConfig(lang, country)
      .then((res) => {
        if (!isMounted) return
        const data = res?.data || res
        if (data && typeof data === "object") setConfigData(data)
      })
      .catch(() => {
        // Fall back to appointment-data.js
      })
      .finally(() => isMounted && setReady(true))
    return () => {
      isMounted = false
    }
  }, [lang, country])

  const durations = React.useMemo(() => {
    const live = configData?.durations
    return (APPOINTMENT_DATA[lang] || APPOINTMENT_DATA.gu).durations.map((d) => {
      const match = Array.isArray(live) ? live.find((x) => Number(x.minutes) === d.minutes) : null
      return match
        ? {
            ...d,
            price: Number(match.price),
            originalPrice: Number(match.original_price ?? d.originalPrice),
            currency: match.currency || "INR",
          }
        : { ...d, currency: "INR" }
    })
  }, [configData, lang])

  return { country, configData, durations, ready }
}
