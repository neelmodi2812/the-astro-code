/** Shared class strings for the redesigned pages: one yellow primary action per screen. */
const CTA = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-base font-semibold transition-colors cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-[#00685d] dark:focus-visible:ring-[#fdc72d] disabled:cursor-not-allowed disabled:opacity-60"

export const PRIMARY_CTA = `${CTA} bg-[#fdc72d] text-[#1b1c1a] hover:bg-[#eab318]`
export const OUTLINE_CTA = `${CTA} border border-foreground/25 bg-card text-foreground hover:bg-muted`
export const PANEL = "rounded-2xl border border-border bg-card"
export const TEXT_LINK = "text-[15px] font-semibold text-[#00685d] underline underline-offset-4 hover:text-[#004a42] dark:text-[#6ed8c8] dark:hover:text-white"
export const FIELD = "h-12 rounded-lg border-foreground/25 bg-background px-3 text-base md:text-[15px]"
