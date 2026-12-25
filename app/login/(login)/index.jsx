"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

import { FormField, PasswordInput } from "@/components/form-field"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Input } from "@/components/ui/input"
import { authService } from "@/lib/api"
import { FIELD, PANEL, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { safeRedirect } from "@/lib/safe-redirect"
import { getLoginSchema } from "@/lib/validations/auth"

export default function LoginClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const redirectParam = searchParams.get("redirect") || searchParams.get("next")

  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errors, setErrors] = React.useState({})
  const [authError, setAuthError] = React.useState("")
  const [form, setForm] = React.useState({ email: "", password: "" })

  const setField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    setErrors((prev) => ({ ...prev, [field]: "" }))
    setAuthError("")
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setAuthError("")

    const result = getLoginSchema(lang).safeParse(form)
    if (!result.success) {
      const fieldErrors = {}
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] ??= issue.message
      })
      setErrors(fieldErrors)
      return
    }

    setIsSubmitting(true)
    try {
      await authService.login({ email: form.email.trim(), password: form.password })
      toast.success(isEn ? "You are signed in." : "લૉગિન સફળ થયું.")
      router.push(safeRedirect(redirectParam, "/myshop"))
    } catch (error) {
      if (error?.errors) {
        setErrors(Object.fromEntries(Object.entries(error.errors).map(([k, m]) => [k, Array.isArray(m) ? m[0] : m])))
      }
      setAuthError(error?.message || (isEn ? "Invalid email or password." : "અમાન્ય ઈમેલ અથવા પાસવર્ડ."))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <PageShell activeCategory="login" width="max-w-lg">
      <PageTitle
        title={isEn ? "Sign in" : "લૉગિન"}
        intro={isEn ? "See your kundlis, calls and orders." : "તમારી કુંડળી, કૉલ અને ઓર્ડર જુઓ."}
      />
      <form onSubmit={handleSubmit} noValidate className={`${PANEL} mt-6 flex flex-col gap-5 p-5 sm:p-7`}>
        {authError && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-[15px] text-destructive">
            {authError}
          </p>
        )}
        <FormField id="user-email" label={isEn ? "Email" : "ઈમેલ"} error={errors.email}>
          <Input type="email" autoComplete="email" value={form.email} onChange={setField("email")} className={FIELD} />
        </FormField>
        <FormField id="user-password" label={isEn ? "Password" : "પાસવર્ડ"} error={errors.password}>
          <PasswordInput isEn={isEn} autoComplete="current-password" value={form.password} onChange={setField("password")} />
        </FormField>
        <Link href="/forgot-password" className={`${TEXT_LINK} self-start`}>
          {isEn ? "Forgot password?" : "પાસવર્ડ ભૂલી ગયા?"}
        </Link>
        <button type="submit" disabled={isSubmitting} className={PRIMARY_CTA}>
          {isSubmitting ? (isEn ? "Signing in…" : "લૉગિન થઈ રહ્યું છે…") : isEn ? "Sign in" : "લૉગિન કરો"}
        </button>
      </form>
      <p className="mt-6 text-base text-muted-foreground">
        {isEn ? "New here?" : "નવા છો?"}{" "}
        <Link href={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : "/register"} className={TEXT_LINK}>
          {isEn ? "Create an account" : "નવું એકાઉન્ટ બનાવો"}
        </Link>
      </p>
    </PageShell>
  )
}
