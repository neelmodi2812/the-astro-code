import { DASHBOARD_DATA } from "@/lib/data/dashboard-data"
import { toLocalDigits } from "./shop"

const both = (value) => ({ gu: value, en: value })

const RELATION_LABELS = {
  self: { gu: "સ્વયં", en: "Self" },
  spouse: { gu: "જીવનસાથી", en: "Spouse" },
  child: { gu: "સંતાન", en: "Child" },
  parent: { gu: "માતા-પિતા", en: "Parent" },
  sibling: { gu: "ભાઈ-બહેન", en: "Sibling" },
  other: { gu: "અન્ય", en: "Other" },
}

const ORDER_STATUS_TEXT = {
  placed: { gu: "ઓર્ડર સ્વીકાર્યો", en: "Order Placed" },
  confirmed: { gu: "પ્રાણ પ્રતિષ્ઠા ચાલુ", en: "Being Consecrated" },
  processing: { gu: "પ્રાણ પ્રતિષ્ઠા ચાલુ", en: "Being Consecrated" },
  shipped: { gu: "રવાના થયેલ", en: "In-Transit" },
  delivered: { gu: "સફળ ડિલિવર થયેલ", en: "Delivered" },
  cancelled: { gu: "રદ થયેલ", en: "Cancelled" },
}

const ORDER_STAGE = { placed: 1, confirmed: 2, processing: 2, shipped: 3, delivered: 4 }

const CONSULTATION_TOPICS = {
  kundli: { gu: "કુંડળી વિશ્લેષણ", en: "Kundli reading" },
  kundali: { gu: "કુંડળી વિશ્લેષણ", en: "Kundali Analysis" },
  career: { gu: "કારકિર્દી & નોકરી માર્ગદર્શન", en: "Career & Job Guidance" },
  marriage: { gu: "લગ્ન & કુંડળી મિલન", en: "Marriage & Matchmaking" },
  health: { gu: "સ્વાસ્થ્ય & ગ્રહદોષ નિવારણ", en: "Health & Planetary Remedies" },
  vastu: { gu: "વાસ્તુ દોષ નિવારણ", en: "Vastu Shastra Consultation" },
  business: { gu: "વેપાર & ધનવૃદ્ધિ માર્ગદર્શન", en: "Business & Financial Growth" },
}

const PLACEHOLDER_IMAGE = "/logo.png"

