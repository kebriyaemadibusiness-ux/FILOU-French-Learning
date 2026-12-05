(() => {
  "use strict";
  let clientPromise;
  const config = window.FILOU_CONFIG || {};
  const configured = Boolean(config.supabaseUrl && config.supabaseAnonKey);

  async function client() {
    if (!configured) throw new Error("Cloud sync is not configured");
    if (!clientPromise) clientPromise = import("https://esm.sh/@supabase/supabase-js@2")
      .then(({ createClient }) => createClient(config.supabaseUrl, config.supabaseAnonKey));
    return clientPromise;
  }

  async function open() {
    const app = document.querySelector("#app");
    if (!app) return;
    if (!configured) {
      alert("برای فعال‌سازی همگام‌سازی ابری، پروژه‌ی Supabase بساز، جدول supabase/schema.sql را اجرا کن و URL و anon key عمومی را در filou-config.js قرار بده. کلید service_role را هرگز در مرورگر قرار نده.");
      return;
    }
    app.insertAdjacentHTML("beforeend", '<section class="game-panel" id="filou-cloud-panel"><h3>همگام‌سازی ابری</h3><input class="inp" id="filou-cloud-email" type="email" autocomplete="email" placeholder="ایمیل"><button class="main" id="filou-cloud-login">ارسال لینک ورود</button><button class="ghost" id="filou-cloud-sync">ذخیره‌ی پیشرفت در ابر</button><button class="ghost" id="filou-cloud-download">بارگذاری پیشرفت از ابر</button><p class="m" id="filou-cloud-status" aria-live="polite"></p></section>');
    document.querySelector("#filou-cloud-login").onclick = login;
    document.querySelector("#filou-cloud-sync").onclick = sync;
    document.querySelector("#filou-cloud-download").onclick = download;
    await status();
  }

  async function status() {
    const c = await client();
    const { data } = await c.auth.getSession();
    const el = document.querySelector("#filou-cloud-status");
    if (el) el.textContent = data.session ? "وارد شده‌ای؛ می‌توانی پیشرفت را همگام کنی." : "برای همگام‌سازی وارد شو.";
  }

  async function login() {
    const el = document.querySelector("#filou-cloud-status");
    const email = document.querySelector("#filou-cloud-email").value.trim();
    if (!email) { el.textContent = "ایمیل را وارد کن."; return; }
    try {
      const c = await client();
      const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      el.textContent = "لینک ورود به ایمیلت ارسال شد.";
    } catch (e) { el.textContent = "ورود انجام نشد: " + e.message; }
  }

  async function sync() {
    const el = document.querySelector("#filou-cloud-status");
    try {
      const c = await client();
      const { data: sessionData, error: sessionError } = await c.auth.getSession();
      if (sessionError) throw sessionError;
      const user = sessionData.session?.user;
      if (!user) { el.textContent = "ابتدا از طریق لینک ایمیل وارد شو."; return; }
      const payload = window.filouPlus?.getProgress?.();
      if (!payload) throw new Error("Learner progress is unavailable");
      const { error } = await c.from("learner_progress").upsert({
        user_id: user.id,
        payload,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" });
      if (error) throw error;
      el.textContent = "پیشرفت با موفقیت در فضای ابری ذخیره شد.";
    } catch (e) { el.textContent = "همگام‌سازی انجام نشد: " + e.message; }
  }

  async function download() {
    const el = document.querySelector("#filou-cloud-status");
    try {
      const c = await client();
      const { data: sessionData, error: sessionError } = await c.auth.getSession();
      if (sessionError) throw sessionError;
      const user = sessionData.session?.user;
      if (!user) { el.textContent = "ابتدا وارد حساب شو."; return; }
      const { data, error } = await c.from("learner_progress").select("payload,updated_at").eq("user_id", user.id).maybeSingle();
      if (error) throw error;
      if (!data?.payload) { el.textContent = "هنوز نسخه‌ای در ابر ذخیره نشده است."; return; }
      if (!confirm("پیشرفت ذخیره‌شده در ابر جایگزین پیشرفت محلی این بخش شود؟ قبل از ادامه می‌توانی از پروفایل پشتیبان بگیری.")) return;
      window.filouPlus?.setProgress?.(data.payload);
      el.textContent = "پیشرفت ابری بارگذاری شد. صفحه را بازخوانی کن تا آمار به‌روز شود.";
    } catch (e) { el.textContent = "بارگذاری انجام نشد: " + e.message; }
  }

  window.filouCloud = { open, sync, download, configured };
})();
