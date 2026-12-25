"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"

import { FormField } from "@/components/form-field"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Input } from "@/components/ui/input"
import { authService } from "@/lib/api"
import { FIELD, OUTLINE_CTA, PANEL, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"

export default function ForgotPasswordClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"

  // Email recovery (a reset link is emailed; the new password is set on /reset-password)
  const [emailAddress, setEmailAddress] = React.useState("")
  const [emailSent, setEmailSent] = React.useState(false)
  const [isSendingEmail, setIsSendingEmail] = React.useState(false)
  const [lastSentEmail, setLastSentEmail] = React.useState("")

  // Send Email Reset Link
  const handleSendEmailLink = async (e) => {
    if (e?.preventDefault) e.preventDefault()
    const targetEmail = (emailAddress || lastSentEmail).trim()
    if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      toast.error(
        isEn
          ? "Please enter a valid email address."
          : "કૃપા કરીને માન્ય ઈમેલ એડ્રેસ દાખલ કરો."
      )
      return
    }

    setIsSendingEmail(true)
    try {
      const res = await authService.forgotPassword(targetEmail, lang)
      setEmailSent(true)
      setLastSentEmail(targetEmail)
      const successMessage =
        res?.message ||
        (isEn
          ? `Password reset link sent to ${targetEmail}`
          : `રીસેટ લિંક ${targetEmail} પર મોકલી દેવાઈ છે!`)
      toast.success(successMessage)
    } catch (error) {
      const errorMsg =
        error?.errors?.email?.[0] ||
        error?.message ||
        (isEn
          ? "Failed to send reset link. Please check your email and try again."
          : "રીસેટ લિંક મોકલવામાં ક્ષતિ આવી. કૃપા કરીને ફરી પ્રયાસ કરો.")
      toast.error(errorMsg)
    } finally {
      setIsSendingEmail(false)
    }
  }

  return (
    <PageShell activeCategory="login" width="max-w-lg">
      <PageTitle
        title={isEn ? "Forgot your password?" : "પાસવર્ડ ભૂલી ગયા?"}
        intro={isEn ? "We will email you a link to set a new one." : "નવો પાસવર્ડ સેટ કરવાની લિંક અમે ઈમેલ કરીશું."}
      />
      {emailSent ? (
        <div className={`${PANEL} mt-6 flex flex-col gap-5 p-5 sm:p-7`} role="status">
          <div>
            <h2 className="text-xl font-bold">{isEn ? "Check your email" : "તમારો ઈમેલ તપાસો"}</h2>
            <p className="mt-2 break-words text-base leading-relaxed text-muted-foreground">
              {isEn ? "The link is on its way to " : "લિંક અહીં મોકલી છે: "}
              <strong className="text-foreground">{lastSentEmail}</strong>
              {isEn ? ". If you do not see it, look in the spam folder." : ". ન દેખાય તો સ્પામ ફોલ્ડર જુઓ."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" disabled={isSendingEmail} onClick={handleSendEmailLink} className={OUTLINE_CTA}>
              {isSendingEmail ? (isEn ? "Sending…" : "મોકલાઈ રહી છે…") : isEn ? "Send again" : "ફરી મોકલો"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEmailSent(false)
                setEmailAddress("")
              }}
              className={`${TEXT_LINK} min-h-11 cursor-pointer`}
            >
              {isEn ? "Use another email" : "બીજો ઈમેલ વાપરો"}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSendEmailLink} className={`${PANEL} mt-6 flex flex-col gap-5 p-5 sm:p-7`}>
          <FormField id="recovery-email" label={isEn ? "Email on your account" : "તમારા એકાઉન્ટનો ઈમેલ"}>
            <Input type="email" required autoComplete="email" value={emailAddress} onChange={(e) => setEmailAddress(e.target.value)} className={FIELD} />
          </FormField>
          <button type="submit" disabled={isSendingEmail} className={PRIMARY_CTA}>
            {isSendingEmail ? (isEn ? "Sending…" : "મોકલાઈ રહી છે…") : isEn ? "Send the link" : "લિંક મોકલો"}
          </button>
        </form>
      )}
      <p className="mt-6">
        <Link href="/login" className={TEXT_LINK}>
          {isEn ? "Back to sign in" : "લૉગિન પર પાછા જાઓ"}
        </Link>
      </p>
    </PageShell>
  )
}
