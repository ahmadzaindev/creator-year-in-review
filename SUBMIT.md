# SUBMIT — Creator Year in Review (Netlify Unwrapped Track 2)

Tenggat submit: **Selasa 15 Des 2026, 14:59 WIB** (Senin 14 Des 23:59 PT).
Submit di: https://www.netlify.com/unwrapped/submit

## Judul aplikasi

**Creator Year in Review**

## Deskripsi submit (Bahasa Inggris, ±150 kata — salin apa adanya)

> Creator Year in Review turns a creator's yearly channel statistics into a
> shareable public recap. A creator enters their real numbers — subscribers at
> the start and end of the year, total views, watch hours, videos published,
> monthly subscriber counts, their top video, the hardest moment of the year,
> and next year's target. The app stores the recap in **Netlify Database**
> and generates a warm, honest narrative plus three concrete goals for next
> year through **Netlify AI Gateway**, using only the numbers the creator
> provided. Each recap gets a public page with a screenshot-ready 4:5 card:
> growth percentage, headline stats with count-up animation, an SVG
> subscriber-growth chart, the top-video highlight, and share buttons for X
> and WhatsApp. The interface is bilingual (Bahasa Indonesia / English),
> because the creator who inspired it — a small Indonesian drama channel
> fighting toward its first 1,000 subscribers — deserved a recap in his own
> language. No sign-up, no fake numbers: every card tells a true year.

## Tema & primitive (untuk formulir submit)

- **Track:** Track 2
- **Tema:** Year in Review
- **Primitive inti:**
  - **Netlify Database** — menyimpan setiap rekap (`recaps`: slug, channel,
    platform, data JSON, narasi) dan melayani halaman publik `/r/<slug>`.
    Migrasi: `netlify/database/migrations/20261211000000_create_recaps.sql`.
  - **Netlify AI Gateway** — menulis narasi rekap + 3 target dari angka asli
    kreator lewat OpenAI SDK dengan kredensial terinjeksi
    (`OPENAI_API_KEY` + `OPENAI_BASE_URL`), model dapat diganti via env
    `AI_MODEL` (default `gpt-4o-mini`). Bila gateway tidak tersedia, aplikasi
    memakai narasi template deterministik dari angka yang sama dan melabelinya
    jujur di halaman ("Narasi dibuat dari angka aslimu").

## Langkah deploy persis (tangan Ahmad, ±10 menit)

1. **Buat akun Netlify gratis** di https://app.netlify.com/signup — bisa
   "Sign up with GitHub" memakai akun GitHub `ahmadzaindev`. Buat team pada
   **credit-based free plan** (bawaan untuk akun baru; Database & AI Gateway
   berjalan di plan ini).
2. **Unggah kode ke GitHub** (agen menyiapkan repo lokal; Ahmad membuat repo
   kosong `creator-year-in-review` di github.com/new lalu agen mendorong
   kode), **atau** pakai Netlify CLI:
   `npm i -g netlify-cli` → `netlify login` → di folder proyek:
   `netlify init` (buat site baru) → `netlify deploy --prod`.
3. **Tidak ada env yang wajib diisi.** Netlify Database ter-provisioning
   otomatis karena `@netlify/database` ada di `package.json`, dan migrasi
   `recaps` diterapkan saat deploy. AI Gateway menginjeksi kredensialnya
   sendiri — **jangan** mengisi `OPENAI_API_KEY` manual (itu menonaktifkan
   routing gateway). Opsional: env `AI_MODEL` untuk mengganti model.
4. **Uji live:** buka URL site → klik "Isi Contoh" → "Buat Rekap Saya" →
   pastikan halaman `/r/layar-hati` tampil dengan kartu + narasi. Cek label
   narasi: bila bertuliskan "Narasi ditulis Netlify AI Gateway…", gateway
   aktif. Bila labelnya versi template, periksa AI Features team menyala
   (Team settings → AI) lalu deploy ulang **sebelum** submit.
5. **Submit** di https://www.netlify.com/unwrapped/submit sebelum
   **15 Des 2026 14:59 WIB**: URL live, Track 2 + tema Year in Review,
   primitive (Database + AI Gateway), team slug, nama + email Ahmad.
6. **Setelah submit: JANGAN deploy produksi baru** sampai pemenang diumumkan
   18 Des 2026 (aturan lomba). Aplikasi harus tetap publik & gratis s.d.
   31 Des 2026.

## Catatan jujur

- Uji lokal (11 Des 2026): 14/14 tes alur lulus — buat rekap → tersimpan →
  halaman publik → narasi tampil. Di lokal, penyimpanan memakai fallback
  JSON dan narasi memakai template (gateway hanya hidup di runtime Netlify);
  jalur Database + AI Gateway aktif otomatis saat deploy karena paket dan
  env terinjeksi tersedia. Verifikasi label narasi pada langkah 4 di atas
  adalah bukti gateway hidup.
- Aplikasi ini dibuat dengan bantuan AI atas arahan Ahmad (ide, tema, dan
  peninjauan hasil oleh Ahmad) — sesuai aturan AI-assisted Unwrapped.
