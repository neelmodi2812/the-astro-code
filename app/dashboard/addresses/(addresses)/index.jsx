"use client"

import * as React from "react"
import { toast } from "sonner"

import { withDashboardData } from "@/components/dashboard-gate"
import { DashboardShell } from "@/components/dashboard-shell"
import { FormField } from "@/components/form-field"
import { useLanguage } from "@/components/language-provider"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { userService } from "@/lib/api"
import { FIELD, OUTLINE_CTA, PANEL, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"

const LABELS = {
  home: { gu: "ઘર", en: "Home" },
  work: { gu: "ઓફિસ", en: "Work" },
  other: { gu: "અન્ય", en: "Other" },
}

const EMPTY_FORM = {
  label: "home",
  full_name: "",
  phone: "",
  address_line: "",
  city: "",
  state: "",
  pincode: "",
  is_default: false,
}

function AddressesClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const [addresses, setAddresses] = React.useState(null)
  const [form, setForm] = React.useState(null)
  const [editingId, setEditingId] = React.useState(null)
  const [isSaving, setIsSaving] = React.useState(false)

  const load = React.useCallback(async () => {
    try {
      const res = await userService.addresses.list()
      setAddresses(res.data || [])
    } catch (error) {
      setAddresses([])
      toast.error(error.message)
    }
  }, [])

  React.useEffect(() => {
    let cancelled = false

    userService.addresses
      .list()
      .then((res) => {
        if (!cancelled) setAddresses(res.data || [])
      })
      .catch((error) => {
        if (!cancelled) {
          setAddresses([])
          toast.error(error.message)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const openForm = (address) => {
    setEditingId(address?.id ?? null)
    setForm(address ? { ...EMPTY_FORM, ...address } : { ...EMPTY_FORM })
  }

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const payload = { ...form }
      delete payload.id
      if (editingId) await userService.addresses.update(editingId, payload)
      else await userService.addresses.create(payload)
      setForm(null)
      await load()
      toast.success(isEn ? "Address saved successfully." : "સરનામું સફળતાપૂર્વક સાચવાઈ ગયું.")
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (address) => {
    if (!window.confirm(isEn ? "Delete this address?" : "શું તમે આ સરનામું કાઢી નાખવા માંગો છો?")) return
    try {
      await userService.addresses.remove(address.id)
      await load()
      toast.success(isEn ? "Address deleted." : "સરનામું કાઢી નાખવામાં આવ્યું.")
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <DashboardShell>
      <div className="flex flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[26px] font-bold leading-tight sm:text-[32px]">{isEn ? "Addresses" : "સરનામાં"}</h1>
          {!form && addresses?.length > 0 && (
            <button type="button" onClick={() => openForm(null)} className={OUTLINE_CTA}>
              {isEn ? "Add an address" : "સરનામું ઉમેરો"}
            </button>
          )}
        </div>

        {form && (
          <form onSubmit={handleSave} className={`${PANEL} p-5 sm:p-7`}>
            <h2 className="text-xl font-bold">
              {editingId ? (isEn ? "Change address" : "સરનામું બદલો") : isEn ? "New address" : "નવું સરનામું"}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <FormField id="address-name" label={isEn ? "Full name" : "પૂરું નામ"}>
                <Input value={form.full_name} onChange={setField("full_name")} required autoComplete="name" className={FIELD} />
              </FormField>
              <FormField id="address-phone" label={isEn ? "Mobile number" : "મોબાઇલ નંબર"}>
                <Input type="tel" value={form.phone} onChange={setField("phone")} required autoComplete="tel" className={FIELD} />
              </FormField>
              <FormField id="address-line" label={isEn ? "House number, street and area" : "ઘર નંબર, શેરી અને વિસ્તાર"} className="sm:col-span-2">
                <Input value={form.address_line} onChange={setField("address_line")} required autoComplete="street-address" className={FIELD} />
              </FormField>
              <FormField id="address-city" label={isEn ? "City or village" : "શહેર કે ગામ"}>
                <Input value={form.city} onChange={setField("city")} required autoComplete="address-level2" className={FIELD} />
              </FormField>
              <FormField id="address-state" label={isEn ? "State" : "રાજ્ય"}>
                <Input value={form.state} onChange={setField("state")} required autoComplete="address-level1" className={FIELD} />
              </FormField>
              <FormField id="address-pincode" label={isEn ? "PIN code" : "પિનકોડ"}>
                <Input value={form.pincode} onChange={setField("pincode")} required maxLength={6} inputMode="numeric" autoComplete="postal-code" className={FIELD} />
              </FormField>
              <FormField id="address-label" label={isEn ? "This is" : "આ સરનામું"}>
                <select value={form.label} onChange={setField("label")} className={`${FIELD} w-full border`}>
                  {Object.entries(LABELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label[lang]}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
            <label className="mt-5 flex min-h-11 cursor-pointer items-center gap-3 text-base">
              <input
                type="checkbox"
                checked={!!form.is_default}
                onChange={(e) => setForm((prev) => ({ ...prev, is_default: e.target.checked }))}
                className="size-5 accent-[#00685d]"
              />
              {isEn ? "Use this as my main address" : "આને મુખ્ય સરનામું બનાવો"}
            </label>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="submit" disabled={isSaving} className={PRIMARY_CTA}>
                {isSaving ? (isEn ? "Saving…" : "સચવાઈ રહ્યું છે…") : isEn ? "Save address" : "સરનામું સાચવો"}
              </button>
              <button type="button" onClick={() => setForm(null)} className={OUTLINE_CTA}>
                {isEn ? "Cancel" : "રદ કરો"}
              </button>
            </div>
          </form>
        )}

        {addresses === null ? (
          <div role="status">
            <span className="sr-only">{isEn ? "Loading addresses…" : "સરનામાં લોડ થઈ રહ્યાં છે…"}</span>
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        ) : addresses.length === 0 ? (
          !form && (
            <div>
              <p className="text-base text-muted-foreground">{isEn ? "You have not saved an address yet." : "તમે હજી કોઈ સરનામું સાચવ્યું નથી."}</p>
              <button type="button" onClick={() => openForm(null)} className={`${PRIMARY_CTA} mt-5`}>
                {isEn ? "Add an address" : "સરનામું ઉમેરો"}
              </button>
            </div>
          )
        ) : (
          <ul>
            {addresses.map((address) => (
              <li key={address.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1 border-t border-border py-5 text-base">
                <div className="min-w-0 flex-[1_1_16rem]">
                  <h2 className="text-lg font-semibold leading-normal">
                    {(LABELS[address.label] || LABELS.other)[lang]}
                    {address.is_default && <span className="font-normal text-muted-foreground"> ({isEn ? "main address" : "મુખ્ય સરનામું"})</span>}
                  </h2>
                  <p>{address.full_name}</p>
                  <p className="break-words">
                    {address.address_line}, {address.city}, {address.state} {address.pincode}
                  </p>
                  <p className="text-muted-foreground">{address.phone}</p>
                </div>
                <div className="flex gap-5">
                  <button type="button" onClick={() => openForm(address)} className={`${TEXT_LINK} min-h-11 cursor-pointer`}>
                    {isEn ? "Change" : "બદલો"}
                  </button>
                  <button type="button" onClick={() => handleDelete(address)} className={`${TEXT_LINK} min-h-11 cursor-pointer`}>
                    {isEn ? "Delete" : "કાઢી નાખો"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashboardShell>
  )
}

export default withDashboardData(AddressesClient)
