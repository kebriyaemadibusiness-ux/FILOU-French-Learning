const WINDOW_MS = 60_000;
const LIMIT = 12;
const requests = new Map();

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function outputText(data) {
  if (typeof data.output_text === "string") return data.output_text;
  return (data.output || []).flatMap(item => item.content || [])
    .filter(part => part.type === "output_text" && typeof part.text === "string")
    .map(part => part.text).join("\n");
}

module.exports = async function tutor(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  if (!process.env.OPENAI_API_KEY) return send(res, 503, { error: "Tutor service is not configured" });

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  const recent = (requests.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) return send(res, 429, { error: "Too many requests. Please wait a minute." });
  recent.push(now);
  requests.set(ip, recent);

  try {
    let body = req.body;
    if (typeof body === "string") body = JSON.parse(body);
    if (!body || typeof body !== "object") return send(res, 400, { error: "Invalid request body" });
    const level = ["A1", "A2", "B1", "B2"].includes(body.level) ? body.level : "A1";
    const mode = ["conversation", "writing", "speaking"].includes(body.mode) ? body.mode : "conversation";
    const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
    const safeMessages = messages
      .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
      .map(m => ({ role: m.role, content: m.content.slice(0, 1200) }));
    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
      return send(res, 400, { error: "A user message is required" });
    }

    const modeInstructions = {
      conversation: "در نقش همراه مکالمه، گفتگو را عمدتاً به زبان فرانسوی ادامه بده. سطح زبان را با زبان‌آموز هماهنگ کن، پاسخ‌ها کوتاه و طبیعی باشند، اشتباه مهم را با توضیح فارسی و شکل صحیح اصلاح کن و در پایان یک سؤال مرتبط بپرس.",
      writing: "نوشته را با دقت از نظر دستور، واژگان، املا، انسجام و طبیعی بودن بررسی کن. پاسخ فارسی باشد و شامل: ارزیابی کوتاه، جدول خطا/اصلاح/دلیل، نسخه‌ی بازنویسی‌شده و یک تمرین هدفمند باشد. چیزی را که در متن نیست جعل نکن.",
      speaking: "متن پیاده‌سازی‌شده‌ی گفتار را تحلیل کن؛ خطاهای احتمالی دستور و واژگان، عبارت طبیعی‌تر و تمرین بعدی را به فارسی ارائه بده. از روی متن به‌تنهایی درباره‌ی کیفیت واقعی تلفظ یا لهجه ادعای قطعی نکن."
    };

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.OPENAI_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
        store: false,
        instructions: "تو FILOU هستی؛ معلم صبور و دقیق زبان فرانسه برای فارسی‌زبان‌ها. سطح فعلی زبان‌آموز " + level + " است. توضیحات آموزشی را فارسی روان بده، مثال فرانسوی طبیعی و استاندارد ارائه کن، تفاوت زبان رسمی و محاوره‌ای را مشخص کن و هرگز سطح یا پیشرفت را تضمین نکن. " + modeInstructions[mode] + " خروجی فقط متن ساده باشد؛ HTML یا کد اجرایی تولید نکن.",
        input: safeMessages,
        max_output_tokens: mode === "writing" ? 1000 : 700
      }),
      signal: AbortSignal.timeout(35_000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const status = response.status === 429 ? 429 : 502;
      return send(res, status, { error: "AI provider request failed", provider_status: response.status });
    }
    const reply = outputText(data).trim();
    if (!reply) return send(res, 502, { error: "The tutor returned an empty response" });
    return send(res, 200, { reply });
  } catch (error) {
    return send(res, 502, { error: "Tutor request failed" });
  }
};
