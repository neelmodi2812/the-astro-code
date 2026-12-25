import { OG_IMAGE } from "@/lib/config/seo"

export const metadata = {
  title: { absolute: "અમારા વિશે | The Astro Code - ડૉ. વિશાલ મોદી (Ph.D. Jyotish Shastra)" },
  description: "૨૦+ વર્ષોનો ગહન સંશોધન અનુભવ, ૫૦,૦૦૦+ કુંડળી વિશ્લેષણ, ૧૦૦+ રાષ્ટ્રીય સન્માન. સંસ્કૃત મહાવિદ્યાલય ગોલ્ડ મેડાલિસ્ટ વૈદિક જ્યોતિષાચાર્ય ડૉ. વિશાલ મોદી અને ધ એસ્ટ્રો કોડનો દિવ્ય વારસો.",
  keywords: [
    "The Astro Code",
    "About Us",
    "ડૉ. વિશાલ મોદી",
    "Dr. Vishal Modi",
    "Vedic Astrologer Ahmedabad",
    "Jyotish Shastra",
    "Vedic Panchang",
    "Kundali Analysis",
    "Vastu Shastra Gujarat"
  ],
  alternates: {
    canonical: "/about-us"
  },
  openGraph: {
    images: [OG_IMAGE],
    title: "The Astro Code - About Us & Dr. Vishal Modi Profile",
    description: "Harmonizing eternal Vedic science with modern living. 20+ years research, 50,000+ Kundali readings, verified national credentials.",
    url: "/about-us",
    siteName: "The Astro Code",
    locale: "gu_IN",
    type: "website"
  }
}

export default function AboutUsLayout({ children }) {
  return children
}
