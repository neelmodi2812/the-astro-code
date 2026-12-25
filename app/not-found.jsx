"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Input } from "@/components/ui/input"
import { FIELD, OUTLINE_CTA, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"

const LINKS = [
  { href: "/dainik-panchang", gu: "આજનું પંચાંગ", en: "Today's panchang" },
  { href: "/categories", gu: "લેખો", en: "Articles" },
  { href: "/myshop", gu: "શોપ", en: "Shop" },
  { href: "/appointment", gu: "પરામર્શ બુક કરો", en: "Book consultation" },
]

export default function NotFound() {
  const router = useRouter()
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const [query, setQuery] = React.useState("")

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) router.push(`/categories?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <PageShell width="max-w-3xl">
      <PageTitle
        title={isEn ? "This page was not found" : "આ પૃષ્ઠ મળ્યું નથી"}
        intro={isEn ? "The link may be old, or the page may have moved." : "લિંક જૂની હોઈ શકે, અથવા પૃષ્ઠ ખસેડાયું હોઈ શકે."}
      />
      <form onSubmit={handleSearch} role="search" className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={isEn ? "Search articles" : "લેખો શોધો"}
          placeholder={isEn ? "Search articles" : "લેખો શોધો"}
          className={FIELD}
        />
        <button type="submit" className={OUTLINE_CTA}>
          {isEn ? "Search" : "શોધો"}
        </button>
      </form>
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
        {LINKS.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={TEXT_LINK}>
              {link[lang] || link.gu}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" className={`${PRIMARY_CTA} mt-10`}>
        {isEn ? "Go to the home page" : "હોમ પર જાઓ"}
      </Link>
    </PageShell>
  )
}
