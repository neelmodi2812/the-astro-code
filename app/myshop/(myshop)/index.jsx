"use client"

import { useLanguage } from "@/components/language-provider"
import { ShopCatalog } from "@/components/shop-catalog"

export default function ShopClient() {
  const { lang } = useLanguage()
  return <ShopCatalog title={lang === "en" ? "Shop" : "શોપ"} intro={lang === "en" ? "Rudraksha and malas, delivered to your home." : "રુદ્રાક્ષ અને માળા, તમારા ઘર સુધી."} />
}
