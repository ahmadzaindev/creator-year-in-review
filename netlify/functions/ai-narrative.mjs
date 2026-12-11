// POST /api/ai-narrative — preview the narrative for a set of stats without
// saving anything. Powered by Netlify AI Gateway (template fallback when the
// gateway env is absent, e.g. local dev).

import { generateNarrative } from "../../lib/narrative.mjs";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  const lang = input.lang === "en" ? "en" : "id";
  const result = await generateNarrative(input.data || input, lang);
  return json(result);
};
