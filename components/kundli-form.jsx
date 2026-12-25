"use client"

import * as React from "react"
import { toast } from "sonner"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { userService } from "@/lib/api"
import { FIELD, OUTLINE_CTA, PRIMARY_CTA } from "@/lib/config/ui"

const RELATIONS = [
  { id: "self", gu: "સ્વયં", en: "Myself" },
  { id: "spouse", gu: "જીવનસાથી", en: "Spouse" },
  { id: "parent", gu: "માતા-પિતા", en: "Parent" },
  { id: "child", gu: "સંતાન", en: "Child" },
  { id: "sibling", gu: "ભાઈ-બહેન", en: "Sibling" },
  { id: "other", gu: "અન્ય", en: "Other" },
]

const GENDERS = [
  { id: "", gu: "પસંદ કરો", en: "Choose" },
  { id: "male", gu: "પુરુષ", en: "Male" },
  { id: "female", gu: "સ્ત્રી", en: "Female" },
  { id: "other", gu: "અન્ય", en: "Other" },
]

const EMPTY = { name: "", relation: "self", gender: "", date: "", time: "", place: "" }

const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)

function Field({ id, label, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} className="text-sm font-semibold">
        {label}
      </Label>
      {children}
    </div>
  )
}

/** Adds a kundli, or corrects the one passed as `kundli`. */
export function KundliForm({ isEn, title, kundli, onSaved, onCancel }) {
  const [form, setForm] = React.useState(kundli?.form ?? EMPTY)
  const [isSaving, setIsSaving] = React.useState(false)
  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        relation: form.relation,
        birth_date: form.date,
        gender: form.gender || null,
        birth_time: form.time || null,
        birth_place: form.place.trim() || null,
      }
      if (kundli) await userService.kundlis.update(kundli.id, payload)
      else await userService.kundlis.create(payload)
      toast.success(isEn ? "Birth details saved." : "જન્મ વિગતો સચવાઈ ગઈ.")
      onSaved()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">{title || (isEn ? "Save your birth details" : "તમારી જન્મ વિગતો સાચવો")}</h2>
        <p className="mt-1 text-[15px] text-muted-foreground">
          {isEn ? "For yourself or a family member. They are filled in for you when you book a call." : "તમારી અથવા પરિવારના સભ્યની. કૉલ બુક કરતી વખતે તે આપોઆપ ભરાશે."}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="kundli-name" label={isEn ? "Full name" : "પૂરું નામ"}>
          <Input id="kundli-name" required value={form.name} onChange={set("name")} className={FIELD} />
        </Field>
        <Field id="kundli-relation" label={isEn ? "This kundli is for" : "આ કુંડળી કોની છે"}>
          <select id="kundli-relation" value={form.relation} onChange={set("relation")} className={`${FIELD} w-full border`}>
            {RELATIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {isEn ? r.en : r.gu}
              </option>
            ))}
          </select>
        </Field>
        <Field id="kundli-date" label={isEn ? "Birth date" : "જન્મ તારીખ"}>
          <Input id="kundli-date" type="date" required max={localToday()} value={form.date} onChange={set("date")} className={FIELD} />
        </Field>
        <Field id="kundli-time" label={isEn ? "Birth time" : "જન્મ સમય"}>
          <Input id="kundli-time" type="time" value={form.time} onChange={set("time")} className={FIELD} />
        </Field>
        <Field id="kundli-place" label={isEn ? "Birth place" : "જન્મ સ્થળ"}>
          <Input id="kundli-place" value={form.place} onChange={set("place")} className={FIELD} />
        </Field>
        <Field id="kundli-gender" label={isEn ? "Gender" : "જાતિ"}>
          <select id="kundli-gender" value={form.gender} onChange={set("gender")} className={`${FIELD} w-full border`}>
            {GENDERS.map((g) => (
              <option key={g.id} value={g.id}>
                {isEn ? g.en : g.gu}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={isSaving} className={`${PRIMARY_CTA} w-full sm:w-auto`}>
          {isSaving ? (isEn ? "Saving…" : "સાચવી રહ્યા છીએ…") : isEn ? "Save" : "સાચવો"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={`${OUTLINE_CTA} w-full sm:w-auto`}>
            {isEn ? "Cancel" : "રદ કરો"}
          </button>
        )}
      </div>
    </form>
  )
}

