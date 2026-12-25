import { OG_IMAGE } from "@/lib/config/seo"

export const metadata = {
  title: { absolute: "નવું એકાઉન્ટ બનાવો (Register Account) | The Astro Code - વૈદિક સભ્યપદ નોંધણી" },
  description: "ધ એસ્ટ્રો કોડ પરિવાર સાથે જોડાઈને મફત કુંડળી વિશ્લેષણ, વ્યક્તિગત દૈનિક રાશિફળ, MyShop વેલકમ વાઉચર અને પરામર્શ છૂટ મેળવો.",
  keywords: [
    "The Astro Code Register",
    "Astro Registration",
    "નવું એકાઉન્ટ",
    "નોંધણી",
    "Free Kundali Registration",
    "Vedic Astrology Sign Up",
    "Dr. Vishal Modi Membership",
    "Astrology Account Gujarat"
  ],
  alternates: {
    canonical: "/register"
  },
  robots: { index: false, follow: true },
  openGraph: {
    images: [OG_IMAGE],
    title: "Create Your Vedic Account | The Astro Code Registration",
    description: "Sign up today to receive free Janam Kundali analysis, daily Rashifal, and exclusive Vedic membership perks.",
    url: "/register",
    siteName: "The Astro Code",
    locale: "gu_IN",
    type: "website"
  }
}

export default function RegisterLayout({ children }) {
  return children
}
