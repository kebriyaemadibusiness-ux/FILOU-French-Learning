const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const tutor = require("../api/tutor");
const health = require("../api/health");
const root = path.resolve(__dirname, "..");
const mime = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".webmanifest":"application/manifest+json; charset=utf-8",".svg":"image/svg+xml",".sql":"text/plain; charset=utf-8"};
const server = http.createServer((req,res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/health") return health(req,res);
  if (url.pathname === "/api/tutor") {
    let raw = "";
    req.on("data", chunk => { raw += chunk; if (raw.length > 25_000) req.destroy(); });
    req.on("end", () => { try { req.body = JSON.parse(raw || "{}"); } catch { res.statusCode=400;res.end('{"error":"Invalid JSON"}');return; } tutor(req,res); });
    return;
  }
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { res.statusCode=400;res.end("Bad request");return; }
  if (pathname === "/") pathname = "/index.html";
  const file = path.resolve(root, "." + pathname);
  if (!file.startsWith(root + path.sep)) { res.statusCode=403;res.end("Forbidden");return; }
  fs.readFile(file,(error,data) => { if (error) { res.statusCode=404;res.end("Not found");return; } res.setHeader("Content-Type",mime[path.extname(file)] || "application/octet-stream");res.setHeader("X-Content-Type-Options","nosniff");res.end(data); });
});
server.listen(4173,"127.0.0.1",()=>process.stdout.write("FILOU dev server on http://127.0.0.1:4173\n"));
