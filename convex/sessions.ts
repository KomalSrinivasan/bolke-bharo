import { v } from "convex/values";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { lang } from "./schema";
import { forms, type FormId } from "./lib/forms";
import { checkValue } from "./lib/checks";
import { language } from "./lib/languages";
import questions from "./lib/questions.json";
import { MINUTE, RateLimiter } from "@convex-dev/rate-limiter";
import { components } from "./_generated/api";

const limiter = new RateLimiter(components.rateLimiter, {
  // ponytail: one global bucket; per-session keys if one demo user starves others
  sarvamCalls: { kind: "token bucket", rate: 60, period: MINUTE, capacity: 20 },
});

export const field = (formId: string, key: string) => {
  const form = forms[formId as FormId];
  const f = form?.fields.find((x) => x.key === key);
  if (!f) throw new Error(`unknown field ${formId}/${key}`);
  return f;
};

export const create = mutation({
  args: { formId: v.string(), lang },
  handler: async (ctx, { formId, lang }) => {
    if (!(formId in forms)) throw new Error("unknown form");
    if (!language(lang)) throw new Error("unsupported language");
    return await ctx.db.insert("sessions", { formId, lang });
  },
});

export const get = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, { sessionId }) => {
    const session = await ctx.db.get("sessions", sessionId);
    if (!session) return null;
    const form = forms[session.formId as FormId];
    const q = (questions as Record<string, Record<string, string>>)[session.lang] ?? questions["en-IN"];
    const fields = await Promise.all(
      form.fields.map(async (f) => {
        // ponytail: scans this field's attempts newest-first; fine for tens of retries per field
        const attempts = await ctx.db
          .query("answers")
          .withIndex("by_session_field", (q) => q.eq("sessionId", sessionId).eq("field", f.key))
          .order("desc")
          .take(20);
        const answer = attempts.find((a) => a.value) ?? null;
        const rejected = attempts[0] && !attempts[0].value ? attempts[0] : null;
        return { ...f, ask: q[f.key] ?? f.key, answer, rejected };
      }),
    );
    return { session, title: form.title, image: form.image, fields, confirmPhrase: q._confirm, voice: !!language(session.lang)?.voice };
  },
});

/** Typed fallback: same checks as voice, so typed values obey the same rules. */
export const typeAnswer = mutation({
  args: { sessionId: v.id("sessions"), field: v.string(), text: v.string() },
  handler: async (ctx, { sessionId, field: key, text }) => {
    const session = await ctx.db.get("sessions", sessionId);
    if (!session) throw new Error("no session");
    const r = checkValue(field(session.formId, key).kind, text);
    await ctx.db.insert("answers", {
      sessionId, field: key, transcript: text, source: "typed", confirmed: false,
      ...(r.ok ? { value: r.value, quote: text } : { reason: r.reason }),
    });
  },
});

export const confirm = mutation({
  args: { sessionId: v.id("sessions"), field: v.string() },
  handler: async (ctx, { sessionId, field: key }) => {
    const attempts = await ctx.db
      .query("answers")
      .withIndex("by_session_field", (q) => q.eq("sessionId", sessionId).eq("field", key))
      .order("desc")
      .take(20);
    const latest = attempts.find((a) => a.value);
    if (latest) await ctx.db.patch("answers", latest._id, { confirmed: true });
  },
});

export const record = internalMutation({
  args: {
    sessionId: v.id("sessions"), field: v.string(), transcript: v.string(),
    value: v.optional(v.string()), quote: v.optional(v.string()), reason: v.optional(v.string()), ms: v.number(),
  },
  handler: async (ctx, a) => {
    await ctx.db.insert("answers", { ...a, source: "voice", confirmed: false });
  },
});

export const takeCall = internalMutation({
  args: {},
  handler: async (ctx) => {
    const { ok } = await limiter.limit(ctx, "sarvamCalls");
    return ok;
  },
});

export const sessionForVoice = internalQuery({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, { sessionId }) => await ctx.db.get("sessions", sessionId),
});
