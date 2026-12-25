"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

import { FormField, PasswordInput } from "@/components/form-field"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { authService } from "@/lib/api"
import { PANEL, PRIMARY_CTA } from "@/lib/config/ui"

const COPY = {
  gu: {
    title: "નવો પાસવર્ડ સેટ કરો",
    subtitle: "તમારા એકાઉન્ટ માટે નવો સુરક્ષિત પાસવર્ડ દાખલ કરો.",
    password: "નવો પાસવર્ડ",
    confirm: "પાસવર્ડ ફરી દાખલ કરો",
    submit: "પાસવર્ડ રીસેટ કરો",
    invalidLink: "આ રીસેટ લિંક અમાન્ય છે. કૃપા કરીને ફરીથી વિનંતી કરો.",
    requestNew: "નવી રીસેટ લિંક મંગાવો",
    tooShort: "પાસવર્ડ ઓછામાં ઓછો ૬ અક્ષરનો હોવો જોઈએ.",
    mismatch: "પાસવર્ડ મેળ ખાતો નથી.",
    success: "પાસવર્ડ સફળતાપૂર્વક બદલાઈ ગયો છે. કૃપા કરીને લૉગિન કરો.",
  },
  en: {
    title: "Set a new password",
    subtitle: "Enter a new secure password for your account.",
    password: "New password",
    confirm: "Confirm password",
    submit: "Reset password",
    invalidLink: "This reset link is invalid. Please request a new one.",
    requestNew: "Request a new reset link",
    tooShort: "Password must be at least 6 characters.",
    mismatch: "Passwords do not match.",
    success: "Password changed successfully. Please sign in.",
  },
}

export default function ResetPasswordClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { lang } = useLanguage()
  const copy = COPY[lang] || COPY.gu

  const token = searchParams.get("token") || ""
  const email = searchParams.get("email") || ""
  const hasValidLink = Boolean(token && email)

  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (password.length < 6) {
      toast.error(copy.tooShort)
      return
    }
    if (password !== confirmPassword) {
      toast.error(copy.mismatch)
      return
    }

    setIsSubmitting(true)
    try {
      await authService.resetPassword(
        { token, email, password, passwordConfirmation: confirmPassword },
        lang
      )
      toast.success(copy.success)
      router.push("/login")
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!hasValidLink) {
    return (
      <PageShell activeCategory="login" width="max-w-lg">
        <PageTitle title={copy.title} intro={copy.invalidLink} />
        <Link href="/forgot-password" className={`${PRIMARY_CTA} mt-6`}>
          {copy.requestNew}
        </Link>
      </PageShell>
    )
  }

  return (
    <PageShell activeCategory="login" width="max-w-lg">
      <PageTitle title={copy.title} intro={email} />
      <form onSubmit={handleSubmit} className={`${PANEL} mt-6 flex flex-col gap-5 p-5 sm:p-7`}>
        <FormField id="reset-password" label={copy.password}>
          <PasswordInput isEn={lang === "en"} required minLength={6} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </FormField>
        <FormField id="reset-confirm" label={copy.confirm}>
          <PasswordInput isEn={lang === "en"} required minLength={6} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
        </FormField>
        <button type="submit" disabled={isSubmitting} className={PRIMARY_CTA}>
          {copy.submit}
        </button>
      </form>
    </PageShell>
  )
}
