// Creator Year in Review — form page: live preview + create recap.

const $ = (id) => document.getElementById(id);
const form = $("recapForm");
const preview = $("previewCard");
const errorBox = $("formError");
const submitBtn = $("submitBtn");

// Build the 12 monthly inputs.
const monthsBox = $("months");
CYIR.t().months.forEach((m, i) => {
  const wrap = document.createElement("div");
  wrap.className = "m";
  wrap.innerHTML = `<label for="m${i}">${m}</label><input id="m${i}" type="number" min="0" inputmode="numeric">`;
  monthsBox.appendChild(wrap);
});

function collect() {
  const monthlySubs = Array.from({ length: 12 }, (_, i) => Number($("m" + i).value) || 0);
  return {
    channelName: $("channelName").value.trim(),
    platform: $("platform").value,
    year: Number($("year").value) || new Date().getFullYear(),
    subsStart: Number($("subsStart").value) || 0,
    subsEnd: Number($("subsEnd").value) || 0,
    totalViews: Number($("totalViews").value) || 0,
    watchHours: Number($("watchHours").value) || 0,
    videosPublished: Number($("videosPublished").value) || 0,
    monthlySubs,
    topVideo: $("topVideo").value.trim(),
    topVideoViews: Number($("topVideoViews").value) || 0,
    hardestMoment: $("hardestMoment").value.trim(),
    nextTarget: $("nextTarget").value.trim(),
    lang: CYIR.lang,
  };
}

function refreshPreview() {
  CYIR.renderCard(preview, collect());
}

form.addEventListener("input", refreshPreview);

$("exampleBtn").addEventListener("click", () => {
  const ex = {
    channelName: "Layar Hati", platform: "YouTube", year: 2026,
    subsStart: 42, subsEnd: 298, totalViews: 184000, watchHours: 75,
    videosPublished: 146, topVideo: "Menantu Miskin Ep 1 — Dihina di Depan Semua Orang",
    topVideoViews: 48200,
    hardestMoment: "tiga bulan pertama views sepi, hampir berhenti di bulan keempat",
    nextTarget: "1.000 subscriber + monetisasi",
    monthly: [42, 55, 61, 78, 96, 120, 141, 168, 197, 228, 264, 298],
  };
  $("channelName").value = ex.channelName;
  $("platform").value = ex.platform;
  $("year").value = ex.year;
  $("subsStart").value = ex.subsStart;
  $("subsEnd").value = ex.subsEnd;
  $("totalViews").value = ex.totalViews;
  $("watchHours").value = ex.watchHours;
  $("videosPublished").value = ex.videosPublished;
  $("topVideo").value = ex.topVideo;
  $("topVideoViews").value = ex.topVideoViews;
  $("hardestMoment").value = ex.hardestMoment;
  $("nextTarget").value = ex.nextTarget;
  ex.monthly.forEach((v, i) => { $("m" + i).value = v; });
  errorBox.textContent = "";
  refreshPreview();
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = collect();
  if (!data.channelName) {
    errorBox.textContent = CYIR.t().errChannel;
    $("channelName").focus();
    return;
  }
  errorBox.textContent = "";
  submitBtn.disabled = true;
  const original = submitBtn.textContent;
  submitBtn.textContent = CYIR.t().btnCreating;
  try {
    const res = await fetch("/api/create-recap", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.slug) throw new Error(body.error || "failed");
    window.location.href = body.url;
  } catch {
    errorBox.textContent = CYIR.t().errGeneric;
    submitBtn.disabled = false;
    submitBtn.textContent = original;
  }
});

$("langId").addEventListener("click", () => { CYIR.setLang("id"); relabelMonths(); refreshPreview(); });
$("langEn").addEventListener("click", () => { CYIR.setLang("en"); relabelMonths(); refreshPreview(); });

function relabelMonths() {
  CYIR.t().months.forEach((m, i) => {
    const label = document.querySelector(`label[for="m${i}"]`);
    if (label) label.textContent = m;
  });
}

CYIR.setLang(CYIR.lang);
relabelMonths();
refreshPreview();
