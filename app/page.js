import * as React from "react"
import { cacheLife, cacheTag } from "next/cache"
import HomeClient from "./(home)"
import { contentService } from "@/lib/api/services/content"
import { fetchWithRetry } from "@/lib/api/server/retry"

export const metadata = {
  alternates: {
    canonical: "/",
  },
}

async function getCachedHomeFeed() {
  "use cache"
  cacheLife("minutes")
  cacheTag("home", "home-feed")
  try {
    const res = await fetchWithRetry((signal) => contentService.home.feed("gu", { token: null, signal }))
    return { feed: res?.data ?? null, fetchedAt: Date.now() }
  } catch (err) {
    if (
      typeof err?.message === "string" &&
      (err.message.includes("prerender") || err.message.includes("fetch() rejects"))
    ) {
      return { feed: null, fetchedAt: 0 }
    }
    console.warn("Home feed prefetch unavailable:", err?.message || err)
    return { feed: null, fetchedAt: 0 }
  }
}

/**
 * The Astro Code - Home Landing Page (Server Component)
 */
export default async function HomePage() {
  const { feed, fetchedAt } = await getCachedHomeFeed()

  return (
    <HomeClient initialFeed={feed} initialFetchedAt={fetchedAt} />
  )
}
