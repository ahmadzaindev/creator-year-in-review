// Creator Year in Review — shared rendering helpers (card, chart, i18n).

window.CYIR = (() => {
  const STRINGS = {
    id: {
      brandSub: "Rekap Tahunan Kreator",
      eyebrow: "Year in Review · 2026",
      heroTitle: "Satu tahun perjuangan,<br><em>satu kartu untuk dibagikan.</em>",
      heroText: "Masukkan statistik channel-mu tahun ini. Kami menyimpannya, menulis narasi rekapnya, dan memberimu halaman publik berisi kartu 4:5 yang siap dibagikan ke penontonmu.",
      badgeFree: "Gratis · tanpa daftar",
      formTitle: "Statistik channel-mu",
      formSub: "Isi angka aslinya — narasi hanya memakai angka yang kamu berikan.",
      fChannel: "Nama channel *",
      fPlatform: "Platform",
      fYear: "Tahun rekap",
      fSubsStart: "Subscriber awal tahun",
      fSubsEnd: "Subscriber akhir tahun",
      fViews: "Total views",
      fHours: "Jam tayang",
      fVideos: "Video terbit",
      fMonthly: "Subscriber per bulan (opsional — untuk grafik)",
      fTopVideo: "Video terlaris tahun ini",
      fTopViews: "Views video terlaris",
      fHardest: "Momen tersulit tahun ini",
      fTarget: "Target tahun depan",
      btnCreate: "Buat Rekap Saya",
      btnExample: "Isi Contoh",
      btnCreating: "Membuat rekap…",
      privacy: "Rekap yang kamu buat bersifat publik di tautannya (siapa pun yang punya tautan bisa melihat). Jangan masukkan data pribadi sensitif.",
      previewNote: "Pratinjau langsung — kartu finalmu akan tampil di halaman publiknya.",
      footTech: "Disimpan di Netlify Database · Narasi via Netlify AI Gateway",
      cardKicker: "Year in Review",
      statSubs: "Subscriber",
      statViews: "Total Views",
      statHours: "Jam Tayang",
      chartTitle: "Pertumbuhan subscriber",
      topLabel: "Video Terlaris",
      viewsWord: "views",
      targetLabel: "Target tahun depan",
      growthUp: (pct, gained) => `▲ ${pct}% · +${gained} subscriber baru`,
      growthDown: (pct, gained) => `▼ ${pct}% · ${gained} subscriber`,
      growthFlat: (gained) => `${gained >= 0 ? "+" : ""}${gained} subscriber tahun ini`,
      yourChannel: "Channel Kamu",
      errChannel: "Nama channel wajib diisi.",
      errGeneric: "Gagal membuat rekap. Coba lagi sebentar lagi.",
      storyTitle: "Cerita tahun ini",
      goalsTitle: "Tiga target tahun depan",
      sourceAi: "Narasi ditulis Netlify AI Gateway dari angka aslimu",
      sourceTemplate: "Narasi dibuat dari angka aslimu",
      shareCopy: "Salin Tautan",
      shareCopied: "Tautan tersalin",
      shareX: "Bagikan ke X",
      shareWa: "Bagikan ke WhatsApp",
      shareText: (name, year) => `Rekap ${year} ${name} sudah jadi — satu tahun perjuangan dalam satu kartu:`,
      makeYours: "Buat rekap tahunanmu sendiri →",
      notFound: "Rekap tidak ditemukan. Tautannya mungkin salah atau rekapnya belum dibuat.",
      loading: "Memuat rekap…",
      months: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
    },
    en: {
      brandSub: "Creator Year in Review",
      eyebrow: "Year in Review · 2026",
      heroTitle: "One year of showing up,<br><em>one card worth sharing.</em>",
      heroText: "Enter your channel stats for this year. We store them, write your recap narrative, and give you a public page with a 4:5 card ready to share with your audience.",
      badgeFree: "Free · no sign-up",
      formTitle: "Your channel stats",
      formSub: "Use your real numbers — the narrative only uses what you provide.",
      fChannel: "Channel name *",
      fPlatform: "Platform",
      fYear: "Recap year",
      fSubsStart: "Subscribers at year start",
      fSubsEnd: "Subscribers at year end",
      fViews: "Total views",
      fHours: "Watch hours",
      fVideos: "Videos published",
      fMonthly: "Subscribers per month (optional — powers the chart)",
      fTopVideo: "Top video this year",
      fTopViews: "Top video views",
      fHardest: "Hardest moment this year",
      fTarget: "Next year's target",
      btnCreate: "Create My Recap",
      btnExample: "Fill Example",
      btnCreating: "Creating recap…",
      privacy: "Your recap is public at its link (anyone with the link can view it). Do not enter sensitive personal data.",
      previewNote: "Live preview — your final card lives on its public page.",
      footTech: "Stored in Netlify Database · Narrative via Netlify AI Gateway",
      cardKicker: "Year in Review",
      statSubs: "Subscribers",
      statViews: "Total Views",
      statHours: "Watch Hours",
      chartTitle: "Subscriber growth",
      topLabel: "Top Video",
      viewsWord: "views",
      targetLabel: "Next year's target",
      growthUp: (pct, gained) => `▲ ${pct}% · +${gained} new subscribers`,
      growthDown: (pct, gained) => `▼ ${pct}% · ${gained} subscribers`,
      growthFlat: (gained) => `${gained >= 0 ? "+" : ""}${gained} subscribers this year`,
      yourChannel: "Your Channel",
      errChannel: "Channel name is required.",
      errGeneric: "Could not create the recap. Please try again shortly.",
      storyTitle: "The story of this year",
      goalsTitle: "Three goals for next year",
      sourceAi: "Narrative written by Netlify AI Gateway from your real numbers",
      sourceTemplate: "Narrative built from your real numbers",
      shareCopy: "Copy Link",
      shareCopied: "Link copied",
      shareX: "Share on X",
      shareWa: "Share on WhatsApp",
      shareText: (name, year) => `${name}'s ${year} recap is here — one year of showing up, in one card:`,
      makeYours: "Create your own year in review →",
      notFound: "Recap not found. The link may be wrong, or the recap has not been created yet.",
      loading: "Loading recap…",
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    },
  };

  let lang = localStorage.getItem("cyir-lang") || "id";
  const t = () => STRINGS[lang];

  function setLang(next) {
    lang = next === "en" ? "en" : "id";
    localStorage.setItem("cyir-lang", lang);
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (t()[key]) el.textContent = t()[key];
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (t()[key]) el.innerHTML = t()[key];
    });
    const idBtn = document.getElementById("langId");
    const enBtn = document.getElementById("langEn");
    if (idBtn) idBtn.classList.toggle("active", lang === "id");
    if (enBtn) enBtn.classList.toggle("active", lang === "en");
  }

  function fmt(n) {
    return new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US").format(Math.round(Number(n) || 0));
  }

  function compact(n) {
    const v = Number(n) || 0;
    const abs = Math.abs(v);
    if (lang === "en") {
      if (abs >= 1_000_000) return (v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1) + "M";
      if (abs >= 10_000) return (v / 1_000).toFixed(v % 1_000 === 0 ? 0 : 1) + "K";
      return fmt(v);
    }
    if (abs >= 1_000_000) return (v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1) + " jt";
    if (abs >= 10_000) return (v / 1_000).toFixed(v % 1_000 === 0 ? 0 : 1) + " rb";
    return fmt(v);
  }

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // Monthly series: use provided months; otherwise interpolate start→end with
  // a gentle ease so the chart still tells the year's story honestly (it is
  // derived from the two real endpoints the creator entered).
  function series(data) {
    const m = Array.isArray(data.monthlySubs) ? data.monthlySubs.map(Number) : [];
    const filled = m.filter((v) => v > 0);
    if (filled.length >= 3) {
      const out = [];
      let last = Number(data.subsStart) || filled[0];
      for (let i = 0; i < 12; i++) {
        if (m[i] > 0) last = m[i];
        out.push(last);
      }
      return out;
    }
    const start = Number(data.subsStart) || 0;
    const end = Number(data.subsEnd) || start;
    return Array.from({ length: 12 }, (_, i) => {
      const p = i / 11;
      const eased = p * p * (3 - 2 * p);
      return Math.round(start + (end - start) * eased);
    });
  }

  function chartSvg(data) {
    const pts = series(data);
    const W = 440, H = 120, PAD = 8;
    const min = Math.min(...pts), max = Math.max(...pts);
    const span = max - min || 1;
    const x = (i) => PAD + (i / 11) * (W - PAD * 2);
    const y = (v) => H - 14 - ((v - min) / span) * (H - 30);
    const line = pts.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    const area = `${line} L${x(11).toFixed(1)},${H - 4} L${x(0).toFixed(1)},${H - 4} Z`;
    const dots = pts.map((v, i) => (i === 11 ? `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#e8c87e"/>` : "")).join("");
    const labels = t().months.map((m, i) => (i % 3 === 0 || i === 11 ? `<text x="${x(i)}" y="${H - 1}" font-size="9" fill="#6f6c60" text-anchor="middle">${m}</text>` : "")).join("");
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t().chartTitle)}">
      <path d="${area}" fill="rgba(212,169,78,0.16)"/>
      <path d="${line}" fill="none" stroke="#d4a94e" stroke-width="2.5" stroke-linecap="round"/>
      ${dots}${labels}
    </svg>`;
  }

  function growthLine(data) {
    const start = Number(data.subsStart) || 0;
    const end = Number(data.subsEnd) || 0;
    const gained = end - start;
    if (start > 0) {
      const pct = Math.abs(((end - start) / start) * 100).toFixed(0);
      return gained >= 0
        ? { text: t().growthUp(pct, fmt(gained)), cls: "" }
        : { text: t().growthDown(pct, fmt(gained)), cls: "down" };
    }
    return { text: t().growthFlat(fmt(gained)), cls: gained < 0 ? "down" : "" };
  }

  function renderCard(el, data) {
    const g = growthLine(data);
    el.innerHTML = `
      <div class="card-top">
        <div>
          <div class="card-year">${esc(data.year || new Date().getFullYear())}</div>
          <div class="card-kicker">${esc(t().cardKicker)}</div>
        </div>
        <span class="card-platform">${esc(data.platform || "YouTube")}</span>
      </div>
      <div class="card-channel">${esc(data.channelName || t().yourChannel)}</div>
      <div class="card-growth ${g.cls}">${esc(g.text)}</div>
      <div class="card-stats">
        <div class="stat"><div class="v" data-count="${Number(data.subsEnd) || 0}">${compact(data.subsEnd)}</div><div class="k">${esc(t().statSubs)}</div></div>
        <div class="stat"><div class="v" data-count="${Number(data.totalViews) || 0}">${compact(data.totalViews)}</div><div class="k">${esc(t().statViews)}</div></div>
        <div class="stat"><div class="v" data-count="${Number(data.watchHours) || 0}">${compact(data.watchHours)}</div><div class="k">${esc(t().statHours)}</div></div>
      </div>
      <div class="chart-box">
        <div class="chart-title">${esc(t().chartTitle)}</div>
        ${chartSvg(data)}
      </div>
      ${data.topVideo ? `<div class="card-highlight">
        <div class="h-label">${esc(t().topLabel)}</div>
        <div class="h-title">${esc(data.topVideo)}</div>
        ${Number(data.topVideoViews) ? `<div class="h-views">${fmt(data.topVideoViews)} ${esc(t().viewsWord)}</div>` : ""}
      </div>` : ""}
      <div class="card-foot">
        <div class="card-target">${data.nextTarget ? `${esc(t().targetLabel)}<strong>${esc(data.nextTarget)}</strong>` : ""}</div>
        <div class="card-brand">Creator<br>Year in Review</div>
      </div>`;
  }

  function countUp(el) {
    el.querySelectorAll("[data-count]").forEach((node) => {
      const target = Number(node.getAttribute("data-count")) || 0;
      if (!target) return;
      const dur = 900;
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        node.textContent = compact(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  return { STRINGS, t, setLang, get lang() { return lang; }, fmt, compact, esc, renderCard, countUp };
})();
