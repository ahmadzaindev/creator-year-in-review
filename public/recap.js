// Creator Year in Review — public recap page (/r/<slug>).

const $ = (id) => document.getElementById(id);
let recap = null;

function slugFromPath() {
  const parts = window.location.pathname.split("/").filter(Boolean);
  if (parts[0] === "r" && parts[1]) return decodeURIComponent(parts[1]).toLowerCase();
  return new URLSearchParams(window.location.search).get("slug") || "";
}

function render() {
  if (!recap) return;
  const t = CYIR.t();
  const data = recap.data || {};

  document.title = `${recap.channelName} — ${data.year || ""} Year in Review`;

  const card = $("recapCard");
  card.hidden = false;
  CYIR.renderCard(card, { ...data, channelName: recap.channelName, platform: recap.platform });
  CYIR.countUp(card);

  $("story").hidden = false;
  $("sourceTag").textContent = recap.narrativeSource === "ai-gateway" ? t.sourceAi : t.sourceTemplate;
  $("narrative").innerHTML = String(recap.narrative || "")
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((p) => `<p>${CYIR.esc(p)}</p>`)
    .join("");

  const goals = Array.isArray(data.goals) ? data.goals : [];
  $("goals").innerHTML = goals.map((g, i) => `<li data-n="${i + 1}">${CYIR.esc(g)}</li>`).join("");

  const url = window.location.href;
  const text = t.shareText(recap.channelName, data.year || "");
  $("shareRow").hidden = false;
  $("copyBtn").textContent = t.shareCopy;
  $("shareX").textContent = t.shareX;
  $("shareX").href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  $("shareWa").textContent = t.shareWa;
  $("shareWa").href = `https://wa.me/?text=${encodeURIComponent(text + " " + url)}`;
}

$("copyBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    $("copyBtn").textContent = CYIR.t().shareCopied;
    setTimeout(() => { $("copyBtn").textContent = CYIR.t().shareCopy; }, 1800);
  } catch { /* clipboard unavailable; link remains in address bar */ }
});

$("langId").addEventListener("click", () => { CYIR.setLang("id"); render(); });
$("langEn").addEventListener("click", () => { CYIR.setLang("en"); render(); });

(async () => {
  CYIR.setLang(CYIR.lang);
  $("loadingNote").textContent = CYIR.t().loading;
  const slug = slugFromPath();
  try {
    const res = await fetch(`/api/get-recap?slug=${encodeURIComponent(slug)}`);
    if (!res.ok) throw new Error("not found");
    recap = await res.json();
    // Prefer the language the recap was created in, unless the visitor toggles.
    if (recap.data && recap.data.lang && !localStorage.getItem("cyir-lang")) {
      CYIR.setLang(recap.data.lang);
    }
    $("loadingNote").hidden = true;
    render();
  } catch {
    $("loadingNote").textContent = CYIR.t().notFound;
  }
})();
