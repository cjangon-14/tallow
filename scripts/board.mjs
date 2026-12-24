/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// The score server on this computer, for trying the board without a Cloudflare account. Scores are forgotten when it stops.
import { createServer } from "node:http";
import { localBoard } from "./d1.mjs";

const PORT = 8787, env = localBoard({ ORIGINS: "http://localhost:4180,http://127.0.0.1:4180,http://localhost:4181" });
const { default: worker } = await import("../server/worker.js");
createServer(async (req, res) => {
  let body = "";
  for await (const part of req) if ((body += part).length > 1e5) return req.destroy();
  const out = await worker.fetch(new Request(`http://localhost:${PORT}${req.url}`, { method: req.method, headers: req.headers, ...(body && req.method === "POST" ? { body } : {}) }), env);
  res.writeHead(out.status, Object.fromEntries(out.headers));
  res.end(await out.text());
}).listen(PORT, "127.0.0.1", () => console.log(`Board running at http://localhost:${PORT}`));
