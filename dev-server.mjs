// Local dev server — mirrors Netlify routing for testing without the CLI.
// Serves public/, maps /r/<slug> to r.html, and runs the real function
// handlers from netlify/functions/ (storage falls back to data/recaps.json
// locally; on Netlify the same code uses Netlify Database + AI Gateway).

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const pub = join(root, "public");
const PORT = Number(process.env.PORT) || 4173;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

const handlers = {};
async function handler(name) {
  if (!handlers[name]) {
    const mod = await import(`./netlify/functions/${name}.mjs`);
    handlers[name] = mod.default;
  }
  return handlers[name];
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const path = url.pathname;

    if (path.startsWith("/api/")) {
      const name = path.slice(5);
      if (!["create-recap", "get-recap", "ai-narrative"].includes(name)) {
        res.writeHead(404, { "content-type": "application/json" });
        return res.end(JSON.stringify({ error: "unknown api route" }));
      }
      const body = req.method === "POST" ? await readBody(req) : undefined;
      const fn = await handler(name);
      const request = new Request(`http://localhost:${PORT}${req.url}`, {
        method: req.method,
        headers: req.headers,
        body: body && body.length ? body : undefined,
      });
      const response = await fn(request);
      res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
      return res.end(await response.text());
    }

    const filePath = path.startsWith("/r/")
      ? join(pub, "r.html")
      : join(pub, normalize(path === "/" ? "/index.html" : path));
    if (!filePath.startsWith(pub)) throw new Error("bad path");
    const content = await readFile(filePath);
    res.writeHead(200, { "content-type": MIME[extname(filePath)] || "application/octet-stream" });
    res.end(content);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
});

server.listen(PORT, () => {
  console.log(`Creator Year in Review dev server: http://localhost:${PORT}`);
});
