"use client"

import { PageHero } from "@/components/site/page-hero"
import { useApi } from "@/lib/api"

export function ManagedPageHero({
  slug,
  eyebrow,
  title,
  intro,
  image,
}: {
  slug:string
  eyebrow:string
  title:string
  intro:string
  image?:string
}) {
  const entries = useApi("/cms/published", { category: "pageCopy" })
  const page = entries?.find((entry) => entry.slug === slug)

  // The published programme still contains the superseded conference dates.
  const publicEyebrow = slug === "programme" ? eyebrow : page?.eyebrow?.replace("Paris 2026", "Paris 2027")
  const publicTitle = slug === "resolution" ? title : page?.title
  const publicIntro = slug === "donate" ? page?.summary?.replace("after December", "after the summit") : page?.summary

  return (
    <PageHero
      eyebrow={publicEyebrow || (entries === undefined ? "" : eyebrow)}
      title={publicTitle || (entries === undefined ? "" : title)}
      intro={publicIntro || (entries === undefined ? "" : intro)}
      image={image}
      loading={entries === undefined}
    />
  )
}
