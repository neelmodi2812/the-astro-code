"use client"

import * as React from "react"
import { Eye, EyeOff } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FIELD } from "@/lib/config/ui"

/** Label, control and error message. The control gets its id and error state from here. */
export function FormField({ id, label, hint, error, className = "", children }) {
  const messageId = `${id}-message`
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <Label htmlFor={id} className="text-sm font-semibold">
        {label}
      </Label>
      {React.cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error || hint ? messageId : undefined,
      })}
      {(error || hint) && (
        <p id={messageId} className={`text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}>
          {error || hint}
        </p>
      )}
    </div>
  )
}

export function PasswordInput({ isEn, className = "", ...props }) {
  const [visible, setVisible] = React.useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className={`${FIELD} pr-12 ${className}`} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? (isEn ? "Hide password" : "પાસવર્ડ છુપાવો") : isEn ? "Show password" : "પાસવર્ડ બતાવો"}
        className="absolute inset-y-0 right-0 inline-flex w-12 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground"
      >
        <Icon className="size-5" aria-hidden="true" />
      </button>
    </div>
  )
}
