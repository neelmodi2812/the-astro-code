"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import {
  MessageSquare,
  User,
  ChevronDown,
  ShoppingBag,
  Menu,
  X,
  Clock,
  LogIn,
  LayoutDashboard,
  Sparkles,
  MapPin,
  Settings,
  LogOut,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import { Badge } from "@/components/ui/badge"
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { useLanguage } from "@/components/language-provider"
import { getWhatsAppUrl } from "@/lib/config/contact"
import { toast } from "sonner"
import { useAuth } from "@/lib/api/hooks/use-auth"
import { Skeleton } from "@/components/ui/skeleton"
import { useNavMenu } from "@/lib/api/hooks/use-nav-menu"

// Valid application routes for the "More" navigation dropdown
const MORE_SUBMENU = [
  { label: { gu: "તમામ વિષય સંગ્રહ", en: "All Categories Directory" }, href: "/categories" },
  { label: { gu: "દૈનિક પંચાંગ અને ચોઘડિયા", en: "Daily Panchang & Choghadiya" }, href: "/dainik-panchang" },
  { label: { gu: "MyShop વૈદિક સ્ટોર", en: "MyShop Spiritual Store" }, href: "/myshop" },
  { label: { gu: "અમારા વિશે અને પરિચય", en: "About Us & History" }, href: "/about-us" },
  { label: { gu: "સંપર્ક કરો અને મુલાકાત સરનામું", en: "Contact Us & Office Location" }, href: "/contact-us" },
]

function NavListShimmer({ lang }) {
  return (
    <div role="status" className="space-y-2 px-2.5 py-2">
      <span className="sr-only">{lang === "gu" ? "લેખો લોડ થઈ રહ્યા છે…" : "Loading articles…"}</span>
      {[72, 88, 64, 82].map((width) => (
        <Skeleton key={width} className="h-3" style={{ width: `${width}%` }} />
      ))}
    </div>
  )
}

