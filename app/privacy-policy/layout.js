import { OG_IMAGE } from "@/lib/config/seo"

export const metadata = {
  title: { absolute: "ગોપનીયતા અને રિફંડ નીતિ (Privacy & Refund Policy) | The Astro Code - સુરક્ષિત વૈદિક પોર્ટલ" },
  description: "ધ એસ્ટ્રો કોડ પોર્ટલ પર આપના વ્યક્તિગત જન્મ વિગતો, કુંડળી ડેટા અને પૂજા સામગ્રી / પરામર્શ ઓર્ડર્સ માટે ૧૦૦% પારદર્શક, સુરક્ષિત અને કાનૂની માર્ગદર્શિકા.",
  keywords: [
    "The Astro Code Privacy Policy",
    "Astrology Refund Policy",
    "ગોપનીયતા નીતિ",
    "રિફંડ નીતિ",
    "Kundali Data Security",
    "Vedic Astrology Privacy",
    "Grievance Redressal Officer",
    "Shaileshbhai Joshi Grievance",
    "Consultation Cancellation Gujarat"
  ],
  alternates: {
    canonical: "/privacy-policy"
  },
  openGraph: {
    images: [OG_IMAGE],
    title: "Privacy & Refund Policy | The Astro Code",
    description: "Complete, transparent, and legally binding guidelines for your personal birth data, horoscope privacy, consecrated store orders, and consultation appointments.",
    url: "/privacy-policy",
    siteName: "The Astro Code",
    locale: "gu_IN",
    type: "website"
  }
}

export default function PrivacyPolicyLayout({ children }) {
  return children
}
