module.exports = function health(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.statusCode = 200;
  res.end(JSON.stringify({
    ok: true,
    service: "filou",
    aiConfigured: Boolean(process.env.OPENAI_API_KEY),
    cloudConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY)
  }));
};
