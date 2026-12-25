"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { withDashboardData } from "@/components/dashboard-gate"
import { DashboardShell } from "@/components/dashboard-shell"
import { FormField, PasswordInput } from "@/components/form-field"
import { useLanguage } from "@/components/language-provider"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { authService, tokenStore, userService } from "@/lib/api"
import { clearDashboardCache } from "@/lib/api/hooks/use-dashboard-data"
import { FIELD, OUTLINE_CTA, PANEL, PRIMARY_CTA } from "@/lib/config/ui"

const SECTION = `${PANEL} p-5 sm:p-7`

function PasswordCard({ isEn }) {
  const [current, setCurrent] = React.useState("")
  const [next, setNext] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const [isSaving, setIsSaving] = React.useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (next !== confirm) {
      toast.error(isEn ? "The new passwords do not match." : "નવા પાસવર્ડ મેળ ખાતા નથી.")
      return
    }

    setIsSaving(true)
    try {
      await userService.changePassword({ currentPassword: current, password: next, passwordConfirmation: confirm })
      setCurrent("")
      setNext("")
      setConfirm("")
      toast.success(isEn ? "Password changed successfully." : "પાસવર્ડ સફળતાપૂર્વક બદલાઈ ગયો.")
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={SECTION}>
      <h2 className="text-xl font-bold">{isEn ? "Change password" : "પાસવર્ડ બદલો"}</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <FormField id="password-current" label={isEn ? "Current password" : "હાલનો પાસવર્ડ"}>
          <PasswordInput isEn={isEn} value={current} onChange={(e) => setCurrent(e.target.value)} required autoComplete="current-password" />
        </FormField>
        <div className="hidden sm:block" />
        <FormField id="password-new" label={isEn ? "New password" : "નવો પાસવર્ડ"} hint={isEn ? "At least 6 characters" : "ઓછામાં ઓછા ૬ અક્ષર"}>
          <PasswordInput isEn={isEn} value={next} onChange={(e) => setNext(e.target.value)} required minLength={6} autoComplete="new-password" />
        </FormField>
        <FormField id="password-confirm" label={isEn ? "New password again" : "નવો પાસવર્ડ ફરીથી"}>
          <PasswordInput isEn={isEn} value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={6} autoComplete="new-password" />
        </FormField>
      </div>
      <button type="submit" disabled={isSaving} className={`${OUTLINE_CTA} mt-6`}>
        {isEn ? "Change password" : "પાસવર્ડ બદલો"}
      </button>
    </form>
  )
}

