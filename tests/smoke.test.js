const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = p => fs.readFileSync(path.join(root,p),"utf8");

test("legacy HTML and inline scripts parse without removing the old save key", () => {
  const html = read("FILOU-dreamworld-character(1).html");
  assert.match(html, /localStorage\.getItem\('fr-fa-v3'\)/);
  assert.match(html, /filou-plus\.js/);
  assert.match(html, /filou-cloud\.js/);
  assert.match(html, /filou-3d\.js/);
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  assert.ok(inline.length >= 2);
  for (const [,source] of inline) new vm.Script(source);
});

test("browser modules and serverless functions parse", () => {
  for (const file of ["filou-plus.js","filou-cloud.js","filou-3d.js","api/tutor.js","api/health.js","scripts/serve.js","playwright.config.js"]) new vm.Script(read(file), { filename:file });
});

test("curriculum covers all four CEFR bands and four skill pathways", () => {
  const js = read("filou-plus.js");
  for (const level of ["A1","A2","B1","B2"]) assert.ok(js.includes("['"+level+"'"));
  for (const method of ["readingSkill","listeningSkill","writingSkill","speakingSkill"]) assert.ok(js.includes("function "+method+"("));
  assert.match(js, /getCurriculumStats/);
});

test("AI endpoint never embeds an API key in client assets", () => {
  const client = read("filou-plus.js") + read("filou-config.js") + read("filou-cloud.js");
  assert.doesNotMatch(client, /sk-[A-Za-z0-9]{20,}/);
  assert.match(read("api/tutor.js"), /process\.env\.OPENAI_API_KEY/);
  assert.match(read("api/tutor.js"), /store: false/);
});

test("PWA and cloud schema have safe baseline configuration", () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.lang,"fa");
  assert.equal(manifest.dir,"rtl");
  assert.match(read("sw.js"), /url\.pathname\.includes\("\/api\/"\)/);
  const sql = read("supabase/schema.sql");
  assert.match(sql,/enable row level security/i);
  assert.match(sql,/auth\.uid\(\) = user_id/);
});
