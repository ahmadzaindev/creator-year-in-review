// Narrative generation for Creator Year in Review.
//
// Primary path: Netlify AI Gateway. Netlify injects OPENAI_API_KEY +
// OPENAI_BASE_URL at runtime, so `new OpenAI()` works with zero credential
// config and calls route through the gateway (no provider account needed).
//
// Fallback path: a deterministic template narrative built from the creator's
// real numbers. Used when the gateway env is absent (local dev) or the call
// fails. The fallback never pretends to be AI output — responses carry
// source: "ai-gateway" | "template" and the UI labels it honestly.

const MODEL = process.env.AI_MODEL || "gpt-4o-mini";

function gatewayAvailable() {
  return Boolean(process.env.OPENAI_BASE_URL || process.env.NETLIFY_AI_GATEWAY_BASE_URL || process.env.NETLIFY_AI_GATEWAY_URL);
}

function fmt(n, lang) {
  return new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US").format(Math.round(Number(n) || 0));
}

function growthPct(data) {
  const start = Number(data.subsStart) || 0;
  const end = Number(data.subsEnd) || 0;
  if (start <= 0) return null;
  return ((end - start) / start) * 100;
}

export function templateNarrative(data, lang = "id") {
  const pct = growthPct(data);
  const gained = (Number(data.subsEnd) || 0) - (Number(data.subsStart) || 0);
  const views = Number(data.totalViews) || 0;
  const hours = Number(data.watchHours) || 0;
  const videos = Number(data.videosPublished) || 0;
  const perVideo = videos > 0 ? Math.round(views / videos) : 0;

  if (lang === "en") {
    const growthLine = pct === null
      ? `${data.channelName} grew to ${fmt(data.subsEnd, lang)} subscribers this year`
      : `${data.channelName} grew ${pct >= 0 ? "by" : "by"} ${Math.abs(pct).toFixed(0)}% — from ${fmt(data.subsStart, lang)} to ${fmt(data.subsEnd, lang)} subscribers (${gained >= 0 ? "+" : ""}${fmt(gained, lang)} new people who chose to stay)`;
    const lines = [
      `${growthLine}. Across ${fmt(videos, lang)} videos, the channel collected ${fmt(views, lang)} views and ${fmt(hours, lang)} watch hours${perVideo ? ` — about ${fmt(perVideo, lang)} views per video on average` : ""}.`,
      data.topVideo ? `The standout was "${data.topVideo}"${data.topVideoViews ? ` with ${fmt(data.topVideoViews, lang)} views` : ""} — proof that one honest story can travel further than a month of uploads.` : `The year's lesson: consistency beat intensity. Every upload added a brick.`,
      data.hardestMoment ? `It was not all smooth: ${data.hardestMoment}. The channel kept publishing anyway — and that is exactly why the numbers moved.` : `There were quiet weeks and slow uploads, but the channel kept showing up. That is exactly why the numbers moved.`,
    ];
    const goals = [
      data.nextTarget ? `Reach the stated goal: ${data.nextTarget}.` : `Set one clear subscriber goal and post it publicly for accountability.`,
      perVideo ? `Beat this year's average of ${fmt(perVideo, lang)} views per video by doubling down on the format of the top video.` : `Find the one format viewers finish, then repeat it weekly.`,
      `Turn watch hours into community: reply to every comment within a day and pin one question per video.`,
    ];
    return { text: lines.join("\n\n"), goals, source: "template" };
  }

  const growthLine = pct === null
    ? `${data.channelName} tumbuh menjadi ${fmt(data.subsEnd, lang)} subscriber tahun ini`
    : `${data.channelName} tumbuh ${Math.abs(pct).toFixed(0)}% — dari ${fmt(data.subsStart, lang)} menjadi ${fmt(data.subsEnd, lang)} subscriber (${gained >= 0 ? "+" : ""}${fmt(gained, lang)} orang baru yang memilih bertahan)`;
  const lines = [
    `${growthLine}. Dari ${fmt(videos, lang)} video yang terbit, channel ini mengumpulkan ${fmt(views, lang)} views dan ${fmt(hours, lang)} jam tayang${perVideo ? ` — rata-rata ${fmt(perVideo, lang)} views per video` : ""}.`,
    data.topVideo ? `Bintang tahun ini: "${data.topVideo}"${data.topVideoViews ? ` dengan ${fmt(data.topVideoViews, lang)} views` : ""} — bukti satu cerita jujur bisa berjalan lebih jauh daripada sebulan unggahan.` : `Pelajaran tahun ini: konsistensi mengalahkan intensitas. Setiap unggahan menambah satu bata.`,
    data.hardestMoment ? `Tidak semuanya mulus: ${data.hardestMoment}. Channel ini tetap terbit — dan justru karena itu angkanya bergerak.` : `Ada pekan sepi dan unggahan yang lambat, tetapi channel ini tetap hadir. Justru karena itu angkanya bergerak.`,
  ];
  const goals = [
    data.nextTarget ? `Capai target yang dinyatakan: ${data.nextTarget}.` : `Tetapkan satu target subscriber yang jelas dan umumkan untuk akuntabilitas.`,
    perVideo ? `Lampaui rata-rata tahun ini (${fmt(perVideo, lang)} views/video) dengan menggandakan format video terlaris.` : `Temukan satu format yang ditonton sampai habis, lalu ulangi tiap pekan.`,
    `Ubah jam tayang jadi komunitas: balas setiap komentar dalam sehari dan sematkan satu pertanyaan per video.`,
  ];
  return { text: lines.join("\n\n"), goals, source: "template" };
}

export async function generateNarrative(data, lang = "id") {
  if (!gatewayAvailable()) return templateNarrative(data, lang);
  try {
    const { default: OpenAI } = await import("openai");
    const client = new OpenAI(); // reads injected OPENAI_API_KEY + OPENAI_BASE_URL (Netlify AI Gateway)
    const langName = lang === "en" ? "English" : "Bahasa Indonesia";
    const prompt = [
      `Write a warm, honest year-in-review narrative for a video creator, in ${langName}.`,
      `Use ONLY these real numbers — never invent statistics:`,
      JSON.stringify(data),
      `Structure: (1) one paragraph on growth and total impact, (2) one paragraph on the standout video and what it proves, (3) one paragraph acknowledging the hardest moment and the perseverance it shows.`,
      `Then list exactly 3 concrete, measurable goals for next year, each starting with "- ".`,
      `Tone: proud but grounded, like a year-end letter to loyal viewers. No hype words like "viral" unless the numbers justify it. Keep it under 220 words.`,
    ].join("\n");
    const res = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 600,
    });
    const raw = res.choices?.[0]?.message?.content?.trim();
    if (!raw) return templateNarrative(data, lang);
    const goalLines = raw.split("\n").filter((l) => l.trim().startsWith("- "));
    const text = raw.split("\n").filter((l) => !l.trim().startsWith("- ")).join("\n").trim();
    const goals = goalLines.map((l) => l.trim().replace(/^- /, "")).slice(0, 3);
    return { text, goals: goals.length ? goals : templateNarrative(data, lang).goals, source: "ai-gateway" };
  } catch {
    return templateNarrative(data, lang);
  }
}