function DeleteAccountCard({ isEn }) {
  const router = useRouter()
  const [password, setPassword] = React.useState("")
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [confirmOpen, setConfirmOpen] = React.useState(false)

  const handleOpenConfirm = (e) => {
    e.preventDefault()
    if (!password.trim()) {
      toast.error(
        isEn
          ? "Please enter your password to confirm."
          : "ખાતરી માટે કૃપા કરીને તમારો પાસવર્ડ દાખલ કરો."
      )
      return
    }
    setConfirmOpen(true)
  }

  const handleExecuteDelete = async () => {
    setIsDeleting(true)
    try {
      await userService.deleteAccount(password)
      tokenStore.clear()
      clearDashboardCache()
      setConfirmOpen(false)
      toast.success(
        isEn
          ? "Your account has been deleted."
          : "તમારું ખાતું કાઢી નાખવામાં આવ્યું છે."
      )
      router.replace("/")
    } catch (error) {
      toast.error(error.message)
      setConfirmOpen(false)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <form onSubmit={handleOpenConfirm} className={SECTION}>
        <h2 className="text-xl font-bold">{isEn ? "Delete account" : "એકાઉન્ટ કાઢી નાખો"}</h2>
        <p className="mt-2 max-w-[60ch] text-base text-muted-foreground">
          {isEn
            ? "This removes your profile, saved kundlis and addresses for good."
            : "આથી તમારી પ્રોફાઇલ, સાચવેલી કુંડળી અને સરનામાં કાયમ માટે દૂર થશે."}
        </p>
        <div className="mt-5 flex flex-wrap items-end gap-3">
          <FormField id="delete-password" label={isEn ? "Your password" : "તમારો પાસવર્ડ"} className="flex-[1_1_16rem] sm:max-w-sm">
            <PasswordInput isEn={isEn} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </FormField>
          <button type="submit" disabled={isDeleting} className={`${OUTLINE_CTA} border-destructive/50 text-destructive`}>
            {isEn ? "Delete my account" : "મારું એકાઉન્ટ કાઢી નાખો"}
          </button>
        </div>
      </form>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md rounded-2xl border border-border bg-card p-6">
          <DialogHeader className="text-left">
            <DialogTitle className="text-xl font-bold">{isEn ? "Delete your account?" : "એકાઉન્ટ કાઢી નાખવું છે?"}</DialogTitle>
            <DialogDescription className="text-base text-muted-foreground">
              {isEn
                ? "Your kundlis, consultation notes and addresses will be removed. This cannot be undone."
                : "તમારી કુંડળી, પરામર્શ નોંધો અને સરનામાં દૂર થશે. તે પાછાં નહીં આવે."}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => setConfirmOpen(false)} className={OUTLINE_CTA}>
              {isEn ? "Keep my account" : "એકાઉન્ટ રાખો"}
            </button>
            <button type="button" disabled={isDeleting} onClick={handleExecuteDelete} className={`${OUTLINE_CTA} border-transparent bg-[#b3261e] text-white hover:bg-[#8d1017]`}>
              {isDeleting ? (isEn ? "Deleting…" : "કાઢી રહ્યા છીએ…") : isEn ? "Delete for good" : "કાયમ માટે કાઢો"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function SettingsClient({ data, refresh }) {
  const router = useRouter()
  const { lang } = useLanguage()
  const isEn = lang === "en"

  // Editable Profile State
  const [name, setName] = React.useState(data.userProfile.name[lang] || data.userProfile.name.gu)
  const [email] = React.useState(data.userProfile.email)
  const [phone, setPhone] = React.useState(data.userProfile.phone.en === "—" ? "" : data.userProfile.phone.en)
  const [city, setCity] = React.useState(data.userProfile.city || "")
  const [isSaving, setIsSaving] = React.useState(false)

  const handleSave = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      await userService.updateProfile({ name: name.trim(), phone: phone.trim() || undefined, city: city.trim() || undefined })
      refresh()
      toast.success(
        isEn ? "Saved" : "સાચવ્યું"
      )
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogout = async () => {
    try {
      await authService.logout()
    } finally {
      clearDashboardCache()
      router.replace("/login")
    }
  }

  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[26px] font-bold leading-tight sm:text-[32px]">{isEn ? "Profile" : "પ્રોફાઇલ"}</h1>
          <button type="button" onClick={handleLogout} className={OUTLINE_CTA}>
            {isEn ? "Sign out" : "લૉગ આઉટ"}
          </button>
        </div>

        <form onSubmit={handleSave} className={SECTION}>
          <h2 className="text-xl font-bold">{isEn ? "Your details" : "તમારી વિગતો"}</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <FormField id="profile-name" label={isEn ? "Full name" : "પૂરું નામ"}>
              <Input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" className={FIELD} />
            </FormField>
            <FormField id="profile-email" label={isEn ? "Email" : "ઈમેલ"} hint={isEn ? "The email cannot be changed" : "ઈમેલ બદલી શકાતો નથી"}>
              <Input type="email" value={email} readOnly className={`${FIELD} bg-muted`} />
            </FormField>
            <FormField id="profile-phone" label={isEn ? "Mobile number" : "મોબાઇલ નંબર"}>
              <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className={FIELD} />
            </FormField>
            <FormField id="profile-city" label={isEn ? "City" : "શહેર"}>
              <Input value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" className={FIELD} />
            </FormField>
          </div>
          <button type="submit" disabled={isSaving} className={`${PRIMARY_CTA} mt-6`}>
            {isSaving ? (isEn ? "Saving…" : "સચવાઈ રહ્યું છે…") : isEn ? "Save" : "સાચવો"}
          </button>
        </form>

        <PasswordCard isEn={isEn} />
        <DeleteAccountCard isEn={isEn} />
      </div>
    </DashboardShell>
  )
}

export default withDashboardData(SettingsClient)
