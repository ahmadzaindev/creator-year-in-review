# Creator Year in Review

Turn a creator's yearly channel statistics into a shareable public recap:
a screenshot-ready 4:5 card (growth %, headline stats, SVG subscriber-growth
chart, top-video highlight), a narrative written from the creator's real
numbers, and three concrete goals for next year.

Built for **Netlify Unwrapped Track 2 — Year in Review**.

## Netlify primitives (core features, not decorations)

- **Netlify Database** (`@netlify/database`) — every recap is stored in the
  `recaps` table (see `netlify/database/migrations/`) and served on its
  public page at `/r/<slug>`. Provisioned automatically on deploy.
- **Netlify AI Gateway** — the narrative + goals are generated through the
  OpenAI SDK with gateway-injected credentials (`new OpenAI()` reads
  `OPENAI_API_KEY` + `OPENAI_BASE_URL`; no provider account or stored key).
  Model overridable via `AI_MODEL` (default `gpt-4o-mini`). When the gateway
  is unavailable (local dev), a deterministic template narrative built from
  the same real numbers is used and honestly labeled in the UI.

## Run locally

```bash
npm install
npm run dev     # http://localhost:4173 (JSON storage fallback, template narrative)
npm test        # end-to-end flow test (14 checks)
```

Local dev mirrors Netlify routing (`/r/<slug>`, `/api/*`) via `dev-server.mjs`
and runs the real function handlers. Set `RECAP_STORE=json` to force the JSON
fallback; on Netlify the same code uses Database + AI Gateway automatically.

## Deploy

No environment variables are required. Deploy with the Netlify CLI
(`netlify init` → `netlify deploy --prod`) or by connecting the Git repo.
Do **not** set your own `OPENAI_API_KEY` — that disables AI Gateway routing.
See `SUBMIT.md` for the full submission checklist.

## Structure

```
public/            index.html (form + live preview), r.html (public recap),
                   shared.js (card/chart/i18n), app.js, recap.js, styles.css
netlify/functions/ create-recap, get-recap, ai-narrative
netlify/database/  migrations/20261211000000_create_recaps.sql
lib/               store.mjs (Database + JSON fallback), narrative.mjs (AI Gateway + template)
dev-server.mjs     local routing mirror
test-flow.mjs      end-to-end tests
```
