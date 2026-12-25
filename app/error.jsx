"use client"

import * as React from "react"
import Link from "next/link"
import { OUTLINE_CTA, PRIMARY_CTA } from "@/lib/config/ui"

/**
 * Root Error Boundary (app/error.jsx)
 *
 * Automatically wraps page route segments in a React Error Boundary.
 * Catches unhandled errors within the layout, keeping header and footer intact.
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/error
 */
export default function ErrorBoundary({ error, reset }) {
  React.useEffect(() => {
    // Log unexpected errors
    console.error("The Astro Code - Route Segment Error:", error)
  }, [error])

  return (
    <main role="alert" className="mx-auto flex min-h-[65vh] max-w-xl flex-col justify-center gap-4 px-4 py-16">
      <h1 className="text-[28px] font-bold leading-tight text-foreground sm:text-4xl">આ પૃષ્ઠ લોડ થયું નથી</h1>
      <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
        ફરી પ્રયાસ કરો, અથવા હોમ પર જાઓ. <span lang="en">This page did not load. Try again, or go to the home page.</span>
      </p>
      {error?.digest && <p className="text-sm text-muted-foreground">Error code: {error.digest}</p>}
      <div className="mt-2 flex flex-wrap gap-3">
        <button type="button" onClick={() => reset()} className={PRIMARY_CTA}>
          ફરી પ્રયાસ કરો (Try again)
        </button>
        <Link href="/" className={OUTLINE_CTA}>
          હોમ (Home)
        </Link>
      </div>
    </main>
  )
}
