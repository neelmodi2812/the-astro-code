import { OG_IMAGE } from "@/lib/config/seo"
import { notFound } from "next/navigation"
import { getArticleCategories } from "@/lib/api/server/sitemap"
import CategoryArticlesClient from "./CategoryArticlesClient"

// The slug decides between the page and a 404, so nothing can be shown before it is known
export const instant = false

export async function generateStaticParams() {
  return (await getArticleCategories()).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const cleanSlug = slug === "jyotirlinga" ? "jyotirling" : slug

  const CATEGORY_NAMES = {
    jyotirling: { gu: "બાર જ્યોતિર્લિંગ", en: "Twelve Jyotirlingas" },
    dharmik: { gu: "ધાર્મિક", en: "Religious" },
    jyotishshastra: { gu: "જ્યોતિષશાસ્ત્ર", en: "Astrology" },
    "bahuchar-maa-nu-rajwadu": { gu: "શ્રી બહુચર માં નું રજવાડું", en: "Shri Bahuchar Maa Rajwadu" },
    preranatmak: { gu: "પ્રેરણાત્મક", en: "Motivational" },
    ankashastra: { gu: "અંકશાસ્ત્ર", en: "Numerology" },
    navdurga: { gu: "નવદુર્ગાના નવ સ્વરૂપો", en: "Nine Forms of Navdurga" },
  }

  const category = (await getArticleCategories()).find((c) => c.slug === cleanSlug)
  if (!category) return { title: "કેટેગરી મળી નથી (Category Not Found)" }
  const name = CATEGORY_NAMES[cleanSlug]?.gu || category.name

  return {
    title: name,
    description: `${name} શ્રેણીના તમામ આધ્યાત્મિક અને વૈદિક લેખોનું સંપૂર્ણ સંગ્રહ. The Astro Code.`,
    alternates: {
      canonical: `/category/${cleanSlug}`,
    },
    openGraph: {
      images: [OG_IMAGE],
      title: `${name} | The Astro Code`,
      description: `${name} શ્રેણીના તમામ આધ્યાત્મિક લેખો.`,
      url: `/category/${cleanSlug}`,
      siteName: "The Astro Code",
      locale: "gu_IN",
      type: "website",
    },
  }
}

export default async function CategoryPage({ params }) {
  const { slug } = await params
  const cleanSlug = slug === "jyotirlinga" ? "jyotirling" : slug

  if (!(await getArticleCategories()).some((c) => c.slug === cleanSlug)) notFound()

  return <CategoryArticlesClient slug={cleanSlug} />
}
