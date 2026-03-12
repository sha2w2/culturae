import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-2a7894ba/health", (c) => {
  return c.json({ status: "ok" });
});

// ─── Fusion Ratings API ───

// Get ratings for a specific fusion
app.get("/make-server-2a7894ba/ratings/:fusionId", async (c) => {
  try {
    const fusionId = c.req.param("fusionId");
    const data = await kv.get(`fusion-ratings:${fusionId}`);
    if (!data) {
      return c.json({ ratings: { ewww: 0, risky: 0, intriguing: 0, inspired: 0, revolutionary: 0 }, total: 0 });
    }
    return c.json(data);
  } catch (error) {
    console.log(`Error fetching ratings: ${error}`);
    return c.json({ error: `Failed to fetch ratings: ${error}` }, 500);
  }
});

// Get all community ratings (for gallery)
app.get("/make-server-2a7894ba/ratings", async (c) => {
  try {
    const data = await kv.getByPrefix("fusion-ratings:");
    const ratingsMap: Record<string, any> = {};
    if (Array.isArray(data)) {
      for (const entry of data) {
        if (entry && entry.key && entry.value) {
          const fusionId = entry.key.replace("fusion-ratings:", "");
          ratingsMap[fusionId] = entry.value;
        }
      }
    }
    return c.json({ ratings: ratingsMap, live: true });
  } catch (error) {
    console.log(`Error fetching all ratings: ${error}`);
    return c.json({ ratings: {}, live: false, error: `${error}` }, 200);
  }
});

// Submit a rating
app.post("/make-server-2a7894ba/ratings", async (c) => {
  try {
    const body = await c.req.json();
    const { fusionId, ratingTier, previousTier } = body;
    if (!fusionId || !ratingTier) {
      return c.json({ error: "Missing fusionId or ratingTier" }, 400);
    }

    const key = `fusion-ratings:${fusionId}`;
    const existing = await kv.get(key) as any;
    const ratings = existing?.ratings || { ewww: 0, risky: 0, intriguing: 0, inspired: 0, revolutionary: 0 };

    // Decrement previous rating if switching
    if (previousTier && previousTier in ratings) {
      ratings[previousTier] = Math.max(0, (ratings[previousTier] || 0) - 1);
    }

    // Increment new rating
    if (ratingTier in ratings) {
      ratings[ratingTier] = (ratings[ratingTier] || 0) + 1;
    }

    const total = Object.values(ratings).reduce((s: number, v: any) => s + (v as number), 0);
    await kv.set(key, { ratings, total });

    return c.json({ ratings, total, success: true });
  } catch (error) {
    console.log(`Error submitting rating: ${error}`);
    return c.json({ error: `Failed to submit rating: ${error}` }, 500);
  }
});

Deno.serve(app.fetch);