import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const lang = v.union(v.literal("te-IN"), v.literal("hi-IN"));

export default defineSchema({
  sessions: defineTable({ formId: v.string(), lang }),
  // One row per accepted or rejected attempt; the latest per field is what the form shows.
  answers: defineTable({
    sessionId: v.id("sessions"),
    field: v.string(),
    transcript: v.string(),
    value: v.optional(v.string()),
    quote: v.optional(v.string()),
    reason: v.optional(v.string()),
    source: v.union(v.literal("voice"), v.literal("typed")),
    confirmed: v.boolean(),
    ms: v.optional(v.number()),
  }).index("by_session_field", ["sessionId", "field"]),
});
