import { OG_IMAGE } from "@/lib/config/seo"

export const metadata = {
  title: { absolute: "MyShop વૈદિક આધ્યાત્મિક સ્ટોર | The Astro Code - દિવ્ય રત્ન, રૂદ્રાક્ષ & સિદ્ધ સામગ્રી" },
  description: "૧૦૦% શુદ્ધ, પ્રમાણિત તથા પ્રકાંડ આચાર્યો દ્વારા વૈદિક મંત્રોચ્ચારથી અભિમંત્રિત આધ્યાત્મિક ઉપકરણો. નેપાળી રૂદ્રાક્ષ, સ્ફટિક માળા, સિદ્ધ શ્રી યંત્ર, રત્નો અને કવચ. સરકારી માન્યતા પ્રાપ્ત લેબ ટેસ્ટ સર્ટિફિકેટ સાથે સમગ્ર ભારતમાં ફ્રી શિપિંગ.",
  keywords: [
    "The Astro Code",
    "MyShop",
    "Vedic Shop",
    "રૂદ્રાક્ષ માળા",
    "Rudraksha",
    "Nepali Rudraksha",
    "Gemstones Gujarat",
    "પીળો પોખરાજ",
    "શ્રી યંત્ર",
    "Shree Yantra",
    "Sphatik Mala",
    "સ્ફટિક માળા",
    "Spiritual Store Ahmedabad",
    "Pran Pratishtha"
  ],
  alternates: {
    canonical: "/myshop"
  },
  openGraph: {
    images: [OG_IMAGE],
    title: "MyShop Vedic Spiritual Store - The Astro Code",
    description: "100% Authentic, Lab-Tested & Vedic Consecrated Gemstones, Rudraksha, Yantras & Sacred Artifacts. Verified by Dr. Vishal Modi.",
    url: "/myshop",
    siteName: "The Astro Code",
    locale: "gu_IN",
    type: "website"
  }
}

export default function MyShopLayout({ children }) {
  return children
}
