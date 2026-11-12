import { v } from "convex/values"

import { internalMutation, mutation, query } from "./_generated/server"
import { getAdmin, writeAudit } from "./lib/admin"
import { programmeDays, programmeSessions } from "./programmeData"

const status = v.union(v.literal("draft"), v.literal("published"))
const dayFields = {
  slug: v.string(),
  tabLabel: v.string(),
  navigationLabel: v.string(),
  dateLabel: v.string(),
  summary: v.string(),
  order: v.number(),
  status,
}
const sessionFields = {
  daySlug: v.string(),
  slug: v.string(),
  startTime: v.string(),
  endTime: v.string(),
  title: v.string(),
  description: v.string(),
  tag: v.string(),
  speakers: v.string(),
  location: v.string(),
  order: v.number(),
  status,
}

export const listPublished = query({
  args: {},
  returns: v.array(v.object({
    _id: v.id("programmeDays"),
    ...dayFields,
    sessions: v.array(v.object({ _id: v.id("programmeSessions"), ...sessionFields })),
  })),
  handler: async (ctx) => {
    const days = await ctx.db.query("programmeDays").withIndex("by_status_and_order", (q) => q.eq("status", "published")).take(10)
    return await Promise.all(days.map(async (day) => {
      const sessions = await ctx.db.query("programmeSessions").withIndex("by_day_slug_and_status_and_order", (q) => q.eq("daySlug", day.slug).eq("status", "published")).take(50)
      return {
        _id: day._id, slug: day.slug, tabLabel: day.tabLabel, navigationLabel: day.navigationLabel,
        dateLabel: day.dateLabel, summary: day.summary, order: day.order, status: day.status,
        sessions: sessions.map((item) => ({
          _id: item._id, daySlug: item.daySlug, slug: item.slug, startTime: item.startTime,
          endTime: item.endTime, title: item.title, description: item.description, tag: item.tag,
          speakers: item.speakers, location: item.location, order: item.order, status: item.status,
        })),
      }
    }))
  },
})

export const listForAdmin = query({
  args: {},
  returns: v.object({
    days: v.array(v.object({ _id: v.id("programmeDays"), ...dayFields })),
    sessions: v.array(v.object({ _id: v.id("programmeSessions"), ...sessionFields })),
  }),
  handler: async (ctx) => {
    await getAdmin(ctx)
    const days = await ctx.db.query("programmeDays").withIndex("by_status_and_order").take(20)
    const sessions = await ctx.db.query("programmeSessions").withIndex("by_day_slug_and_order").take(200)
    return {
      days: days.map(({ _id, slug, tabLabel, navigationLabel, dateLabel, summary, order, status }) => ({ _id, slug, tabLabel, navigationLabel, dateLabel, summary, order, status })),
      sessions: sessions.map(({ _id, daySlug, slug, startTime, endTime, title, description, tag, speakers, location, order, status }) => ({ _id, daySlug, slug, startTime, endTime, title, description, tag, speakers, location, order, status })),
    }
  },
})

export const saveDay = mutation({
  args: { id: v.optional(v.id("programmeDays")), ...dayFields },
  returns: v.id("programmeDays"),
  handler: async (ctx, args) => {
    const actor = await getAdmin(ctx)
    const { id, ...fields } = args
    const entityId = id ? (await ctx.db.patch(id, { ...fields, updatedAt: Date.now() }), id) : await ctx.db.insert("programmeDays", { ...fields, updatedAt: Date.now() })
    await writeAudit(ctx, actor, { action: id ? "update" : "create", entityType: "programmeDay", entityId, summary: `Saved ${fields.tabLabel}` })
    return entityId
  },
})

export const saveSession = mutation({
  args: { id: v.optional(v.id("programmeSessions")), ...sessionFields },
  returns: v.id("programmeSessions"),
  handler: async (ctx, args) => {
    const actor = await getAdmin(ctx)
    const { id, ...fields } = args
    const entityId = id ? (await ctx.db.patch(id, { ...fields, updatedAt: Date.now() }), id) : await ctx.db.insert("programmeSessions", { ...fields, updatedAt: Date.now() })
    await writeAudit(ctx, actor, { action: id ? "update" : "create", entityType: "programmeSession", entityId, summary: `Saved ${fields.title}` })
    return entityId
  },
})

export const publishAllDrafts = mutation({
  args: {},
  returns: v.object({ daysPublished: v.number(), sessionsPublished: v.number() }),
  handler: async (ctx) => {
    const actor = await getAdmin(ctx)
    const [days, sessions] = await Promise.all([
      ctx.db.query("programmeDays").withIndex("by_status_and_order", (q) => q.eq("status", "draft")).take(50),
      ctx.db.query("programmeSessions").withIndex("by_day_slug_and_order").take(500),
    ])
    const draftSessions = sessions.filter((session) => session.status === "draft")
    await Promise.all([
      ...days.map((day) => ctx.db.patch(day._id, { status:"published", updatedAt:Date.now() })),
      ...draftSessions.map((session) => ctx.db.patch(session._id, { status:"published", updatedAt:Date.now() })),
    ])
    await writeAudit(ctx, actor, {
      action: "publish",
      entityType: "programme",
      entityId: "all-drafts",
      summary: `Published ${days.length} programme days and ${draftSessions.length} sessions`,
    })
    return { daysPublished:days.length, sessionsPublished:draftSessions.length }
  },
})

export const removeDay = mutation({
  args: { id: v.id("programmeDays") },
  returns: v.null(),
  handler: async (ctx, args) => { const actor = await getAdmin(ctx); const row = await ctx.db.get(args.id); if (row) await ctx.db.delete(args.id); await writeAudit(ctx, actor, { action: "delete", entityType: "programmeDay", entityId: args.id, summary: `Deleted ${row?.tabLabel ?? "day"}` }); return null },
})

export const removeSession = mutation({
  args: { id: v.id("programmeSessions") },
  returns: v.null(),
  handler: async (ctx, args) => { const actor = await getAdmin(ctx); const row = await ctx.db.get(args.id); if (row) await ctx.db.delete(args.id); await writeAudit(ctx, actor, { action: "delete", entityType: "programmeSession", entityId: args.id, summary: `Deleted ${row?.title ?? "session"}` }); return null },
})

export const replaceWithCurrentFlow = internalMutation({
  args: {},
  returns: v.object({ days: v.number(), sessions: v.number() }),
  handler: async (ctx) => {
    const [existingDays, existingSessions] = await Promise.all([
      ctx.db.query("programmeDays").collect(),
      ctx.db.query("programmeSessions").collect(),
    ])
    await Promise.all([
      ...existingSessions.map((item) => ctx.db.delete(item._id)),
      ...existingDays.map((item) => ctx.db.delete(item._id)),
    ])
    const updatedAt = Date.now()
    for (const day of programmeDays) await ctx.db.insert("programmeDays", { ...day, status:"published", updatedAt })
    for (const session of programmeSessions) await ctx.db.insert("programmeSessions", { ...session, status:"published", updatedAt })
    const programmeHero = await ctx.db
      .query("cmsEntries")
      .withIndex("by_category_and_order", (q) => q.eq("category", "pageCopy"))
      .filter((q) => q.eq(q.field("slug"), "programme"))
      .unique()
    if (programmeHero) {
      await ctx.db.patch(programmeHero._id, {
        eyebrow: "9–12 December 2026",
        title: "Four days. One shared road forward.",
        summary: "From internal preparation and public testimony to institutional action, the Paris Declaration, and an interfaith pilgrimage of remembrance.",
        updatedAt,
      })
    }
    return { days:programmeDays.length, sessions:programmeSessions.length }
  },
})
