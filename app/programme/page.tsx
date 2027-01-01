import { event } from "@/lib/content"
import { ManagedPageHero } from "@/components/site/managed-page-hero"
import { ProgrammeTabs } from "@/components/site/programme-tabs"

export default function ProgrammePage() {
  return (
    <>
      <ManagedPageHero
        slug="programme"
        eyebrow={`Provisional programme · ${event.dates}`}
        title="Three days. One shared road forward."
        intro="From internal preparation and public testimony to institutional action, the Paris Declaration, and an interfaith pilgrimage of remembrance."
      />
      <section className="section-shell programme-page">
        <ProgrammeTabs />
      </section>
    </>
  )
}
