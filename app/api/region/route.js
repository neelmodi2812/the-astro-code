import { headers } from "next/headers"

/**
 * Visitor's country as detected at Vercel's edge. The appointment page uses it to show
 * INR pricing in India and USD pricing everywhere else. Never cached: it differs per visitor
 * (reading headers() makes the route dynamic; route segment config is incompatible with cacheComponents).
 */

export async function GET() {
  const h = await headers()
  const country = (h.get("x-vercel-ip-country") || "").toUpperCase()
  return Response.json({ country }, { headers: { "Cache-Control": "no-store" } })
}
