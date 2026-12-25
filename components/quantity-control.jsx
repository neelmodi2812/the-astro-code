"use client"

import { Minus, Plus } from "lucide-react"

import { formatDigits } from "@/lib/utils"

const STEP = "inline-flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"

/** `min` 0 lets the cart remove an item by going below one. */
export function QuantityControl({ value, onChange, lang, min = 1, max = 10 }) {
  const isEn = lang === "en"
  return (
    <div role="group" aria-label={isEn ? "Quantity" : "જથ્થો"} className="inline-flex w-fit items-center rounded-xl border border-foreground/25 bg-card">
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={isEn ? "One less" : "એક ઓછું"} className={STEP}>
        <Minus className="size-[18px]" aria-hidden="true" />
      </button>
      <span aria-live="polite" className="min-w-9 text-center text-base font-semibold tabular-nums">
        {formatDigits(value, lang)}
      </span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={isEn ? "One more" : "એક વધુ"} className={STEP}>
        <Plus className="size-[18px]" aria-hidden="true" />
      </button>
    </div>
  )
}
