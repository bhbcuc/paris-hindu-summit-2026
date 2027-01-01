"use client"

import { useMemo } from "react"
import { RadioIcon } from "lucide-react"

import FlipClock from "@/components/8starlabs-ui/flip-clock"
import { useEditorialRecord } from "@/components/site/managed-editorial"
import { event } from "@/lib/content"

import { useSummitStart } from "./countdown"

export function HeroCountdown() {
  const start = useSummitStart()
  const targetDate = useMemo(() => new Date(start), [start])
  const copy = useEditorialRecord("home-hero-countdown", {
    title: "Make the time count.",
  })
  return (
    <div className="hero-countdown">
      <div className="hero-countdown-topline">
        <span>
          <i aria-hidden="true" />
          Live countdown
        </span>
        <RadioIcon aria-hidden="true" />
      </div>

      <div className="hero-countdown-copy">
        <p>The summit begins in</p>
        <strong>{copy.title}</strong>
      </div>

      <div className="hero-clock-stage">
        <FlipClock
          countdown
          targetDate={targetDate}
          showDays="always"
          size="sm"
          variant="secondary"
          className="hero-flip-clock"
          aria-label={`Countdown to the summit on ${event.dates}, Paris time`}
        />
        <div className="hero-clock-labels" aria-hidden="true">
          <span>Days</span>
          <span>Hours</span>
          <span>Minutes</span>
          <span>Seconds</span>
        </div>
      </div>

      <div className="hero-countdown-date">
        <span>{event.dates}</span>
        <span>Paris, France</span>
      </div>
    </div>
  )
}
