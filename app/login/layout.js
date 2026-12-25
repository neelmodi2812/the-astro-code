import { OG_IMAGE } from "@/lib/config/seo"

export const metadata = {
  title: "લૉગિન | Login",
  description: "તમારી સાચવેલી જન્મકુંડળી, દૈનિક રાશિફળ, MyShop ઓર્ડર ટ્રેકિંગ અને જ્યોતિષ પરામર્શ ઇતિહાસ માટે ધ એસ્ટ્રો કોડ પોર્ટલમાં સુરક્ષિત લૉગિન કરો.",
  keywords: [
    "The Astro Code Login",
    "Astro Login",
    
    "લૉગિન",
    "Kundali Login",
    "Vedic Astrology Portal",
    "Dr. Vishal Modi Portal",
    "OTP Login Astrology",
    "Ahmedabad Astrology Login"
  ],
  alternates: {
    canonical: "/login"
  },
  robots: { index: false, follow: true },
  openGraph: {
    images: [OG_IMAGE],
    title: "Login | The Astro Code",
    description: "Access your saved Janam Kundali, personalized daily Rashifal, and sacred spiritual store orders on The Astro Code portal.",
    url: "/login",
    siteName: "The Astro Code",
    locale: "gu_IN",
    type: "website"
  }
}

export default function LoginLayout({ children }) {
  return children
}
