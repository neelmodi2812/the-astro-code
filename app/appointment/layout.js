import { OG_IMAGE } from "@/lib/config/seo"

export const metadata = {
  title: { absolute: "પરામર્શ અપોઇન્ટમેન્ટ બુક કરો (Book Consultation) | The Astro Code - ડૉ. વિશાલ મોદી" },
  description: "ડૉ. વિશાલ મોદી (Ph.D., ગોલ્ડ મેડાલિસ્ટ) સાથે ૧-ઓન-૧ વિડિયો કૉલ, ફોન અથવા રૂબરૂ કુંડળી વિશ્લેષણ, વાસ્તુશાસ્ત્ર અને ગ્રહદોષ નિવારણ માટે અપોઇન્ટમેન્ટ બુક કરો.",
  keywords: [
    "The Astro Code Appointment",
    "Book Astrology Consultation",
    "ડૉ. વિશાલ મોદી અપોઇન્ટમેન્ટ",
    "Dr. Vishal Modi Appointment",
    "Kundali Appointment Ahmedabad",
    "Vedic Astrological Consultation Booking",
    "Horoscope Reading Appointment",
    "Online Jyotish Consultation",
    "કુંડળી વિશ્લેષણ સ્લોટ બુકિંગ"
  ],
  alternates: {
    canonical: "/appointment"
  },
  openGraph: {
    images: [OG_IMAGE],
    title: "Book Consultation Appointment | The Astro Code - Dr. Vishal Modi",
    description: "Book a personalized 1-on-1 phone or in-person Vedic astrology appointment with Gold Medalist Astrologer Dr. Vishal Modi.",
    url: "/appointment",
    siteName: "The Astro Code",
    locale: "gu_IN",
    type: "website"
  }
}

export default function AppointmentLayout({ children }) {
  return children
}

