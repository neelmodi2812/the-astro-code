import { OG_IMAGE } from "@/lib/config/seo"

export const metadata = {
  title: { absolute: "પાસવર્ડ રીસેટ કરો (Password Recovery) | The Astro Code - સુરક્ષિત વૈદિક પોર્ટલ" },
  description: "તમારા રજિસ્ટર્ડ મોબાઇલ નંબર અથવા ઈમેલ એડ્રેસ દ્વારા તમારો પાસવર્ડ સરળતાથી રીસેટ કરો અને આધ્યાત્મિક એકાઉન્ટ પુનઃપ્રાપ્ત કરો.",
  keywords: [
    "Forgot Password The Astro Code",
    "Password Recovery",
    "પાસવર્ડ રીસેટ",
    "એકાઉન્ટ પુનઃપ્રાપ્તિ",
    "Astrology Account Reset Gujarat"
  ],
  alternates: {
    canonical: "/forgot-password"
  },
  openGraph: {
    images: [OG_IMAGE],
    title: "Password Recovery | The Astro Code",
    description: "Secure Vedic account password reset via SMS OTP or email verification link.",
    url: "/forgot-password",
    siteName: "The Astro Code",
    locale: "gu_IN",
    type: "website"
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  }
}

export default function ForgotPasswordLayout({ children }) {
  return children
}
