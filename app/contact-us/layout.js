import { OG_IMAGE } from "@/lib/config/seo"

export const metadata = {
  title: { absolute: "સંપર્ક કરો (Contact Us) | The Astro Code - વૈદિક સહાયતા & જ્યોતિષ કેન્દ્ર" },
  description: "જન્મકુંડળી વિશ્લેષણ, ગ્રહદોષ નિવારણ, વાસ્તુશાસ્ત્ર અને પૂજા મુહૂર્ત માટે ડૉ. વિશાલ મોદી અને ધ એસ્ટ્રો કોડ ટીમનો સીધો સંપર્ક કરો. અમદાવાદ સ્થિત મુખ્ય કેન્દ્ર.",
  keywords: [
    "The Astro Code Contact",
    "Contact Us",
    "સંપર્ક કરો",
    "ડૉ. વિશાલ મોદી સંપર્ક",
    "Dr. Vishal Modi Contact",
    "Astrology Consultation Ahmedabad",
    "Kundali Appointment",
    "Vastu Shastra Visit",
    "Pakwan Cross Road Bodakdev Ahmedabad"
  ],
  alternates: {
    canonical: "/contact-us"
  },
  openGraph: {
    images: [OG_IMAGE],
    title: "The Astro Code - Contact Us & Vedic Astrological Support Center",
    description: "Connect directly with Dr. Vishal Modi and our senior astrological council for Janam Kundali analysis, Vastu guidance, and Vedic appointments.",
    url: "/contact-us",
    siteName: "The Astro Code",
    locale: "gu_IN",
    type: "website"
  }
}

export default function ContactUsLayout({ children }) {
  return children
}
