/**
 * The Astro Code - User Dashboard Data Model
 * Comprehensive Bilingual Data (Gujarati 'gu' & English 'en')
 */

export const DASHBOARD_DATA = {
  /** Page headings of the account pages */
  breadcrumb: {
    orders: { gu: "મારા ઓર્ડર્સ (My Orders)", en: "My Orders & Tracking" },
    settings: { gu: "પ્રોફાઇલ & સેટિંગ્સ (Settings)", en: "Profile & Settings" }
  },

  userProfile: {
    name: { gu: "સાધક", en: "Devotee" },
    initials: { gu: "સા", en: "D" },
    email: "",
    phone: { gu: "—", en: "—" },
    membershipBadge: {
      gu: "વૈદિક સભ્ય",
      en: "Vedic Member"
    },
    subtitle: {
      gu: "॥ ૐ શ્રી ગણેશાય નમઃ ॥ • તમારું વ્યક્તિગત આધ્યાત્મિક કેન્દ્ર",
      en: "॥ Om Shree Ganeshay Namah ॥ • Your Personal Vedic Sanctuary"
    },
    birthDetails: {
      city: { gu: "—", en: "—" },
      dateTime: {
        gu: "—",
        en: "—"
      },
      rashi: { gu: "—", en: "—" },
      lagna: { gu: "—", en: "—" },
      nakshatra: { gu: "—", en: "—" }
    }
  },

  savedKundlis: {
    title: { gu: "મારી કુંડળીઓ (Saved Kundli Vault)", en: "Saved Kundli Vault" },
    subtitle: {
      gu: "તમારા પરિવારની સંગ્રહિત જન્મપત્રિકાઓ",
      en: "Stored birth horoscopes for your family members"
    },
    list: []
  },

  activeOrder: {
    isPlaceholder: true,
    title: { gu: "સક્રિય ઓર્ડર ટ્રેકિંગ", en: "Active Order Tracking" },
    orderNumber: "—",
    date: { gu: "—", en: "—" },
    statusBadge: { gu: "કોઈ સક્રિય ઓર્ડર નથી", en: "No active order" },
    productName: {
      gu: "વૈદિક શોપમાંથી ખરીદી કરો",
      en: "Browse the Vedic store"
    },
    imageUrl: "/logo.png",
    price: "—",
    priceEn: "—",
    courier: "—",
    currentStage: {
      gu: "—",
      en: "—"
    },
    steps: [],
    shippingAddress: {
      gu: "—",
      en: "—"
    }
  },

  ordersHistory: [],

  consultationsHistory: []
}
