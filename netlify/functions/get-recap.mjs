// GET /api/get-recap?slug=<slug> — return a stored recap for the public page.

import { getRecapBySlug } from "../../lib/store.mjs";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export default async (req) => {
  const url = new URL(req.url);
  const slug = (url.searchParams.get("slug") || "").trim().toLowerCase();
  if (!slug) return json({ error: "slug is required" }, 400);

  const recap = await getRecapBySlug(slug);
  if (!recap) return json({ error: "Recap not found" }, 404);

  return json({
    slug: recap.slug,
    channelName: recap.channelName,
    platform: recap.platform,
    data: recap.data,
    narrative: recap.narrative,
    narrativeSource: recap.narrativeSource,
    createdAt: recap.createdAt,
  });
};
