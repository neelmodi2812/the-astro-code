"use client"

import Link from "next/link"

const PILL = "inline-flex min-h-11 items-center rounded-xl border px-4 text-[15px]"

/** `items`: [{ href, label, active }]. The same look as the section links in the account pages. */
export function CategoryLinks({ items, label }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`${PILL} ${
            item.active
              ? "border-transparent bg-[#e3f0ed] font-bold text-[#00544b] dark:bg-[#12453e] dark:text-white"
              : "border-border bg-card font-medium text-foreground hover:bg-muted"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
