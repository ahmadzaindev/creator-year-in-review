// End-to-end local flow test: create recap -> stored -> public page data ->
// narrative present. Runs against dev-server.mjs on a scratch port with the
// JSON storage fallback, so it never touches production data.

import { spawn } from "node:child_process";

const PORT = 4199;
const BASE = `http://localhost:${PORT}`;

const server = spawn("node", ["dev-server.mjs"], {
  env: { ...process.env, PORT: String(PORT), RECAP_STORE: "json", RECAP_JSON_PATH: "data/test-recaps.json" },
  stdio: "pipe",
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
function check(label, ok, extra = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${extra ? " — " + extra : ""}`);
  if (!ok) failures++;
}

try {
  // wait for server
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(BASE + "/"); if (r.ok) break; } catch {}
    await wait(150);
  }

  const home = await fetch(BASE + "/");
  check("home page serves", home.ok && (await home.text()).includes("Creator Year in Review"));

  const payload = {
    channelName: "Layar Hati", platform: "YouTube", year: 2026,
    subsStart: 42, subsEnd: 298, totalViews: 184000, watchHours: 75,
    videosPublished: 146,
    monthlySubs: [42, 55, 61, 78, 96, 120, 141, 168, 197, 228, 264, 298],
    topVideo: "Menantu Miskin Ep 1", topVideoViews: 48200,
    hardestMoment: "tiga bulan pertama views sepi, hampir berhenti",
    nextTarget: "1.000 subscriber + monetisasi", lang: "id",
  };

  const created = await fetch(BASE + "/api/create-recap", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const createdBody = await created.json();
  check("create-recap returns 201 + slug", created.status === 201 && Boolean(createdBody.slug), JSON.stringify(createdBody));
  check("storage backend reported", Boolean(createdBody.backend), createdBody.backend);
  check("narrative source reported", ["ai-gateway", "template"].includes(createdBody.narrativeSource), createdBody.narrativeSource);

  const got = await fetch(`${BASE}/api/get-recap?slug=${createdBody.slug}`);
  const recap = await got.json();
  check("get-recap returns stored recap", got.ok && recap.channelName === "Layar Hati");
  check("narrative stored and non-empty", typeof recap.narrative === "string" && recap.narrative.length > 80, `${(recap.narrative || "").length} chars`);
  check("narrative uses real numbers (298)", (recap.narrative || "").includes("298"));
  check("3 goals stored", Array.isArray(recap.data?.goals) && recap.data.goals.length === 3);
  check("monthly series stored", Array.isArray(recap.data?.monthlySubs) && recap.data.monthlySubs.length === 12);

  const page = await fetch(`${BASE}/r/${createdBody.slug}`);
  check("public page /r/<slug> serves", page.ok && (await page.text()).includes("recapCard"));

  const missing = await fetch(`${BASE}/api/get-recap?slug=tidak-ada-xyz`);
  check("unknown slug returns 404", missing.status === 404);

  const bad = await fetch(BASE + "/api/create-recap", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({}),
  });
  check("empty create returns 400", bad.status === 400);

  const preview = await fetch(BASE + "/api/ai-narrative", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ data: payload, lang: "en" }),
  });
  const previewBody = await preview.json();
  check("ai-narrative preview works (EN)", preview.ok && typeof previewBody.text === "string" && previewBody.text.length > 50, previewBody.source);

  const dup = await fetch(BASE + "/api/create-recap", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const dupBody = await dup.json();
  check("duplicate channel name gets unique slug", dup.ok && dupBody.slug !== createdBody.slug, dupBody.slug);
} finally {
  server.kill();
}

console.log(failures === 0 ? "\nALL TESTS PASSED" : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
