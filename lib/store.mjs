// Storage layer for Creator Year in Review.
//
// Production (Netlify): Netlify Database via @netlify/database — zero-config
// managed Postgres, provisioned automatically because the package is present.
// The `recaps` table is created by netlify/database/migrations/.
//
// Local dev fallback: a JSON file (data/recaps.json) with the exact same
// interface, used when Netlify Database is unavailable (no NETLIFY_DB_URL and
// the package cannot resolve a connection). Set RECAP_STORE=json to force it.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const JSON_PATH = process.env.RECAP_JSON_PATH || join(here, "..", "data", "recaps.json");

let dbPromise = null;

async function getDb() {
  if (process.env.RECAP_STORE === "json") return null;
  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        const { getDatabase } = await import("@netlify/database");
        const db = getDatabase();
        // Probe: a real query proves the connection resolves in this runtime.
        await db.sql`SELECT 1`;
        return db;
      } catch {
        return null; // fall back to JSON (local dev without Netlify runtime)
      }
    })();
  }
  return dbPromise;
}

async function readJsonStore() {
  try {
    return JSON.parse(await readFile(JSON_PATH, "utf8"));
  } catch {
    return { recaps: [] };
  }
}

async function writeJsonStore(store) {
  await mkdir(dirname(JSON_PATH), { recursive: true });
  await writeFile(JSON_PATH, JSON.stringify(store, null, 2));
}

export async function saveRecap(recap) {
  const db = await getDb();
  if (db) {
    await db.sql`
      INSERT INTO recaps (slug, channel_name, platform, data_json, narrative, narrative_source)
      VALUES (${recap.slug}, ${recap.channelName}, ${recap.platform},
              ${JSON.stringify(recap.data)}, ${recap.narrative}, ${recap.narrativeSource})
    `;
    return { backend: "netlify-database" };
  }
  const store = await readJsonStore();
  store.recaps.push({ ...recap, createdAt: new Date().toISOString() });
  await writeJsonStore(store);
  return { backend: "json-fallback" };
}

export async function getRecapBySlug(slug) {
  const db = await getDb();
  if (db) {
    const rows = await db.sql`
      SELECT slug, channel_name, platform, data_json, narrative, narrative_source, created_at
      FROM recaps WHERE slug = ${slug} LIMIT 1
    `;
    if (!rows.length) return null;
    const r = rows[0];
    return {
      slug: r.slug,
      channelName: r.channel_name,
      platform: r.platform,
      data: typeof r.data_json === "string" ? JSON.parse(r.data_json) : r.data_json,
      narrative: r.narrative,
      narrativeSource: r.narrative_source,
      createdAt: r.created_at,
      backend: "netlify-database",
    };
  }
  const store = await readJsonStore();
  const found = store.recaps.find((r) => r.slug === slug);
  return found ? { ...found, backend: "json-fallback" } : null;
}

export async function slugExists(slug) {
  return (await getRecapBySlug(slug)) !== null;
}
