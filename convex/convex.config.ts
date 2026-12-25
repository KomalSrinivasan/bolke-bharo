import rateLimiter from "@convex-dev/rate-limiter/convex.config";
import staticHosting from "@convex-dev/static-hosting/convex.config";
import { defineApp } from "convex/server";
import { v } from "convex/values";

// Keys live in the Convex dashboard, never in the repo. All optional: without a
// Sarvam key the app still runs and answers can be typed.
const app = defineApp({
  httpPrefix: "/api",
  env: {
    SARVAM_API_KEY: v.optional(v.string()),
  },
});

// Serves the built site at https://<deployment>.convex.site.
app.use(staticHosting, { httpPrefix: "/" });
// Caps paid Sarvam calls so a public demo cannot drain credits.
app.use(rateLimiter);

export default app;
