import { OG_IMAGE } from "@/lib/config/seo"

export const metadata = {
  title: { absolute: "વિષય સંગ્રહ & કેટેગરીઝ જ્ઞાનકોશ | The Astro Code - સંપૂર્ણ વૈદિક જ્ઞાનકોશ" },
  description: "સનાતન ધર્મ, ૧૨ જ્યોતિર્લિંગ, શ્રી બહુચર માં નું રજવાડું, જ્યોતિષશાસ્ત્ર, અંકશાસ્ત્ર, પવિત્ર વ્રત કથાઓ અને વાસ્તુશાસ્ત્રનો અધિકૃત ગુજરાતી સંગ્રહ. ડૉ. વિશાલ મોદી દ્વારા સંચાલિત.",
  keywords: [
    "The Astro Code Categories",
    "વૈદિક જ્ઞાનકોશ",
    "શ્રી બહુચર માં નું રજવાડું",
    "બાર જ્યોતિર્લિંગ દર્શન",
    "જ્યોતિષશાસ્ત્ર અને કુંડળી",
    "અંકશાસ્ત્ર ભાગ્યાંક",
    "ધાર્મિક વ્રત કથાઓ",
    "નવદુર્ગા ૯ સ્વરૂપો",
    "વાસ્તુશાસ્ત્ર દર્પણ",
    "પ્રેરણાત્મક સુવિચાર"
  ],
  alternates: {
    canonical: "/categories"
  },
  openGraph: {
    images: [OG_IMAGE],
    title: "The Astro Code - Complete Vedic Categories & Knowledge Directory",
    description: "Authoritative collection of Sanatan Dharma, 12 Jyotirlingas, Shri Bahuchar Maa, Vedic Astrology, Numerology, Sacred Vrat Kathas, and Vastu Shastra.",
    url: "/categories",
    siteName: "The Astro Code",
    locale: "gu_IN",
    type: "website"
  }
}

export default function CategoriesLayout({ children }) {
  return children
}