const formatDate = (iso, lang, withTime = false) => {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleString(lang === "gu" ? "gu-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  })
}

const bilingualDate = (iso, withTime = false) => ({
  gu: formatDate(iso, "gu", withTime),
  en: formatDate(iso, "en", withTime),
})

const rupees = (amount) => ({
  gu: `₹${toLocalDigits(Number(amount).toLocaleString("en-IN"), "gu")}`,
  en: `₹${Number(amount).toLocaleString("en-IN")}`,
})

const initialsOf = (name) =>
  (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?"

const orderUiStatus = (status) => {
  if (status === "delivered") return "delivered"
  if (status === "cancelled") return "cancelled"
  return "in-transit"
}

const courierText = (order) =>
  [order.courier_name, order.tracking_number].filter(Boolean).join(": ") || ""

function buildUserProfile(user) {
  const birthLine = [user.date_of_birth && formatDate(user.date_of_birth, "en"), user.time_of_birth]
    .filter(Boolean)
    .join(" • ")

  return {
    ...DASHBOARD_DATA.userProfile,
    name: both(user.name),
    initials: both(initialsOf(user.name)),
    email: user.email,
    phone: both(user.phone || "—"),
    city: user.city || "",
    birthDetails: {
      city: both(user.place_of_birth || "—"),
      dateTime: both(birthLine || "—"),
      rashi: both(user.rashi || "—"),
      lagna: both("—"),
      nakshatra: both(user.nakshatra || "—"),
    },
  }
}

/** "16:48:00" → "16:48"; free text such as "Unknown" stays as it is. */
const birthTime = (k) => (k.birth_time || "").replace(/^(\d{2}:\d{2}):\d{2}$/, "$1")

function buildKundliList(kundlis) {
  return kundlis.map((k) => ({
    id: String(k.id),
    relation: RELATION_LABELS[k.relation] || RELATION_LABELS.other,
    name: both(k.name),
    dob: {
      gu: toLocalDigits([formatDate(k.birth_date, "gu"), birthTime(k)].filter(Boolean).join(", "), "gu"),
      en: [formatDate(k.birth_date, "en"), birthTime(k)].filter(Boolean).join(", "),
    },
    city: both(k.birth_place || "—"),
    initial: both(initialsOf(k.name)),
    rashiLagna: both([k.rashi, k.lagna].filter(Boolean).join(" / ") || "—"),
    nakshatra: both(k.nakshatra || "—"),
    dasha: both("—"),
    isSelf: k.relation === "self",
    hasPlace: Boolean(k.birth_place),
    // Plain values for the edit form
    form: {
      name: k.name || "",
      relation: k.relation || "self",
      gender: k.gender || "",
      date: (k.birth_date || "").slice(0, 10),
      time: /^\d{2}:\d{2}/.exec(k.birth_time || "")?.[0] || "",
      place: k.birth_place || "",
    },
  }))
}

function buildOrders(orders) {
  const history = orders.map((order) => {
    const total = rupees(order.total_amount)
    return {
      stage: ORDER_STAGE[order.order_status] || 1,
      address: [order.shipping_address, order.city, order.pincode].filter(Boolean).join(", "),
      id: order.order_number,
      date: bilingualDate(order.created_at),
      product: both((order.items || []).map((i) => i.product_name).join(", ")),
      price: total.gu,
      priceEn: total.en,
      status: orderUiStatus(order.order_status),
      statusText: ORDER_STATUS_TEXT[order.order_status] || both(order.order_status),
      courier: courierText(order),
    }
  })

  const active = orders.find((o) => orderUiStatus(o.order_status) === "in-transit")

  if (!active) {
    return {
      history,
      activeOrder: {
        ...DASHBOARD_DATA.activeOrder,
        isPlaceholder: true,
        orderNumber: "—",
        date: both("—"),
        statusBadge: { gu: "કોઈ સક્રિય ઓર્ડર નથી", en: "No active order" },
        productName: { gu: "વૈદિક શોપમાંથી ખરીદી કરો", en: "Browse the Vedic store" },
        imageUrl: PLACEHOLDER_IMAGE,
        price: "—",
        priceEn: "—",
        courier: "—",
        currentStage: both("—"),
        steps: [],
        shippingAddress: both("—"),
      },
    }
  }

  const stage = ORDER_STAGE[active.order_status] || 1
  const stepTitles = [
    { gu: "ઓર્ડર સ્વીકાર્યો", en: "Placed" },
    { gu: "પ્રાણ પ્રતિષ્ઠા", en: "Consecrated" },
    { gu: "રવાના થયેલ", en: "In Transit" },
    { gu: "ડિલિવરી", en: "Delivered" },
  ]
  const total = rupees(active.total_amount)
  const firstItem = active.items?.[0]

  return {
    history,
    activeOrder: {
      ...DASHBOARD_DATA.activeOrder,
      isPlaceholder: false,
      orderNumber: `#${active.order_number}`,
      date: bilingualDate(active.created_at),
      statusBadge: ORDER_STATUS_TEXT[active.order_status],
      productName: both((active.items || []).map((i) => i.product_name).join(", ")),
      imageUrl: firstItem?.product_image || PLACEHOLDER_IMAGE,
      price: total.gu,
      priceEn: total.en,
      courier: courierText(active),
      currentStage: ORDER_STATUS_TEXT[active.order_status],
      steps: stepTitles.map((title, i) => ({
        num: i + 1,
        title,
        status: i + 1 < stage ? "completed" : i + 1 === stage ? "active" : "pending",
        ...(i === 0 ? { date: formatDate(active.created_at, "en") } : {}),
        ...(i === 2 && active.courier_name ? { courier: active.courier_name } : {}),
      })),
      shippingAddress: both(
        [active.shipping_address, active.city, active.pincode].filter(Boolean).join(", ")
      ),
    },
  }
}

/** "2026-12-28" → "Monday 28 December", without a time-zone shift. */
const formatCallDay = (iso, lang) => {
  const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString(lang === "gu" ? "gu-IN" : "en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  })
}

/** Where a booking stands: "upcoming", "unpaid", "past", "completed" or "cancelled". */
function consultationState(c, today) {
  if (c.status === "completed" || c.status === "cancelled") return c.status
  // A booking holds its time as "pending" until the payment goes through.
  if (c.booking_date && c.status === "pending") return "unpaid"
  return c.booking_date && c.booking_date < today ? "past" : "upcoming"
}

const CONSULTATION_STATES = {
  upcoming: { gu: "આગામી", en: "Upcoming" },
  unpaid: { gu: "ચુકવણી પૂરી થઈ નથી", en: "Payment not completed" },
  past: { gu: "પૂર્ણ થયેલ", en: "Completed" },
  completed: { gu: "પૂર્ણ થયેલ", en: "Completed" },
  cancelled: { gu: "રદ થયેલ", en: "Cancelled" },
}

const topicOf = (c) => CONSULTATION_TOPICS[c.problem_category || c.topic] || both(c.problem_category || c.topic || "")

function buildUpcoming(c) {
  // `created_at` is when the request was made, never the call time. Show a day only if the API sends one.
  const isScheduled = Boolean(c.booking_date && formatCallDay(c.booking_date, "en"))
  const withSlot = (lang) => [formatCallDay(c.booking_date, lang), c.time_slot].filter(Boolean).join(", ")
  return {
    id: c.id,
    isScheduled,
    isOffice: c.mode === "office",
    reference: c.booking_number || `#${c.id}`,
    title: topicOf(c),
    questions: Array.isArray(c.questions) ? c.questions : [],
    heading: isScheduled
      ? { gu: withSlot("gu"), en: withSlot("en") }
      : { gu: "અમને તમારી વિનંતી મળી છે", en: "We have your request" },
  }
}

function buildConsultations(consultations) {
  // Bookings are made in India time.
  const today = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const history = consultations.map((c) => {
    const status = consultationState(c, today)
    return {
      id: String(c.id),
      date: bilingualDate(c.booking_date || c.created_at),
      topic: topicOf(c),
      status,
      statusText: CONSULTATION_STATES[status],
      ...(c.prescription_note ? { prescriptionNote: both(c.prescription_note) } : {}),
    }
  })

  // Soonest first; requests without a day come last.
  const upcomingConsultations = consultations
    .filter((c) => consultationState(c, today) === "upcoming")
    .sort((a, b) => (a.booking_date || "9999").localeCompare(b.booking_date || "9999"))
    .map(buildUpcoming)

  return { history, upcomingConsultations }
}

/**
 * Live account data → the shape the dashboard pages read.
 * `upcomingConsultation` is null when nothing is booked.
 */
export function buildDashboardData({ user, orders, kundlis, consultations }) {
  const { history: ordersHistory, activeOrder } = buildOrders(orders)
  const { history: consultationsHistory, upcomingConsultations } = buildConsultations(consultations)

  return {
    ...DASHBOARD_DATA,
    userProfile: buildUserProfile(user),
    savedKundlis: { ...DASHBOARD_DATA.savedKundlis, list: buildKundliList(kundlis) },
    activeOrder,
    ordersHistory,
    upcomingConsultation: upcomingConsultations[0] ?? null,
    upcomingConsultations,
    consultationsHistory,
  }
}
