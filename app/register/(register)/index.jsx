"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

import { FormField, PasswordInput } from "@/components/form-field"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { authService, userService, userStore } from "@/lib/api"
import { FIELD, PANEL, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { safeRedirect } from "@/lib/safe-redirect"
import { getRegisterSchema } from "@/lib/validations/auth"

export default function RegisterClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { lang } = useLanguage()
  const isEn = lang === "en"

  const redirectParam = searchParams.get("redirect") || searchParams.get("next")
  const targetRedirect = safeRedirect(redirectParam, "/dashboard")
  const loginHref = redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : "/login"

  // Form State
  const [formData, setFormData] = React.useState({
    fullName: "",
    mobileNumber: "",
    emailAddress: "",
    dob: "",
    birthTime: "",
    birthPlace: "",
    password: "",
    confirmPassword: "",
    agreeTerms: true,
  })

  const [errors, setErrors] = React.useState({})
  const [formError, setFormError] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const maxDate = React.useMemo(() => new Date().toISOString().split("T")[0], [])

  // Field change handler with validation clearance
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
    if (formError) {
      setFormError("")
    }
  }

  const field = (name) => ({ value: formData[name], onChange: (e) => handleChange(name, e.target.value) })

  // Mobile number specific cleaner (digits only, max 10)
  const handleMobileChange = (val) => {
    const cleaned = val.replace(/\D/g, "").slice(0, 10)
    handleChange("mobileNumber", cleaned)
  }

  // Validate form using Zod schema
  const validateForm = () => {
    const schema = getRegisterSchema(lang)
    const result = schema.safeParse(formData)

    if (!result.success) {
      const newErrors = {}
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field && !newErrors[field]) {
          newErrors[field] = issue.message
        }
      })
      setErrors(newErrors)
      const firstError = Object.values(newErrors)[0]
      if (firstError) {
        setFormError(firstError)
        toast.error(firstError)
      }
      return false
    }

    setErrors({})
    setFormError("")
    return true
  }

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setFormError("")
    try {
      const regPayload = {
        name: formData.fullName.trim(),
        email: formData.emailAddress.trim(),
        password: formData.password,
        phone: formData.mobileNumber ? formData.mobileNumber.trim() : undefined,
        date_of_birth: formData.dob || undefined,
        birth_date: formData.dob || undefined,
        time_of_birth: formData.birthTime || undefined,
        place_of_birth: formData.birthPlace ? formData.birthPlace.trim() : undefined,
      }

      const registeredUser = await authService.register(regPayload, lang)

      // Sync birth details to user profile if provided so Vedic calculations are persistent
      if (formData.dob || formData.birthPlace || formData.birthTime) {
        try {
          const profileRes = await userService.updateProfile({
            name: formData.fullName.trim(),
            phone: formData.mobileNumber ? formData.mobileNumber.trim() : undefined,
            date_of_birth: formData.dob || undefined,
            birth_date: formData.dob || undefined,
            time_of_birth: formData.birthTime || undefined,
            place_of_birth: formData.birthPlace ? formData.birthPlace.trim() : undefined,
          })
          if (profileRes?.data) {
            userStore.set(profileRes.data)
          }
        } catch {
          // Registration already succeeded; profile sync is non-blocking
        }
      }

      const userName = registeredUser?.name || formData.fullName.trim()
      toast.success(
        lang === "gu"
          ? `${userName}, તમારું એકાઉન્ટ બની ગયું છે.`
          : `${userName}, your account is ready.`
      )
      router.push(targetRedirect)
    } catch (error) {
      if (error?.errors) {
        const serverErrors = {}
        if (error.errors.email) {
          serverErrors.emailAddress = Array.isArray(error.errors.email) ? error.errors.email[0] : error.errors.email
        }
        if (error.errors.phone) {
          serverErrors.mobileNumber = Array.isArray(error.errors.phone) ? error.errors.phone[0] : error.errors.phone
        }
        if (error.errors.name) {
          serverErrors.fullName = Array.isArray(error.errors.name) ? error.errors.name[0] : error.errors.name
        }
        if (error.errors.password) {
          serverErrors.password = Array.isArray(error.errors.password) ? error.errors.password[0] : error.errors.password
        }
        if (error.errors.date_of_birth || error.errors.birth_date) {
          const dobErr = error.errors.date_of_birth || error.errors.birth_date
          serverErrors.dob = Array.isArray(dobErr) ? dobErr[0] : dobErr
        }
        if (error.errors.place_of_birth) {
          serverErrors.birthPlace = Array.isArray(error.errors.place_of_birth) ? error.errors.place_of_birth[0] : error.errors.place_of_birth
        }
        setErrors((prev) => ({ ...prev, ...serverErrors }))
      }
      const errMsg =
        error?.message ||
        (lang === "gu"
          ? "નોંધણી કરવામાં સમસ્યા આવી. કૃપા કરીને ફરી પ્રયાસ કરો."
          : "Registration failed. Please try again.")
      setFormError(errMsg)
      toast.error(errMsg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <PageShell activeCategory="login" width="max-w-2xl">
      <PageTitle
        title={isEn ? "Create an account" : "એકાઉન્ટ બનાવો"}
        intro={isEn ? "Your birth details are used to prepare your kundli." : "તમારી જન્મ વિગતો કુંડળી બનાવવા માટે વપરાય છે."}
      />
      <form onSubmit={handleSubmit} noValidate className={`${PANEL} mt-6 grid gap-5 p-5 sm:grid-cols-2 sm:p-7`}>
        {formError && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-[15px] text-destructive sm:col-span-2">
            {formError}
          </p>
        )}
        <FormField id="reg-fullname" label={isEn ? "Full name" : "પૂરું નામ"} error={errors.fullName}>
          <Input autoComplete="name" {...field("fullName")} className={FIELD} />
        </FormField>
        <FormField id="reg-mobile" label={isEn ? "Mobile number (10 digits)" : "મોબાઇલ નંબર (૧૦ અંક)"} error={errors.mobileNumber}>
          <Input type="tel" inputMode="numeric" autoComplete="tel-national" value={formData.mobileNumber} onChange={(e) => handleMobileChange(e.target.value)} className={FIELD} />
        </FormField>
        <FormField id="reg-email" label={isEn ? "Email" : "ઈમેલ"} error={errors.emailAddress} className="sm:col-span-2">
          <Input type="email" autoComplete="email" {...field("emailAddress")} className={FIELD} />
        </FormField>
        <FormField id="reg-dob" label={isEn ? "Birth date" : "જન્મ તારીખ"} error={errors.dob}>
          <Input type="date" max={maxDate} autoComplete="bday" {...field("dob")} className={FIELD} />
        </FormField>
        <FormField id="reg-birthtime" label={isEn ? "Birth time (optional)" : "જન્મ સમય (વૈકલ્પિક)"} error={errors.birthTime}>
          <Input type="time" {...field("birthTime")} className={FIELD} />
        </FormField>
        <FormField id="reg-birthplace" label={isEn ? "Birth place" : "જન્મ સ્થળ"} error={errors.birthPlace} className="sm:col-span-2">
          <Input {...field("birthPlace")} className={FIELD} />
        </FormField>
        <FormField id="reg-password" label={isEn ? "Password" : "પાસવર્ડ"} hint={isEn ? "At least 8 characters" : "ઓછામાં ઓછા ૮ અક્ષર"} error={errors.password}>
          <PasswordInput isEn={isEn} autoComplete="new-password" {...field("password")} />
        </FormField>
        <FormField id="reg-confirm-password" label={isEn ? "Password again" : "પાસવર્ડ ફરીથી"} error={errors.confirmPassword}>
          <PasswordInput isEn={isEn} autoComplete="new-password" {...field("confirmPassword")} />
        </FormField>
        <div className="flex items-start gap-3 sm:col-span-2">
          <Checkbox id="reg-agree-terms" checked={formData.agreeTerms} onCheckedChange={(checked) => handleChange("agreeTerms", Boolean(checked))} className="mt-1" />
          <label htmlFor="reg-agree-terms" className="cursor-pointer text-[15px] leading-relaxed">
            {isEn ? "I agree to the " : "હું "}
            <Link href="/privacy-policy#terms" className={TEXT_LINK}>{isEn ? "terms" : "નિયમો"}</Link>
            {isEn ? " and " : " અને "}
            <Link href="/privacy-policy" className={TEXT_LINK}>{isEn ? "privacy policy" : "ગોપનીયતા નીતિ"}</Link>
            {isEn ? "." : " સ્વીકારું છું."}
          </label>
        </div>
        {errors.agreeTerms && <p className="text-sm text-destructive sm:col-span-2">{errors.agreeTerms}</p>}
        <button type="submit" disabled={isSubmitting} className={`${PRIMARY_CTA} sm:col-span-2`}>
          {isSubmitting ? (isEn ? "Creating account…" : "એકાઉન્ટ બની રહ્યું છે…") : isEn ? "Create account" : "એકાઉન્ટ બનાવો"}
        </button>
      </form>
      <p className="mt-6 text-base text-muted-foreground">
        {isEn ? "Already have an account?" : "પહેલેથી એકાઉન્ટ છે?"}{" "}
        <Link href={loginHref} className={TEXT_LINK}>
          {isEn ? "Sign in" : "લૉગિન કરો"}
        </Link>
      </p>
    </PageShell>
  )
}