export function AstroHeader({
  config = {},
  topBar = {},
  navLinks: staticNavLinks = [],
  activeCategory,
  onSelectCategory,
  lang: propLang,
  onToggleLang,
  cartCount: propCartCount,
}) {
  const pathname = usePathname()
  const { lang: contextLang, setLang } = useLanguage()
  const lang = propLang || contextLang || "gu"
  const { navLinks, submenus, loading } = useNavMenu(lang, staticNavLinks)
  const getSubItems = (item) => (item.id === "more" ? (submenus["more"] && submenus["more"].length > 0 ? submenus["more"] : MORE_SUBMENU) : submenus[item.id] || [])
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [expandedCategory, setExpandedCategory] = React.useState(null)

  const router = useRouter()
  const { isAuthenticated, user, mounted, logout } = useAuth()
  const displayName = user?.name ? user.name.split(" ")[0] : (lang === "gu" ? "ભક્ત" : "Devotee")
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U"

  // Dynamic synchronized cart count from localStorage ("astro_cart_items")
  const [syncedCartCount, setSyncedCartCount] = React.useState(0)

  React.useEffect(() => {
    const readCart = () => {
      try {
        const stored = localStorage.getItem("astro_cart_items")
        if (stored) {
          const items = JSON.parse(stored)
          if (Array.isArray(items)) {
            const total = items.reduce((sum, item) => sum + (Number(item.qty) || 1), 0)
            setSyncedCartCount(total)
            return
          }
        }
      } catch {
        // ignore parse error
      }
      setSyncedCartCount(0)
    }

    readCart()

    const handleStorage = (e) => {
      if (!e || e.key === "astro_cart_items") {
        readCart()
      }
    }

    window.addEventListener("storage", handleStorage)
    window.addEventListener("astro_cart_updated", readCart)
    return () => {
      window.removeEventListener("storage", handleStorage)
      window.removeEventListener("astro_cart_updated", readCart)
    }
  }, [])

  // Use live client count once mounted to eliminate route-dependent count discrepancies
  const cartCount = mounted ? syncedCartCount : (typeof propCartCount === "number" ? propCartCount : 0)


  const handleLogout = async () => {
    try {
      await logout()
      toast.success(lang === "gu" ? "સફળતાપૂર્વક લૉગ આઉટ થયા." : "Logged out successfully.")
      router.push("/login")
    } catch (error) {
      toast.error(error?.message || "Failed to logout")
    }
  }

  // Lock background body scroll when mobile drawer is open
  React.useEffect(() => {
    if (typeof document !== "undefined") {
      if (mobileMenuOpen) {
        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
        return () => {
          document.body.style.overflow = originalOverflow
        }
      } else {
        document.body.style.overflow = ""
      }
    }
  }, [mobileMenuOpen])

  // Automatically close mobile menu on route navigation
  React.useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  const toggleExpand = (catId) => {
    setExpandedCategory((prev) => (prev === catId ? null : catId))
  }

  const handleLangChange = (newLang) => {
    setLang(newLang)
    if (onToggleLang) {
      onToggleLang(newLang)
    }
  }

  const getItemHref = (itemId) => {
    const dynamicItem = navLinks.find((item) => item.id === itemId)
    if (dynamicItem?.href) return dynamicItem.href
    if (itemId === "home") return "/"
    if (itemId === "panchang" || itemId === "dainik-panchang") return "/dainik-panchang"
    if (itemId === "shop" || itemId === "myshop" || itemId === "vedic-shop") return "/myshop"
    if (itemId === "cart") return "/myshop/cart"
    if (itemId === "about" || itemId === "about-us") return "/about-us"
    if (itemId === "contact" || itemId === "contact-us") return "/contact-us"
    if (itemId === "jyotirling" || itemId === "jyotirlinga") return "/category/jyotirling"
    return `/category/${itemId}`
  }

  const computedActiveNavId = React.useMemo(() => {
    if (pathname === "/") {
      return "home"
    }
    if (pathname === "/myshop" || pathname?.startsWith("/myshop")) {
      return "myshop"
    }
    if (pathname === "/dainik-panchang" || pathname?.startsWith("/dainik-panchang")) {
      return "dainik-panchang"
    }
    if (pathname === "/about-us" || pathname?.startsWith("/about-us")) {
      return "more"
    }
    if (pathname === "/contact-us" || pathname?.startsWith("/contact-us")) {
      return "more"
    }
    if (pathname === "/categories") {
      return "more"
    }
    if (pathname?.startsWith("/category/")) {
      const catSlug = pathname.replace("/category/", "").split("/")[0]
      const normalizedSlug = catSlug === "jyotirlinga" ? "jyotirling" : catSlug
      const isTopNav = navLinks.some((item) => item.id === normalizedSlug)
      return isTopNav ? normalizedSlug : "more"
    }

    // Article detail pages: determine active navigation category from API or submenus
    if (pathname?.startsWith("/article/")) {
      const cleanPath = decodeURIComponent(pathname)
      const owner = navLinks.find((item) =>
        (submenus[item.id] || []).some((sub) => {
          try {
            return decodeURIComponent(sub.href) === cleanPath
          } catch {
            return sub.href === pathname
          }
        })
      )
      if (owner) return owner.id
      if (activeCategory && activeCategory !== "home") {
        const normalizedActive = activeCategory === "jyotirlinga" ? "jyotirling" : activeCategory
        const isTopNav = navLinks.some((item) => item.id === normalizedActive)
        return isTopNav ? normalizedActive : "more"
      }
      return ""
    }

    return ""
  }, [pathname, activeCategory, navLinks, submenus])

  const checkIsActive = React.useCallback(
    (item) => {
      const subItems = getSubItems(item)
      const hasSub = Boolean(item.hasSubmenu && subItems.length > 0)

      // Main item with submenu: ONLY active if a sub item or this category's page is currently active
      if (hasSub) {
        // 1. If currently on an article page, check if this article belongs to this category
        if (pathname?.startsWith("/article/")) {
          const cleanPath = decodeURIComponent(pathname)
          const isSubArticle = (submenus[item.id] || []).some((sub) => {
            try {
              return decodeURIComponent(sub.href) === cleanPath
            } catch {
              return sub.href === pathname
            }
          })
          if (isSubArticle) return true

          // Or if activeCategory prop passed from article matches this category
          const normalizedActive = activeCategory === "jyotirlinga" ? "jyotirling" : activeCategory
          const normalizedItemId = item.id === "jyotirlinga" ? "jyotirling" : item.id
          if (normalizedActive && normalizedActive === normalizedItemId) return true
        }

        // 2. If currently on this category's listing page (e.g. /category/jyotishshastra)
        if (pathname?.startsWith("/category/")) {
          const currentSlug = pathname.replace("/category/", "").split("/")[0]
          const normalizedSlug = currentSlug === "jyotirlinga" ? "jyotirling" : currentSlug
          const normalizedItemId = item.id === "jyotirlinga" ? "jyotirling" : item.id
          if (normalizedSlug === normalizedItemId) return true
        }

        // On home or any other route, an item with submenu is NEVER active on its own!
        return false
      }

      // Single route item (e.g. "home", "dainik-panchang", "myshop"):
      return computedActiveNavId === item.id
    },
    [submenus, pathname, activeCategory, computedActiveNavId, getSubItems]
  )

  // Desktop shows five links; every article category sits in one "Articles" menu.
  const articleCategories = React.useMemo(() => {
    const top = navLinks.filter((item) => item.hasSubmenu && item.id !== "more").map((item) => ({ label: item.label, href: item.href || `/category/${item.id}` }))
    const rest = (submenus.more || []).filter((item) => item.isCategory).map((item) => ({ label: item.label?.[lang] || item.label?.gu, href: item.href }))
    return [...top, ...rest]
  }, [navLinks, submenus, lang])
  const inArticles = /^\/(article|category|categories)(\/|$)/.test(pathname || "")
  const desktopLink = (active) =>
    `inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[15px] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-[#00685d] dark:focus-visible:ring-[#fdc72d] ${
      active ? "font-bold text-[#00685d] dark:text-[#6ed8c8]" : "font-medium text-foreground hover:text-[#00685d] dark:hover:text-[#6ed8c8]"
    }`
  const pageLink = (href, label) => {
    const active = href === "/" ? pathname === "/" : Boolean(pathname?.startsWith(href))
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={desktopLink(active)}>
        {label}
      </Link>
    )
  }

  return (
    <header className="sticky top-0 z-50 w-full">
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <div className="w-full border-b border-border bg-card">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:gap-5 lg:px-8">
            <Link href="/" className="flex shrink-0 items-center" aria-label={config?.appName || "The Astro Code"}>
              <Image
                src={config?.logoUrl || "/logo.png"}
                alt={config?.appName || "The Astro Code"}
                width={160}
                height={56}
                unoptimized
                className="h-12 w-auto object-contain lg:h-14"
                loading="eager"
              />
            </Link>

            <nav aria-label={lang === "gu" ? "મુખ્ય મેનુ" : "Main"} className="hidden flex-1 items-center lg:flex">
              {pageLink("/", lang === "gu" ? "હોમ" : "Home")}
              {pageLink("/dainik-panchang", lang === "gu" ? "પંચાંગ" : "Panchang")}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" className={`${desktopLink(inArticles)} group cursor-pointer`}>
                    <span>{lang === "gu" ? "લેખો" : "Articles"}</span>
                    <ChevronDown className="size-4 transition-transform group-aria-expanded:rotate-180" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-72 rounded-xl border border-border bg-card p-1.5 shadow-lg">
                  <DropdownMenuGroup>
                    {[...articleCategories, { label: lang === "gu" ? "બધા લેખો" : "All articles", href: "/categories" }].map((item) => (
                      <DropdownMenuItem key={item.href} asChild className="cursor-pointer rounded-lg px-3 py-2.5 text-[15px] text-foreground hover:bg-muted">
                        <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined}>
                          {item.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              {pageLink("/myshop", lang === "gu" ? "શોપ" : "Shop")}
              {pageLink("/about-us", lang === "gu" ? "અમારા વિશે" : "About")}
              {pageLink("/contact-us", lang === "gu" ? "સંપર્ક" : "Contact")}
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 xl:gap-2">
              <button
                type="button"
                lang={lang === "gu" ? "en" : "gu"}
                onClick={() => handleLangChange(lang === "gu" ? "en" : "gu")}
                aria-label={lang === "gu" ? "Switch to English" : "ગુજરાતીમાં બદલો"}
                className="min-h-11 cursor-pointer rounded-lg px-2.5 text-[15px] font-semibold text-foreground outline-none hover:text-[#00685d] focus-visible:ring-3 focus-visible:ring-[#00685d] dark:hover:text-[#6ed8c8] dark:focus-visible:ring-[#fdc72d]"
              >
                {lang === "gu" ? "English" : "ગુજરાતી"}
              </button>

              <div className="hidden lg:block">
                <ThemeToggle />
              </div>

              <Link
                href="/myshop/cart"
                className="relative flex size-11 shrink-0 items-center justify-center rounded-lg text-foreground hover:text-[#00685d] dark:hover:text-[#6ed8c8]"
                aria-label={
                  lang === "gu" ? `શોપિંગ કાર્ટ, ${cartCount} વસ્તુ` : `Shopping cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`
                }
              >
                <ShoppingBag className="size-5" />
                {cartCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#fdc72d] px-1 text-[11px] font-bold leading-none text-[#1b1c1a]">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* User Profile Action: Direct link to /login when guest; Dropdown with greeting when authenticated */}
              <div className="flex items-center shrink-0">
                {!mounted || !isAuthenticated ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link
                        href="/login"
                        aria-label={lang === "gu" ? "લૉગિન કરો" : "Sign In"}
                        className="h-10 w-10 rounded-full bg-muted/60 dark:bg-[#0f3c36] text-foreground border border-border flex items-center justify-center shadow-2xs cursor-pointer hover:text-[#00685d] dark:hover:text-[#fdc72d] hover:border-[#fdc72d] transition-all outline-none shrink-0"
                      >
                        <User className="h-5 w-5 text-foreground" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <p>{lang === "gu" ? "લૉગિન કરો" : "Sign In"}</p>
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={lang === "gu" ? "મારું એકાઉન્ટ" : "My Account"}
                        className="h-10 px-2.5 sm:px-3 rounded-full bg-muted/60 dark:bg-[#0f3c36] text-foreground border border-border flex items-center gap-2 shadow-2xs cursor-pointer hover:border-[#fdc72d] hover:bg-muted dark:hover:bg-[#282924] transition-all outline-none shrink-0 group"
                      >
                        <div className="h-7 w-7 rounded-full bg-[#fdc72d] text-[#0e3934] font-bold text-xs flex items-center justify-center shrink-0 aspect-square leading-none shadow-xs">
                          {userInitial}
                        </div>
                        <span className="hidden max-w-[120px] truncate text-sm font-semibold leading-tight text-foreground sm:block lg:hidden xl:block">
                          {displayName}
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-transform duration-200" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60 p-1.5 rounded-xl bg-card dark:bg-[#0d3732] shadow-xl border border-border">
                      <DropdownMenuGroup>
                        <div className="px-3 py-2.5 bg-muted/40 dark:bg-[#0f3c36] rounded-lg mb-1 border border-border/40">
                          <p className="text-xs font-extrabold text-foreground truncate">
                            Hi! {user?.name || (lang === "gu" ? "ભક્ત" : "Devotee")}
                          </p>
                          {user?.email && (
                            <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                              {user.email}
                            </p>
                          )}
                        </div>

                        <DropdownMenuItem asChild className="cursor-pointer text-xs py-2 px-2.5 flex items-center gap-2.5 font-bold text-[#8a6800] dark:text-[#fdc72d] bg-[#fdc72d]/10 rounded-lg mb-1">
                          <Link href="/dashboard" className="flex items-center gap-2.5 w-full">
                            <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                            <span>{lang === "gu" ? "ડેશબોર્ડ" : "Dashboard"}</span>
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild className="cursor-pointer text-xs py-2 px-2.5 flex items-center gap-2.5 text-foreground hover:bg-muted rounded-lg mb-1">
                          <Link href="/dashboard/orders" className="flex items-center gap-2.5 w-full">
                            <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span>{lang === "gu" ? "મારા ઓર્ડર્સ" : "My Orders"}</span>
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild className="cursor-pointer text-xs py-2 px-2.5 flex items-center gap-2.5 text-foreground hover:bg-muted rounded-lg mb-1">
                          <Link href="/dashboard/kundli" className="flex items-center gap-2.5 w-full">
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span>{lang === "gu" ? "કુંડળી સંગ્રહ" : "Kundli Vault"}</span>
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild className="cursor-pointer text-xs py-2 px-2.5 flex items-center gap-2.5 text-foreground hover:bg-muted rounded-lg mb-1">
                          <Link href="/dashboard/addresses" className="flex items-center gap-2.5 w-full">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span>{lang === "gu" ? "સાચવેલા સરનામાં" : "Saved Addresses"}</span>
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild className="cursor-pointer text-xs py-2 px-2.5 flex items-center gap-2.5 text-foreground hover:bg-muted rounded-lg">
                          <Link href="/dashboard/settings" className="flex items-center gap-2.5 w-full">
                            <Settings className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span>{lang === "gu" ? "સેટિંગ્સ & પ્રોફાઇલ" : "Settings & Profile"}</span>
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>

                      <DropdownMenuSeparator className="my-1 bg-border/60" />

                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          onClick={handleLogout}
                          className="cursor-pointer text-xs py-2 px-2.5 text-red-600 dark:text-red-400 hover:bg-red-500/10 rounded-lg flex items-center gap-2.5 font-bold"
                        >
                          <LogOut className="h-3.5 w-3.5 shrink-0" />
                          <span>{lang === "gu" ? "લૉગ આઉટ કરો" : "Sign Out"}</span>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              {!pathname?.startsWith("/appointment") && (
                <Link
                  href="/appointment"
                  className="hidden min-h-11 items-center whitespace-nowrap rounded-xl border border-foreground/25 bg-card px-4 text-[15px] font-semibold text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-[#00685d] lg:inline-flex dark:focus-visible:ring-[#fdc72d]"
                >
                  {lang === "gu" ? "પરામર્શ બુક કરો" : "Book consultation"}
                </Link>
              )}

              {/* Menu button below lg */}
              <SheetTrigger
                className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted lg:hidden"
                aria-label={lang === "gu" ? "મેનુ" : "Menu"}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </SheetTrigger>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer via shadcn SheetContent */}
        <SheetContent
          side="left"
          showCloseButton={true}
          className="w-[84vw] max-w-xs sm:w-80 h-[100dvh] max-h-[100dvh] p-0 flex flex-col justify-between border-r border-border/80 bg-card dark:bg-[#0d3732] text-foreground shadow-2xl"
        >
          {/* 1. Drawer Header */}
          <SheetHeader className="p-4 border-b border-border/70 bg-muted/30 dark:bg-[#0c3530]">
            <div className="flex items-center justify-between pr-8">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center" aria-label={config?.appName || "The Astro Code"}>
                <Image
                  src={config?.logoUrl || "/logo.png"}
                  alt={config?.appName || "The Astro Code"}
                  width={140}
                  height={48}
                  unoptimized
                  className="h-10 w-auto object-contain"
                />
              </Link>
              <SheetTitle className="sr-only">
                {config?.appName || "The Astro Code"}
              </SheetTitle>
              <SheetDescription className="sr-only">
                {config?.tagline || "Unlock Happiness"}
              </SheetDescription>
            </div>

            {/* Shubh Muhurta info badge in drawer header */}
            <Separator className="my-2.5 bg-border/50" />
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium text-xs">
                {topBar.shubhMuhurtaTitle}:
              </span>
              <span className="font-bold text-[#8a6800] dark:text-[#fdc72d] text-xs flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {topBar.shubhMuhurta}
              </span>
            </div>
          </SheetHeader>

          {/* 2. Drawer Body (Language + Theme + Quick Actions + Navigation links) */}
          <div className="flex-1 overflow-y-auto p-4 pb-20 space-y-3.5 overscroll-contain scrollbar-thin">
            {/* Language Switcher & Theme Toggle in Drawer */}
            <div className="flex items-center justify-between bg-muted/40 dark:bg-[#0f3c36] p-1.5 rounded-xl border border-border/60">
              <div className="bg-white dark:bg-[#0d3833] p-1 rounded-xl border border-border/50 shadow-xs inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleLangChange("gu")}
                  aria-label="ગુજરાતી ભાષા"
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${lang === "gu"
                    ? "bg-[#fdc72d] text-[#0e3934] shadow-xs"
                    : "text-[#0e3934]/75 dark:text-white/75 hover:text-foreground hover:bg-muted/40"
                    }`}
                >
                  ગુજ
                </button>
                <button
                  type="button"
                  onClick={() => handleLangChange("en")}
                  aria-label="English Language"
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${lang === "en"
                    ? "bg-[#fdc72d] text-[#0e3934] shadow-xs"
                    : "text-[#0e3934]/75 dark:text-white/75 hover:text-foreground hover:bg-muted/40"
                    }`}
                >
                  EN
                </button>
              </div>

              {/* Theme Toggle in drawer */}
              <div className="flex items-center gap-2 pr-1">
                <span className="text-xs text-muted-foreground font-semibold">
                  {lang === "gu" ? "થીમ:" : "Theme:"}
                </span>
                <ThemeToggle />
              </div>
            </div>

            {/* Mobile Quick Action Buttons: Dashboard & Store / Sign In */}
            {mounted && isAuthenticated ? (
              <div className="flex flex-col gap-2 p-3 rounded-xl bg-muted/40 dark:bg-[#0f3c36] border border-border/50">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-[#fdc72d] text-[#0e3934] font-bold text-xs flex items-center justify-center shrink-0 aspect-square leading-none">
                    {userInitial}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-foreground truncate">Hi! {displayName}</span>
                    {user?.email && <span className="text-[10px] text-muted-foreground truncate">{user.email}</span>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/40">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center p-2 rounded-lg bg-card dark:bg-[#0d3833] text-xs font-bold text-[#8a6800] dark:text-[#fdc72d] hover:bg-muted transition-colors gap-2"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{lang === "gu" ? "ડેશબોર્ડ" : "Dashboard"}</span>
                  </Link>

                  <Link
                    href="/dashboard/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center p-2 rounded-lg bg-card dark:bg-[#0d3833] text-xs font-bold text-foreground hover:bg-muted transition-colors gap-2"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{lang === "gu" ? "મારા ઓર્ડર્સ" : "My Orders"}</span>
                  </Link>

                  <Link
                    href="/dashboard/kundli"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center p-2 rounded-lg bg-card dark:bg-[#0d3833] text-xs font-bold text-foreground hover:bg-muted transition-colors gap-2"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{lang === "gu" ? "કુંડળી વોલ્ટ" : "Kundli Vault"}</span>
                  </Link>

                  <Link
                    href="/dashboard/addresses"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center p-2 rounded-lg bg-card dark:bg-[#0d3833] text-xs font-bold text-foreground hover:bg-muted transition-colors gap-2"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{lang === "gu" ? "સરનામાં" : "Addresses"}</span>
                  </Link>

                  <Link
                    href="/dashboard/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center p-2 rounded-lg bg-card dark:bg-[#0d3833] text-xs font-bold text-foreground hover:bg-muted transition-colors gap-2"
                  >
                    <Settings className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{lang === "gu" ? "સેટિંગ્સ" : "Settings"}</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      handleLogout()
                    }}
                    className="flex items-center p-2 rounded-lg bg-card dark:bg-[#0d3833] text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors gap-2 text-left cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{lang === "gu" ? "લૉગ આઉટ" : "Sign Out"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center p-2.5 rounded-xl bg-[#00685d] text-white text-xs font-bold hover:bg-[#005048] transition-colors gap-2 cursor-pointer shadow-xs"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{lang === "gu" ? "લૉગિન કરો" : "Sign In"}</span>
                </Link>
                <Link
                  href="/myshop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center p-2.5 rounded-xl bg-muted/40 dark:bg-[#0f3c36] border border-border/50 text-xs font-bold text-foreground hover:bg-muted transition-colors gap-2 cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4 text-[#00685d] dark:text-[#fdc72d]" />
                  <span>{lang === "gu" ? "સ્ટોર" : "Store"}</span>
                </Link>
              </div>
            )}

            <Separator className="my-1 bg-border/50" />

            {/* Navigation Items List with Expandable Submenus */}
            <div className="space-y-1.5">
              <div className="text-xs uppercase font-black tracking-wider text-muted-foreground px-2 pb-0.5">
                {lang === "gu" ? "મુખ્ય વિભાગો" : "Categories"}
              </div>
              {navLinks.map((item) => {
                const isActive = checkIsActive(item)
                const subItems = getSubItems(item)
                const loadingSubmenu = loading && item.hasSubmenu && item.id !== "more"
                const hasSub = loadingSubmenu || (item.hasSubmenu && subItems.length > 0)
                const isExpanded = expandedCategory === item.id

                if (hasSub) {
                  return (
                    <div key={item.id} className="rounded-xl overflow-hidden border border-border/50 bg-muted/20 dark:bg-[#0d3833]/60 transition-all">
                      <button
                        type="button"
                        onClick={() => toggleExpand(item.id)}
                        className={`w-full text-left py-2.5 px-3 text-xs sm:text-sm font-bold transition-all flex items-center justify-between gap-2 cursor-pointer ${isActive
                          ? "text-[#8a6800] dark:text-[#fdc72d]"
                          : "text-foreground hover:text-[#8a6800] dark:hover:text-[#fdc72d]"
                          }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? "rotate-180 text-[#8a6800] dark:text-[#fdc72d]" : "text-muted-foreground"
                            }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="px-2 pb-2 pt-1 border-t border-border/40 bg-background/60 dark:bg-[#0c3530] space-y-1">
                          {item.id !== "more" && (
                            <Link
                              href={getItemHref(item.id)}
                              onClick={() => {
                                setMobileMenuOpen(false)
                              }}
                              className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center justify-between cursor-pointer ${
                                pathname?.startsWith(`/category/${item.id}`) || pathname?.startsWith(`/category/${item.id === "jyotirling" ? "jyotirlinga" : item.id}`)
                                  ? "bg-[#00685d]/10 text-[#00685d] dark:bg-[#fdc72d]/15 dark:text-[#fdc72d]"
                                  : "text-[#8a6800] dark:text-[#fdc72d] hover:bg-muted/60"
                              }`}
                            >
                              <span>{item.label} ({lang === "gu" ? "મુખ્ય પૃષ્ઠ" : "Main Overview"})</span>
                            </Link>
                          )}
                          {loadingSubmenu && <NavListShimmer lang={lang} />}
                          {subItems.map((sub, idx) => {
                            const isSubActive = Boolean(
                              pathname === sub.href ||
                              decodeURIComponent(pathname) === decodeURIComponent(sub.href) ||
                              (pathname?.startsWith("/article/") &&
                                (pathname === sub.href || decodeURIComponent(pathname) === decodeURIComponent(sub.href)))
                            )
                            const labelText = typeof sub.label === "string" ? sub.label : (sub.label?.[lang] || sub.label?.gu || sub.label?.en || "")
                            const isFirstStaticLink = item.id === "more" && sub.href === "/categories" && idx > 0

                            return (
                              <React.Fragment key={idx}>
                                {isFirstStaticLink && <Separator className="my-1 bg-border/40" />}
                                <Link
                                  href={sub.href}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs flex items-center justify-between cursor-pointer ${
                                    isSubActive
                                      ? "bg-[#00685d]/10 text-[#00685d] dark:bg-[#fdc72d]/15 dark:text-[#fdc72d] font-bold"
                                      : "font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                  }`}
                                >
                                  <span className="truncate pr-2">{labelText}</span>
                                  {isSubActive && <span className="h-1.5 w-1.5 rounded-full bg-[#00685d] dark:bg-[#fdc72d] shrink-0" />}
                                </Link>
                              </React.Fragment>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                }

                // Single route item (no submenu, no arrow) with Next.js Link tag
                return (
                  <Link
                    key={item.id}
                    href={getItemHref(item.id)}
                    onClick={() => {
                      if (onSelectCategory) onSelectCategory(item.id)
                      setMobileMenuOpen(false)
                    }}
                    className={`w-full text-left py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-between cursor-pointer min-h-[42px] ${isActive
                      ? "bg-[#fdc72d] text-[#0e3934] shadow-xs"
                      : "hover:bg-muted dark:hover:bg-[#103d37] text-foreground border border-border/30"
                      }`}
                  >
                    <span className="flex items-center gap-2">
                      {item.label}
                      {item.id === "cart" && cartCount > 0 && (
                        <Badge className="bg-[#bb171f] text-white text-xs h-4 px-1.5">
                          {cartCount}
                        </Badge>
                      )}
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* 3. Drawer Footer: Consultation & WhatsApp Action */}
          <SheetFooter className="p-4 pb-8 sm:pb-6 pb-safe-generous border-t border-border/70 bg-muted/20 dark:bg-[#0c3530] space-y-2.5 shrink-0">
            <Link
              href="/appointment"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full bg-[#fdc72d] hover:bg-[#eab318] text-[#0e3934] font-extrabold h-10 rounded-lg text-xs shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
              <span>{topBar?.bookConsultation || (lang === "gu" ? "પરામર્શ બુક કરો" : "Book Consultation")}</span>
            </Link>

            <Separator className="my-1.5 bg-border/60" />

            <div className="flex items-center justify-between text-xs text-muted-foreground pt-0.5 w-full">
              <span>{lang === "gu" ? "ડૉ. વિશાલ મોદી" : "Dr. Vishal Modi"}</span>
              <span className="text-[#8a6800] dark:text-[#fdc72d] font-bold">
                {lang === "gu" ? "વૈદિક જ્યોતિષાચાર્ય" : "Vedic Astrologer"}
              </span>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </header>
  )
}
