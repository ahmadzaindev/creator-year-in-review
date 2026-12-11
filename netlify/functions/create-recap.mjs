// POST /api/create-recap — validate creator stats, generate the narrative
// (Netlify AI Gateway with template fallback), store in Netlify Database,
// and return the public recap slug.

import { saveRecap, slugExists } from "../../lib/store.mjs";
import { generateNarrative } from "../../lib/narrative.mjs";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function slugify(name) {
  const base = String(name || "creator")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40) || "creator";
  return base;
}

async function uniqueSlug(name) {
  const base = slugify(name);
  if (!(await slugExists(base))) return base;
  for (let i = 2; i < 100; i++) {
    const candidate = `${base}-${i}`;
    if (!(await slugExists(candidate))) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

function num(v) {
  const n = Number(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const channelName = String(input.channelName || "").trim().slice(0, 80);
  if (!channelName) return json({ error: "channelName is required" }, 400);

  const monthly = Array.isArray(input.monthlySubs)
    ? input.monthlySubs.slice(0, 12).map(num)
    : [];

  const data = {
    channelName,
    platform: String(input.platform || "YouTube").trim().slice(0, 30),
    year: num(input.year) || new Date().getFullYear(),
    subsStart: num(input.subsStart),
    subsEnd: num(input.subsEnd),
    totalViews: num(input.totalViews),
    watchHours: num(input.watchHours),
    videosPublished: num(input.videosPublished),
    topVideo: String(input.topVideo || "").trim().slice(0, 140),
    topVideoViews: num(input.topVideoViews),
    hardestMoment: String(input.hardestMoment || "").trim().slice(0, 280),
    nextTarget: String(input.nextTarget || "").trim().slice(0, 140),
    monthlySubs: monthly,
  };
  const lang = input.lang === "en" ? "en" : "id";

  const narrative = await generateNarrative(data, lang);
  const slug = await uniqueSlug(channelName);

  const recap = {
    slug,
    channelName,
    platform: data.platform,
    data,
    narrative: narrative.text,
    narrativeSource: narrative.source,
    goals: narrative.goals,
  };
  // Goals ride inside data_json so the public page can render them.
  recap.data = { ...data, goals: narrative.goals, lang };

  const { backend } = await saveRecap(recap);
  return json({ slug, url: `/r/${slug}`, backend, narrativeSource: narrative.source }, 201);
};
