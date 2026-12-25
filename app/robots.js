/**
 * Next.js App Router - Robots Configuration
 *
 * Automatically generates and serves /robots.txt route.
 * Follows Next.js MetadataRoute.Robots official specification for maximum SEO performance.
 * Login, register, cart and checkout stay crawlable so crawlers can see their `noindex` tag.
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
 */
export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://theastrocode.com"

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/articles/"],
      disallow: ["/api/", "/dashboard"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}
