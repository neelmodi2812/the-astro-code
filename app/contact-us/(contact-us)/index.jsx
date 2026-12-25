"use client"

import * as React from "react"
import Link from "next/link"

import { FormField } from "@/components/form-field"
import { useLanguage } from "@/components/language-provider"
import { PageShell, PageTitle } from "@/components/page-shell"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { astrologyService } from "@/lib/api"
import { SITE_CONTACT, getWhatsAppUrl } from "@/lib/config/contact"
import { FIELD, OUTLINE_CTA, PANEL, PRIMARY_CTA, TEXT_LINK } from "@/lib/config/ui"
import { CONTACT_DATA } from "@/lib/data/contact-data"

const EMPTY = { fullName: "", phone: "", email: "", topic: "kundali", message: "" }

function ContactRow({ label, children }) {
  return (
    <div className="border-t border-border py-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-base leading-relaxed">{children}</dd>
    </div>
  )
}

export default function ContactUsClient() {
  const { lang } = useLanguage()
  const isEn = lang === "en"
  const copy = CONTACT_DATA[lang] || CONTACT_DATA.gu
  const office = copy.officeLocation

  const [form, setForm] = React.useState(EMPTY)
  const [status, setStatus] = React.useState("idle")
  const [error, setError] = React.useState("")

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm((prev) => ({ ...prev, [name]: e.target.value })),
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus("sending")
    setError("")
    try {
      await astrologyService.bookConsultation(
        {
          full_name: form.fullName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim() || undefined,
          problem_category: form.topic,
          message: form.message.trim(),
        },
        lang
      )
      setForm(EMPTY)
      setStatus("sent")
    } catch (err) {
      setError(err?.message || (isEn ? "The message was not sent. Try again." : "સંદેશ મોકલાયો નથી. ફરી પ્રયાસ કરો."))
      setStatus("idle")
    }
  }

  return (
    <PageShell activeCategory="contact">
      <PageTitle
        title={isEn ? "Contact us" : "સંપર્ક કરો"}
        intro={isEn ? "The quickest way to reach us is WhatsApp." : "અમારા સુધી પહોંચવાની સૌથી ઝડપી રીત WhatsApp છે."}
      />

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-14">
        <section className="min-w-0">
          <div className="mb-6 flex flex-wrap gap-3">
            <a href={getWhatsAppUrl()} target="_blank" rel="noreferrer" className={PRIMARY_CTA}>
              {isEn ? "Message on WhatsApp" : "WhatsApp પર મેસેજ કરો"}
            </a>
            <a href={`tel:+${SITE_CONTACT.whatsappRaw}`} className={OUTLINE_CTA}>
              {isEn ? "Call" : "કૉલ કરો"}
            </a>
          </div>
          <dl>
            <ContactRow label={isEn ? "Phone and WhatsApp" : "ફોન અને WhatsApp"}>
              <a href={`tel:+${SITE_CONTACT.whatsappRaw}`} className="font-semibold hover:underline">
                {SITE_CONTACT.phoneDisplay[isEn ? "en" : "gu"]}
              </a>
            </ContactRow>
            <ContactRow label={isEn ? "Email" : "ઈમેલ"}>
              <a href={`mailto:${SITE_CONTACT.email}`} className="break-all font-semibold hover:underline">
                {SITE_CONTACT.email}
              </a>
            </ContactRow>
            <ContactRow label={office.fullAddressTitle}>
              {office.fullAddress}
              <a href={office.directionsUrl} target="_blank" rel="noreferrer" className={`${TEXT_LINK} mt-1 block w-fit`}>
                {isEn ? "Open in Google Maps" : "Google Maps માં ખોલો"}
              </a>
            </ContactRow>
            <ContactRow label={office.timingsTitle}>
              {office.timingsLine1}
              <span className="block text-muted-foreground">{office.notice}</span>
            </ContactRow>
          </dl>
        </section>

        <section className={`${PANEL} min-w-0 p-5 sm:p-7`}>
          <h2 className="text-2xl font-bold leading-snug">{isEn ? "Send a message" : "સંદેશ મોકલો"}</h2>
          <p className="mt-1 text-base text-muted-foreground">
            {isEn ? "To choose a time for a call, " : "કૉલનો સમય પસંદ કરવા માટે "}
            <Link href="/appointment" className={TEXT_LINK}>
              {isEn ? "book a consultation" : "પરામર્શ બુક કરો"}
            </Link>
            .
          </p>
          {status === "sent" ? (
            <div role="status" className="mt-6 flex flex-col items-start gap-4">
              <p className="text-base leading-relaxed">
                {isEn ? "We have your message and will call you back." : "તમારો સંદેશ મળી ગયો છે. અમે તમને કૉલ કરીશું."}
              </p>
              <button type="button" onClick={() => setStatus("idle")} className={OUTLINE_CTA}>
                {isEn ? "Send another" : "બીજો સંદેશ મોકલો"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
              <FormField id="contact-name" label={isEn ? "Full name" : "પૂરું નામ"}>
                <Input required autoComplete="name" {...field("fullName")} className={FIELD} />
              </FormField>
              <FormField id="contact-phone" label={isEn ? "Mobile number" : "મોબાઇલ નંબર"}>
                <Input type="tel" required autoComplete="tel" {...field("phone")} className={FIELD} />
              </FormField>
              <FormField id="contact-email" label={isEn ? "Email (optional)" : "ઈમેલ (વૈકલ્પિક)"}>
                <Input type="email" autoComplete="email" {...field("email")} className={FIELD} />
              </FormField>
              <FormField id="contact-topic" label={isEn ? "Topic" : "વિષય"}>
                <select {...field("topic")} className={`${FIELD} w-full min-w-0 border`}>
                  {copy.inquiryForm.fields.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField id="contact-message" label={isEn ? "Your message" : "તમારો સંદેશ"} className="sm:col-span-2">
                <Textarea required rows={5} {...field("message")} className={`${FIELD} h-auto min-h-32 py-3`} />
              </FormField>
              {error && (
                <p role="alert" className="text-[15px] text-destructive sm:col-span-2">
                  {error}
                </p>
              )}
              <button type="submit" disabled={status === "sending"} className={`${OUTLINE_CTA} sm:col-span-2`}>
                {status === "sending" ? (isEn ? "Sending…" : "મોકલાઈ રહ્યો છે…") : isEn ? "Send message" : "સંદેશ મોકલો"}
              </button>
            </form>
          )}
        </section>
      </div>

      <section className="mt-14 max-w-3xl">
        <h2 className="text-2xl font-bold leading-snug sm:text-[28px]">{isEn ? "Common questions" : "સામાન્ય પ્રશ્નો"}</h2>
        <Accordion className="mt-4">
          {copy.faqs.items.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger className="py-4 text-left text-base font-semibold">{item.question.replace(/^[\d૦-૯]+\.\s*/, "")}</AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-muted-foreground">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </PageShell>
  )
}
