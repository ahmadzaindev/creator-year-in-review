-- Creator Year in Review: recap storage (Netlify Database)
CREATE TABLE IF NOT EXISTS recaps (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  channel_name TEXT NOT NULL,
  platform TEXT NOT NULL,
  data_json JSONB NOT NULL,
  narrative TEXT NOT NULL DEFAULT '',
  narrative_source TEXT NOT NULL DEFAULT 'template',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS recaps_slug_idx ON recaps (slug);
