"use client"

import { Skeleton } from "@/components/ui/skeleton"
import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { toast } from "sonner"
import { Calendar as CalendarIcon, Check, ChevronDown, ExternalLink, Loader2, MessageCircle, RotateCcw } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { useHomeData } from "@/lib/api/hooks/use-home-data"
import { tokenStore, userStore } from "@/lib/api/token-store"
import { userService } from "@/lib/api/services/user"
import { SITE_CONTACT } from "@/lib/config/contact"
import { astrologyService } from "@/lib/api/services/astrology"
import { APPOINTMENT_DATA } from "@/lib/data/appointment-data"
import { AstroHeader } from "@/components/astro-header"
import { AstroFooter } from "@/components/astro-footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { formatMoney, useConsultationConfig } from "@/lib/api/hooks/use-consultation-config"
import { FIELD, OUTLINE_CTA, PANEL, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { formatDigits } from "@/lib/utils"

// Checkout closes after 10 minutes; the server holds an unpaid slot for 15.
const CHECKOUT_WINDOW_MS = 10 * 60 * 1000
const REUSE_BOOKING_MS = 9 * 60 * 1000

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
    script.onerror = () => {
      // Drop the failed tag so the next attempt loads it again
      script.remove()
      resolve(false)
    }
    document.body.appendChild(script)
  })
}

function generateGoogleCalendarUrl({ title, description, location, startDate, startTime, durationMinutes }) {
  try {
    const [year, month, day] = startDate.split("-").map(Number)
    let hours = 10
    let minutes = 0
    if (startTime && startTime.includes(":")) {
      const parts = startTime.split(":")
      hours = parseInt(parts[0], 10)
      if (startTime.toLowerCase().includes("pm") && hours < 12) hours += 12
      if (startTime.toLowerCase().includes("am") && hours === 12) hours = 0
      const minPart = parts[1].replace(/[^0-9]/g, "")
      minutes = parseInt(minPart, 10) || 0
    }
    // IST is UTC + 5:30 -> subtract 5h 30m for UTC ISO string
    const start = new Date(Date.UTC(year, month - 1, day, hours - 5, minutes - 30))
    const end = new Date(start.getTime() + (durationMinutes || 30) * 60000)

    const formatGDate = (d) => d.toISOString().replace(/-|:|\.\d\d\d/g, "")

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      details: description,
      location: location || "Phone Consultation",
      dates: `${formatGDate(start)}/${formatGDate(end)}`,
    })

    return `https://calendar.google.com/calendar/render?${params.toString()}`
  } catch {
    return "https://calendar.google.com/calendar"
  }
}

const FIRST_DATES = 8

const choice = (selected) =>
  `cursor-pointer rounded-xl border-2 text-foreground outline-none transition-colors focus-visible:ring-3 focus-visible:ring-[#00685d]/50 dark:focus-visible:ring-[#fdc72d]/60 ${
    selected
      ? "border-[#00685d] bg-[#e3f0ed] dark:border-[#6ed8c8] dark:bg-[#12453e]"
      : "border-border bg-card hover:border-foreground/40"
  }`

const formatDay = (iso, lang) => {
  if (!iso) return "—"
  const [y, m, d] = iso.split("-").map(Number)
  const text = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(lang === "en" ? "en-IN" : "gu-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  })
  return formatDigits(text, lang)
}

// The API sends day and month names in English only
const shortDatePart = (iso, part, lang) => {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(lang === "en" ? "en-IN" : "gu-IN", {
    [part]: "short",
    timeZone: "UTC",
  })
}

function FormField({ id, label, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} className="text-sm font-semibold">
        {label}
      </Label>
      {children}
    </div>
  )
}

function SummaryRow({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-base font-semibold">{value}</dd>
    </div>
  )
}

