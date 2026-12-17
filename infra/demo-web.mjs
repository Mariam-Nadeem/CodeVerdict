// Serve only the built frontend and relay same-origin API requests on loopback.
import { createServer } from "node:https";
import { request } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";
const types = new Map(
  Object.entries({
    ".html": "text/html; charset=utf-8",
    ".css": "text/css",
    ".js": "text/javascript",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
  }),
);
const assets = new Set(
  readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((file) => file.isFile())
    .map((file) => (file.parentPath + "/" + file.name).slice(4)),
);
const tls = {
  key: readFileSync("/tls/key.pem"),
  cert: readFileSync("/tls/cert.pem"),
};
createServer(tls, (req, res) => {
  if (
    req.headers.host !== "localhost:5173" ||
    !req.url.startsWith("/") ||
    req.url.startsWith("//")
  ) {
    res.writeHead(400).end();
    return;
  }
  if (req.url.startsWith("/api/v1/")) {
    const headers = {};
    for (const name of [
      "accept",
      "content-type",
      "cookie",
      "origin",
      "x-csrf-token",
      "idempotency-key",
      "if-match",
    ])
      if (req.headers[name]) headers[name] = req.headers[name];
    const upstream = request(
      { host: "api", port: 3000, path: req.url, method: req.method, headers },
      (reply) => {
        res.writeHead(reply.statusCode, reply.headers);
        reply.pipe(res);
      },
    );
    upstream.setTimeout(30000, () => upstream.destroy());
    upstream.on("error", () => {
      if (!res.headersSent) res.writeHead(502);
      res.end();
    });
    req.pipe(upstream);
    return;
  }
  if (!["HEAD", "GET"].includes(req.method)) {
    res.writeHead(405).end();
    return;
  }
  const path = req.url.split("?")[0];
  const file = assets.has(path) ? path : "/index.html";
  res.writeHead(200, {
    "Content-Type": types.get(extname(file)) ?? "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "DENY",
    "Cache-Control": "no-store",
  });
  res.end(readFileSync("dist" + file));
}).listen(5173, "0.0.0.0");
