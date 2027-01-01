"use client"

import { useEffect, useState } from "react"

import { useApi } from "@/lib/api"
import { event } from "@/lib/content"

export function useSummitStart() {
  const settings = useApi("/settings")
  const iso = settings?.eventStartIso
  const timestamp = iso ? Date.parse(iso) : NaN
  return iso?.startsWith(event.startDate + "T") && Number.isFinite(timestamp)
    ? timestamp
    : event.countdownAt
}

export function Countdown() {
  const start = useSummitStart()
  const [remaining, setRemaining] = useState({ days: "00", hours: "00", minutes: "00" })

  useEffect(() => {
    const update = () => {
      const delta = Math.max(0, start - Date.now())
      setRemaining({
        days: String(Math.floor(delta / 86400000)).padStart(2, "0"),
        hours: String(Math.floor(delta / 3600000) % 24).padStart(2, "0"),
        minutes: String(Math.floor(delta / 60000) % 60).padStart(2, "0"),
      })
    }
    update()
    const timer = window.setInterval(update, 60000)
    return () => window.clearInterval(timer)
  }, [start])

  return (
    <div className="countdown" aria-label="Countdown to the summit">
      {Object.entries(remaining).map(([label, value]) => (
        <span key={label}><b>{value}</b><small>{label}</small></span>
      ))}
    </div>
  )
}