export default function AppointmentClient() {
  const { lang, setLang } = useLanguage()
  const isEn = lang === "en"
  const siteData = useHomeData(lang)

  const t = APPOINTMENT_DATA[lang] || APPOINTMENT_DATA.gu

  // Only kundli readings are offered, so there is no topic step
  const selectedTopic = "kundli"

  const [selectedDuration, setSelectedDuration] = React.useState(30)

  // Mode is fixed: phone call only
  const selectedMode = "call" // phone consultation only

  const [availableDatesList, setAvailableDatesList] = React.useState([])
  const [selectedDate, setSelectedDate] = React.useState("")
  const [showAllDates, setShowAllDates] = React.useState(false)
  const [loadingDates, setLoadingDates] = React.useState(false)

  const [availableSlotsList, setAvailableSlotsList] = React.useState([])
  const [selectedSlot, setSelectedSlot] = React.useState("")
  const [loadingSlots, setLoadingSlots] = React.useState(false)

  const [formData, setFormData] = React.useState(() => {
    const u = typeof window !== "undefined" ? userStore.get() : null
    return {
      fullName: u?.name || "",
      phone: u?.phone || "",
      email: u?.email || "",
      gender: "male",
      dob: u?.birth_date || "",
      // The time input only shows HH:MM, so anything else would be submitted unseen
      tob: /^\d{2}:\d{2}/.exec(u?.birth_time || "")?.[0] || "",
      tobUnknown: false,
      pob: u?.place_of_birth || "",
      notes: "",
      whatsappConsent: true,
    }
  })

  // Name on the saved kundli this booking was started from
  const [filledFrom, setFilledFrom] = React.useState("")

  // The kundli page links here with only the kundli's id; its details come from the account.
  React.useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("kundli")
    if (!id || !tokenStore.get()) return
    let isMounted = true
    userService.kundlis
      .list()
      .then(({ data }) => {
        const kundli = data.find((k) => String(k.id) === id)
        if (!isMounted || !kundli) return
        setFormData((prev) => ({
          ...prev,
          fullName: kundli.name || prev.fullName,
          gender: kundli.gender || prev.gender,
          dob: (kundli.birth_date || "").slice(0, 10),
          tob: /^\d{2}:\d{2}/.exec(kundli.birth_time || "")?.[0] || "",
          tobUnknown: false,
          pob: kundli.birth_place || "",
        }))
        setFilledFrom(kundli.name)
      })
      .catch(() => {
        if (isMounted) toast.error(lang === "en" ? "Could not load the saved kundli. Fill in the birth details below." : "સાચવેલી કુંડળી લોડ થઈ નથી. નીચે જન્મ વિગતો ભરો.")
      })
    return () => {
      isMounted = false
    }
    // Only once: a language change must not undo what the visitor has typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Prices and WhatsApp number from the backend, for the visitor's country
  const { country, configData, durations, ready: pricesReady } = useConsultationConfig(lang)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [bookingConfirmed, setBookingConfirmed] = React.useState(null)
  // Booking created but not paid yet, so pressing Pay again reopens the same Razorpay order.
  const pendingBookingRef = React.useRef(null)
  // null | { type: "unpaid", bookingNumber } | { type: "unverified", bookingNumber, proof, confirmedState }
  const [paymentIssue, setPaymentIssue] = React.useState(null)

  // Fetch Available Dates whenever selectedMode changes
  React.useEffect(() => {
    let isMounted = true
    setLoadingDates(true)

    astrologyService
      .availableDates({ mode: selectedMode }, lang)
      .then((res) => {
        if (!isMounted) return
        const dates = res?.data?.dates || res?.dates || []
        if (Array.isArray(dates) && dates.length > 0) {
          setAvailableDatesList(dates)
          setSelectedDate(dates[0].date)
        } else {
          setAvailableDatesList([])
          setSelectedDate("")
        }
      })
      .catch(() => {
        if (!isMounted) return
        setAvailableDatesList([])
        setSelectedDate("")
      })
      .finally(() => {
        if (isMounted) setLoadingDates(false)
      })

    return () => {
      isMounted = false
    }
  }, [selectedMode, lang])

  // Fetch Available Slots whenever date, duration or mode changes
  React.useEffect(() => {
    if (!selectedDate) return
    let isMounted = true
    setLoadingSlots(true)

    astrologyService
      .availableSlots({ mode: selectedMode, date: selectedDate, duration: selectedDuration }, lang)
      .then((res) => {
        if (!isMounted) return
        const slots = res?.data?.slots || res?.slots || []
        if (Array.isArray(slots) && slots.length > 0) {
          setAvailableSlotsList(slots)
          const firstAvail = slots.find((s) => s.available !== false)
          setSelectedSlot(firstAvail ? firstAvail.time_slot || firstAvail.label : "")
        } else {
          setAvailableSlotsList([])
          setSelectedSlot("")
        }
      })
      .catch(() => {
        if (!isMounted) return
        setAvailableSlotsList([])
        setSelectedSlot("")
      })
      .finally(() => {
        if (isMounted) setLoadingSlots(false)
      })

    return () => {
      isMounted = false
    }
  }, [selectedDate, selectedDuration, selectedMode, lang])

  const money = (amount, currency = "INR") => formatMoney(amount, currency, lang)

  const activeDurationObj = React.useMemo(() => {
    return durations.find((d) => d.minutes === selectedDuration) || durations[0]
  }, [selectedDuration, durations])

  const activeTopicObj = React.useMemo(() => {
    return t.topics.find((tp) => tp.id === selectedTopic) || t.topics[0]
  }, [selectedTopic, t.topics])

  const activeModeObj = React.useMemo(() => {
    return t.modes.find((m) => m.id === selectedMode) || t.modes[0]
  }, [selectedMode, t.modes])

  const total = money(activeDurationObj.price, activeDurationObj.currency)
  const setField = (key) => (e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }))

  const completeBooking = (confirmedState, message) => {
    pendingBookingRef.current = null
    setPaymentIssue(null)
    setBookingConfirmed(confirmedState)
    toast.success(message)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // The booking is confirmed only after the server has verified the payment.
  const confirmPayment = async (proof, confirmedState) => {
    setIsSubmitting(true)
    try {
      await astrologyService.verifyPayment(proof, lang)
      completeBooking(
        confirmedState,
        isEn ? "Payment received! Booking confirmed." : "ચુકવણી સફળ રહી! અપોઇન્ટમેન્ટ કન્ફર્મ થઈ ગઈ છે."
      )
    } catch {
      setPaymentIssue({ type: "unverified", bookingNumber: proof.booking_number, proof, confirmedState })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Form Submission & Payment Processing
  const handleProceedToPayment = async (e) => {
    if (e && e.preventDefault) e.preventDefault()

    // Validation
    if (!formData.fullName.trim()) {
      toast.error(t.form.validationErrors.name)
      return
    }
    if (!formData.phone.trim() || formData.phone.trim().length < 8) {
      toast.error(t.form.validationErrors.phone)
      return
    }
    if (!selectedDate) {
      toast.error(t.form.validationErrors.date)
      return
    }
    if (!selectedSlot) {
      toast.error(t.form.validationErrors.slot)
      return
    }

    setIsSubmitting(true)

    const payload = {
      full_name: formData.fullName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim() || undefined,
      gender: formData.gender,
      birth_date: formData.dob || undefined,
      birth_time: formData.tobUnknown ? "Unknown" : formData.tob || undefined,
      birth_place: formData.pob.trim() || undefined,
      topic: selectedTopic,
      duration_minutes: selectedDuration,
      mode: selectedMode,
      country: country || undefined,
      booking_date: selectedDate,
      time_slot: selectedSlot,
      message: [
        `Topic: ${activeTopicObj.nameEn || activeTopicObj.name}`,
        `Duration: ${selectedDuration} Mins`,
        `Mode: ${selectedMode === "call" ? "Phone Call" : "In-Person Office Visit"}`,
        `Gender: ${formData.gender}`,
        formData.notes.trim() ? `Devotee Notes: ${formData.notes.trim()}` : null,
      ]
        .filter(Boolean)
        .join(" | "),
    }

    const payloadKey = JSON.stringify(payload)
    const previous = pendingBookingRef.current

    try {
      let booking = previous
      if (!booking || booking.key !== payloadKey || Date.now() - booking.createdAt > REUSE_BOOKING_MS) {
        const response = await astrologyService.bookConsultation(payload, lang)
        const resData = response?.data || response
        if (!resData?.booking_number) throw new Error()

        booking = {
          key: payloadKey,
          createdAt: Date.now(),
          date: selectedDate,
          slot: selectedSlot,
          razorpay: resData.razorpay,
          confirmedState: {
            bookingNumber: resData.booking_number,
            name: formData.fullName.trim(),
            phone: formData.phone.trim(),
            email: formData.email.trim(),
            topic: activeTopicObj.name,
            topicEn: activeTopicObj.nameEn,
            duration: activeDurationObj.title,
            durationMinutes: selectedDuration,
            mode: activeModeObj.title,
            modeId: selectedMode,
            date: selectedDate,
            slot: selectedSlot,
            amount: activeDurationObj.price,
            currency: activeDurationObj.currency,
            address: activeModeObj.address,
          },
        }
        pendingBookingRef.current = booking
      }

      setPaymentIssue(null)
      const { razorpay: rpData, confirmedState } = booking

      // The server did not ask for an online payment
      if (!rpData?.order_id || !rpData?.key_id) {
        completeBooking(
          confirmedState,
          isEn
            ? "Your consultation appointment is booked! Our team will contact you shortly."
            : "આપની પરામર્શ અપોઇન્ટમેન્ટ બુક થઈ ગઈ છે! અમારી ટીમ ટૂંક સમયમાં સંપર્ક કરશે."
        )
        return
      }

      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded || !window.Razorpay) {
        setPaymentIssue({ type: "unpaid", bookingNumber: confirmedState.bookingNumber })
        toast.error(
          isEn
            ? "Could not open the payment window. Check your internet and try again."
            : "ચુકવણી વિન્ડો ખૂલી શકી નથી. ઇન્ટરનેટ તપાસી ફરી પ્રયાસ કરો."
        )
        return
      }

      let paid = false
      const rzp = new window.Razorpay({
        key: rpData.key_id,
        amount: rpData.amount,
        currency: rpData.currency || "INR",
        name: "The Astro Code",
        description: `${activeDurationObj.title} with Dr. Vishal Modi`,
        order_id: rpData.order_id,
        // Close before the server releases the unpaid slot (15 minutes)
        timeout: Math.max(60, Math.floor((booking.createdAt + CHECKOUT_WINDOW_MS - Date.now()) / 1000)),
        handler: (rpResponse) => {
          paid = true
          return confirmPayment(
            {
              booking_number: confirmedState.bookingNumber,
              razorpay_order_id: rpResponse.razorpay_order_id,
              razorpay_payment_id: rpResponse.razorpay_payment_id,
              razorpay_signature: rpResponse.razorpay_signature,
            },
            confirmedState
          )
        },
        prefill: {
          name: formData.fullName.trim(),
          contact: formData.phone.trim(),
          email: formData.email.trim(),
        },
        theme: {
          color: "#00685d",
        },
        modal: {
          ondismiss: () => {
            if (paid) return
            setPaymentIssue({ type: "unpaid", bookingNumber: confirmedState.bookingNumber })
            toast.error(
              isEn
                ? "Payment not completed. Your appointment is not confirmed yet."
                : "ચુકવણી પૂર્ણ થઈ નથી. આપની અપોઇન્ટમેન્ટ હજુ કન્ફર્મ નથી."
            )
          },
        },
      })
      rzp.open()
    } catch (err) {
      const heldByThisVisitor =
        err.status === 409 && previous?.date === selectedDate && previous?.slot === selectedSlot
      if (heldByThisVisitor) {
        toast.error(
          isEn
            ? "This slot is still held by your earlier attempt. Choose another slot or try again in 15 minutes."
            : "આ સમય આપના અગાઉના પ્રયાસ માટે હજુ રોકાયેલો છે. બીજો સમય પસંદ કરો અથવા ૧૫ મિનિટ પછી પ્રયાસ કરો."
        )
      } else {
        toast.error(err.message || (isEn ? "Failed to schedule appointment" : "અપોઇન્ટમેન્ટ બુકિંગમાં ક્ષતિ આવી"))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  // WhatsApp click handler
  const handleWhatsAppContact = () => {
    if (!bookingConfirmed) return
    // Ignore the placeholder number (…000000) that ships as the admin default
    const configured = (configData?.whatsapp_number || "").replace(/[^0-9]/g, "")
    const cleanNum = configured && !configured.includes("000000") ? configured : SITE_CONTACT.whatsappRaw
    const msg = isEn
      ? `Jai Shree Krishna Dr. Vishal Modi. I have booked consultation ${bookingConfirmed.bookingNumber} for ${bookingConfirmed.topicEn || bookingConfirmed.topic} on ${bookingConfirmed.date} at ${bookingConfirmed.slot}. Devotee: ${bookingConfirmed.name}.`
      : `જય શ્રી કૃષ્ણ ડૉ. વિશાલ મોદી. મેં પરામર્શ અપોઇન્ટમેન્ટ બુક કરી છે (રેફરન્સ: ${bookingConfirmed.bookingNumber}), વિષય: ${bookingConfirmed.topic}, તારીખ: ${bookingConfirmed.date}, સમય: ${bookingConfirmed.slot}. યજમાન: ${bookingConfirmed.name}.`
    const url = `https://wa.me/${cleanNum}?text=${encodeURIComponent(msg)}`
    window.open(url, "_blank")
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AstroHeader
        config={siteData.config}
        topBar={siteData.topBar}
        navLinks={siteData.navLinks}
        activeCategory="appointment"
        lang={lang}
        onToggleLang={(newLang) => setLang(newLang)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {bookingConfirmed ? (
          /* =========================================================
             FINAL NODE: BOOKING CONFIRMED (Yellow Badge Screen)
             ========================================================= */
          <div className="max-w-2xl mx-auto flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-300">
            <Card className="p-6 sm:p-8 bg-card dark:bg-[#121b2f] border-2 border-[#fdc72d] rounded-3xl shadow-2xl flex flex-col gap-6 text-center">
              {/* Yellow Confirmed Badge matching flowchart node */}
              <div className="inline-flex items-center gap-2 self-center px-4 py-2 rounded-full bg-[#fdc72d] text-[#0e3934] font-black text-sm sm:text-base shadow-md">
                <Check className="size-5 stroke-[3]" />
                <span>{t.success.confirmedBadge}</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-xl sm:text-2xl font-black text-foreground">{t.success.title}</h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
                  {t.success.subtitle}
                </p>
              </div>

              {/* Reference Code Box */}
              <div className="p-3.5 rounded-2xl bg-muted/60 dark:bg-[#17233d] border border-border/60 max-w-sm mx-auto w-full">
                <span className="text-[11px] text-muted-foreground block font-medium">{t.success.refLabel}</span>
                <span className="font-mono text-base sm:text-xl font-black text-[#8a6800] dark:text-[#fdc72d] tracking-wider">
                  {bookingConfirmed.bookingNumber}
                </span>
              </div>

              {/* Confirmed Details Grid */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#faf9f5] dark:bg-[#0d1424] border border-border/60 text-left flex flex-col gap-2.5 text-xs sm:text-sm">
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">{t.form.fullNameLabel}:</span>
                  <span className="font-bold text-foreground">{bookingConfirmed.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">{t.payment.topicLabel}</span>
                  <span className="font-bold text-[#8a6800] dark:text-[#fdc72d]">{bookingConfirmed.topic}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">{t.payment.durationLabel}</span>
                  <span className="font-bold text-foreground">{bookingConfirmed.duration}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">{t.payment.modeLabel}</span>
                  <span className="font-bold text-foreground">{bookingConfirmed.mode}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">{t.payment.dateLabel}</span>
                  <span className="font-bold text-foreground">{bookingConfirmed.date}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">{t.payment.slotLabel}</span>
                  <span className="font-bold text-foreground">{bookingConfirmed.slot}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">{t.payment.totalLabel}</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400 text-base">
                    {money(bookingConfirmed.amount, bookingConfirmed.currency)}
                  </span>
                </div>

                {bookingConfirmed.modeId === "office" && bookingConfirmed.address && (
                  <div className="mt-1 pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
                    <strong className="text-foreground block mb-0.5">Office Address:</strong>
                    {bookingConfirmed.address}
                  </div>
                )}
              </div>

              {/* Action Buttons: Add to Google Calendar & WhatsApp Chat */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href={generateGoogleCalendarUrl({
                    title: `Astrology Consultation with Dr. Vishal Modi (${bookingConfirmed.topic})`,
                    description: `Vedic Consultation Booking #${bookingConfirmed.bookingNumber}.\nTopic: ${bookingConfirmed.topic}\nDuration: ${bookingConfirmed.duration}\nMode: ${bookingConfirmed.mode}`,
                    location:
                      bookingConfirmed.modeId === "office"
                        ? bookingConfirmed.address
                        : "Phone Call",
                    startDate: bookingConfirmed.date,
                    startTime: bookingConfirmed.slot,
                    durationMinutes: bookingConfirmed.durationMinutes,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <CalendarIcon className="size-4" />
                  <span>{t.success.addToCalendar}</span>
                  <ExternalLink className="size-3.5 opacity-70" />
                </a>

                <Button
                  onClick={handleWhatsAppContact}
                  className="flex-1 h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <MessageCircle className="size-4" />
                  <span>{t.success.whatsappChat}</span>
                </Button>
              </div>

              {/* Return to Home / Book Another */}
              <div className="flex items-center justify-center gap-4 text-xs font-bold pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setBookingConfirmed(null)
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  <span>{t.success.bookAnother}</span>
                </button>
                <span className="text-border">•</span>
                <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t.success.returnHome}
                </Link>
              </div>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            <div>
              <h1 className="text-[26px] font-bold leading-tight sm:text-[32px]">{isEn ? "Book a kundli reading" : "કુંડળી વિશ્લેષણ બુક કરો"}</h1>
              <p className="mt-1.5 text-base text-muted-foreground">
                {isEn ? "A phone call with Dr. Vishal Modi, Monday to Saturday." : "ડૉ. વિશાલ મોદી સાથે ફોન કૉલ, સોમવારથી શનિવાર."}
              </p>
            </div>

            <form onSubmit={handleProceedToPayment} className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12">
              <div className="flex min-w-0 flex-col gap-9">
                <fieldset className="min-w-0">
                  <legend className="mb-3.5 text-xl font-bold">{isEn ? "How long?" : "કેટલો સમય?"}</legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {durations.map((dur) => (
                      <button
                        key={dur.minutes}
                        type="button"
                        aria-pressed={selectedDuration === dur.minutes}
                        onClick={() => setSelectedDuration(dur.minutes)}
                        className={`${choice(selectedDuration === dur.minutes)} flex flex-col p-4 text-left`}
                      >
                        <span className="text-[17px] font-bold">{isEn ? `${dur.minutes} minutes` : `${formatDigits(dur.minutes, lang)} મિનિટ`}</span>
                        <span className="mt-1 flex-1 text-sm text-muted-foreground">{isEn ? dur.subtitleEn : dur.subtitle}</span>
                        <span className="mt-2.5 flex items-baseline gap-2 text-lg font-bold">
                          {pricesReady ? money(dur.price, dur.currency) : <Skeleton className="h-6 w-16" />}
                          {pricesReady && dur.originalPrice > dur.price && (
                            <s className="text-sm font-normal text-muted-foreground">{money(dur.originalPrice, dur.currency)}</s>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="min-w-0">
                  <legend className="mb-3.5 text-xl font-bold">{isEn ? "Which day?" : "કયો દિવસ?"}</legend>
                  {loadingDates ? (
                    <div role="status" aria-label={isEn ? "Loading dates…" : "તારીખો લોડ થઈ રહી છે…"} className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-2">
                      {[0, 1, 2, 3].map((slot) => <Skeleton key={slot} className="h-20 rounded-xl" />)}
                    </div>
                  ) : availableDatesList.length === 0 ? (
                    <p className="text-[15px] text-muted-foreground">
                      {isEn ? "No open days could be loaded. Refresh the page or contact us on WhatsApp." : "ઉપલબ્ધ દિવસો લોડ થયા નથી. પૃષ્ઠ ફરી લોડ કરો અથવા WhatsApp પર સંપર્ક કરો."}
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-2">
                        {(showAllDates ? availableDatesList : availableDatesList.slice(0, FIRST_DATES)).map((d) => (
                          <button
                            key={d.date}
                            type="button"
                            aria-pressed={selectedDate === d.date}
                            onClick={() => setSelectedDate(d.date)}
                            className={`${choice(selectedDate === d.date)} flex flex-col items-center px-1 py-2.5`}
                          >
                            <span className="text-[13px]">{shortDatePart(d.date, "weekday", lang)}</span>
                            <span className="text-xl font-bold leading-snug">{formatDigits(d.day_number || d.date.split("-")[2], lang)}</span>
                            <span className="text-[13px]">{shortDatePart(d.date, "month", lang)}</span>
                          </button>
                        ))}
                      </div>
                      {!showAllDates && availableDatesList.length > FIRST_DATES && (
                        <button type="button" onClick={() => setShowAllDates(true)} className={`${TEXT_LINK} mt-2 min-h-11 cursor-pointer`}>
                          {isEn ? "Show later dates" : "પછીની તારીખો બતાવો"}
                        </button>
                      )}
                    </>
                  )}
                </fieldset>

                <fieldset className="min-w-0">
                  <legend className="mb-3.5 text-xl font-bold">{isEn ? "What time?" : "કયો સમય?"}</legend>
                  {loadingSlots || loadingDates ? (
                    <div role="status" aria-label={isEn ? "Loading times…" : "સમય લોડ થઈ રહ્યો છે…"} className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
                      {[0, 1, 2, 3].map((slot) => <Skeleton key={slot} className="h-12 rounded-xl" />)}
                    </div>
                  ) : availableSlotsList.length === 0 ? (
                    <p className="text-[15px] text-muted-foreground">{isEn ? "No open times on this day. Choose another day." : "આ દિવસે કોઈ સમય ઉપલબ્ધ નથી. બીજો દિવસ પસંદ કરો."}</p>
                  ) : (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
                      {availableSlotsList.map((slot) => {
                        const slotVal = slot.time_slot || slot.label
                        return (
                          <button
                            key={slotVal}
                            type="button"
                            disabled={slot.available === false}
                            aria-pressed={selectedSlot === slotVal}
                            onClick={() => setSelectedSlot(slotVal)}
                            className={`${choice(selectedSlot === slotVal)} min-h-12 px-2 text-[15px] font-semibold disabled:cursor-not-allowed disabled:line-through disabled:opacity-50`}
                          >
                            {formatDigits(slot.label || slotVal, lang)}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </fieldset>

                <fieldset className="min-w-0">
                  <legend className="mb-3.5 text-xl font-bold">{isEn ? "Birth details" : "જન્મ વિગતો"}</legend>
                  {filledFrom && (
                    <p role="status" className="mb-4 rounded-xl bg-[#e3f0ed] px-4 py-3 text-[15px] text-[#00443c] dark:bg-[#12453e] dark:text-[#e3f0ed]">
                      {isEn ? `Filled from the saved kundli of ${filledFrom}.` : `${filledFrom}ની સાચવેલી કુંડળીમાંથી ભર્યું છે.`}
                      {!formData.pob.trim() && (isEn ? " Add the birth place too." : " જન્મ સ્થળ પણ લખો.")}
                    </p>
                  )}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField id="step-name" label={isEn ? "Full name" : "પૂરું નામ"}>
                      <Input id="step-name" required autoComplete="name" value={formData.fullName} onChange={setField("fullName")} className={FIELD} />
                    </FormField>
                    <FormField id="step-phone" label={isEn ? "Mobile number for the call" : "કૉલ માટે મોબાઇલ નંબર"}>
                      <Input id="step-phone" type="tel" required autoComplete="tel" value={formData.phone} onChange={setField("phone")} className={FIELD} />
                    </FormField>
                    <FormField id="step-dob" label={isEn ? "Birth date" : "જન્મ તારીખ"}>
                      <Input id="step-dob" type="date" value={formData.dob} onChange={setField("dob")} className={FIELD} />
                    </FormField>
                    <FormField id="step-pob" label={isEn ? "Birth place" : "જન્મ સ્થળ"}>
                      <Input id="step-pob" value={formData.pob} onChange={setField("pob")} className={FIELD} />
                    </FormField>
                    <div className="flex min-w-0 flex-col gap-1">
                      <FormField id="step-tob" label={isEn ? "Birth time" : "જન્મ સમય"}>
                        <Input id="step-tob" type="time" disabled={formData.tobUnknown} value={formData.tob} onChange={setField("tob")} className={FIELD} />
                      </FormField>
                      <div className="flex min-h-11 items-center gap-2.5">
                        <Checkbox
                          id="step-tob-unknown"
                          checked={formData.tobUnknown}
                          onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, tobUnknown: !!checked, tob: checked ? "" : prev.tob }))}
                        />
                        <Label htmlFor="step-tob-unknown" className="cursor-pointer text-[15px] font-normal">
                          {isEn ? "I don’t know the exact time" : "ચોક્કસ સમય ખબર નથી"}
                        </Label>
                      </div>
                    </div>
                    <FormField id="step-gender" label={t.form.genderLabel}>
                      <select id="step-gender" value={formData.gender} onChange={setField("gender")} className={`${FIELD} w-full border`}>
                        {t.form.genderOptions.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </FormField>
                    <div className="sm:col-span-2">
                      <FormField id="step-email" label={isEn ? "Email (optional)" : "ઇમેઇલ (વૈકલ્પિક)"}>
                        <Input id="step-email" type="email" autoComplete="email" value={formData.email} onChange={setField("email")} className={FIELD} />
                      </FormField>
                    </div>
                    <div className="sm:col-span-2">
                      <FormField id="step-notes" label={isEn ? "What do you want to ask? (optional)" : "તમારે શું પૂછવું છે? (વૈકલ્પિક)"}>
                        <Textarea id="step-notes" rows={3} value={formData.notes} onChange={setField("notes")} className={`${FIELD} h-auto py-2.5`} />
                      </FormField>
                    </div>
                  </div>
                </fieldset>
              </div>

              <div className="flex flex-col gap-7 lg:sticky lg:top-24">
                <aside aria-label={isEn ? "Booking summary" : "બુકિંગ સારાંશ"} className={`${PANEL} flex flex-col gap-5 p-6`}>
                  <div className="flex items-center gap-3.5">
                    <Image src={t.doctor.avatar} alt="" width={72} height={72} className="size-18 shrink-0 rounded-full object-cover" />
                    <div>
                      <p className="text-lg font-bold leading-snug">{isEn ? "Dr. Vishal Modi" : "ડૉ. વિશાલ મોદી"}</p>
                      <p className="text-sm text-muted-foreground">{isEn ? "Ph.D., gold medalist" : "Ph.D., ગોલ્ડ મેડાલિસ્ટ"}</p>
                    </div>
                  </div>
                  <dl className="flex flex-col gap-3 border-t border-border pt-5">
                    <SummaryRow label={isEn ? "Call" : "કૉલ"} value={isEn ? `${selectedDuration} minutes, by phone` : `${formatDigits(selectedDuration, lang)} મિનિટ, ફોન પર`} />
                    <SummaryRow label={isEn ? "Day" : "દિવસ"} value={formatDay(selectedDate, lang)} />
                    <SummaryRow label={isEn ? "Time (IST)" : "સમય (IST)"} value={formatDigits(selectedSlot, lang) || "—"} />
                  </dl>
                  <div className="flex items-baseline justify-between border-t border-border pt-5">
                    <span className="text-base">{isEn ? "Total" : "કુલ"}</span>
                    {pricesReady ? <strong className="text-[28px] leading-none">{total}</strong> : <Skeleton className="h-7 w-24" />}
                  </div>

                  {paymentIssue && (
                    <div role="alert" className="flex flex-col gap-2 rounded-xl border border-amber-600/50 bg-amber-500/10 p-4 text-[15px]">
                      <p className="font-bold">
                        {paymentIssue.type === "unpaid"
                          ? isEn
                            ? "Payment not completed. Your appointment is not confirmed yet."
                            : "ચુકવણી પૂર્ણ થઈ નથી. આપની અપોઇન્ટમેન્ટ હજુ કન્ફર્મ નથી."
                          : isEn
                            ? "Payment received, but confirmation is pending. Please do not pay again."
                            : "ચુકવણી મળી છે, પણ કન્ફર્મેશન બાકી છે. કૃપા કરી ફરી ચુકવણી કરશો નહીં."}
                      </p>
                      <p className="text-sm">
                        {isEn ? "Booking number" : "બુકિંગ નંબર"}: {paymentIssue.bookingNumber}
                      </p>
                      {paymentIssue.type === "unverified" && (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => confirmPayment(paymentIssue.proof, paymentIssue.confirmedState)}
                          className={OUTLINE_CTA}
                        >
                          {isEn ? "Check again" : "ફરી તપાસો"}
                        </button>
                      )}
                    </div>
                  )}

                  <button type="submit" disabled={isSubmitting || !pricesReady || !selectedSlot || paymentIssue?.type === "unverified"} className={`${PRIMARY_CTA} w-full`}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="size-5 animate-spin" />
                        {t.form.submitting}
                      </>
                    ) : isEn ? (
                      `Pay ${pricesReady ? total : ""}`
                    ) : (
                      `${pricesReady ? total : ""} ચૂકવો`
                    )}
                  </button>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {isEn ? "Pay by UPI, card or net banking on the next screen, through Razorpay." : "આગળની સ્ક્રીન પર Razorpay દ્વારા UPI, કાર્ડ અથવા નેટ બેન્કિંગથી ચૂકવો."}
                  </p>
                </aside>

                <section>
                  <h2 className="mb-2 text-base font-bold">{isEn ? "Common questions" : "સામાન્ય પ્રશ્નો"}</h2>
                  {t.faqs.map((faq) => (
                    <details key={faq.q} className="group border-t border-border">
                      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2.5 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                        {faq.q}
                        <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" />
                      </summary>
                      <p className="pb-4 text-[15px] leading-relaxed text-muted-foreground">{faq.a}</p>
                    </details>
                  ))}
                </section>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* 5. Global Astro Footer */}
      <AstroFooter config={siteData.config} footer={siteData.footer} />
    </div>
  )
}
