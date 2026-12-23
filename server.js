require("dotenv").config(); // Membaca file .env; Pterodactyl variables juga tersedia melalui process.env.
const express = require("express");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const BASE_URL = String(process.env.AI_BASE_URL || "https://api.openai.com/v1").trim().replace(/\/+$/, "");
const API_KEY = String(process.env.AI_API_KEY || "").trim();
const CHAT_MODEL = String(process.env.AI_CHAT_MODEL || "gpt-4o-mini").trim();
const IMAGE_MODEL = String(process.env.AI_IMAGE_MODEL || "gpt-image-1").trim();
const SYSTEM_PROMPT = String(process.env.AI_SYSTEM_PROMPT ||
  "Kamu adalah NOVA AI, asisten yang ramah, teliti, dan jujur. Jawab dalam bahasa pengguna. Pahami konteks percakapan, jangan mengarang fakta, dan jelaskan jika tidak yakin.").trim();

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "12mb" }));
app.use(express.static(path.join(__dirname, "public")));

function authHeaders() {
  return { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" };
}
function requireKey(res) {
  if (!API_KEY) {
    res.status(503).json({
      error: "AI_API_KEY kosong/tidak terbaca. Isi variable AI_API_KEY di tab Startup Pterodactyl, atau buat file bernama .env (bukan .env.example), lalu restart server."
    });
    return false;
  }
  return true;
}
function providerError(data, status) {
  return data?.error?.message || data?.message || `Provider AI mengembalikan HTTP ${status}. Periksa API key, saldo/limit API, dan nama model.`;
}

app.get("/api/health", (_req, res) => res.json({
  status: "ok",
  configured: Boolean(API_KEY),
  baseUrl: BASE_URL,
  chatModel: CHAT_MODEL,
  imageModel: IMAGE_MODEL
}));

app.post("/api/chat", async (req, res) => {
  if (!requireKey(res)) return;
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
    return res.status(400).json({ error: "Format messages tidak valid." });
  }
  const safeMessages = messages.map(m => ({
    role: ["user", "assistant"].includes(m?.role) ? m.role : "user",
    content: String(m?.content || "").slice(0, 20000)
  }));
  try {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        model: CHAT_MODEL,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...safeMessages],
        temperature: 0.7
      }),
      signal: AbortSignal.timeout(120000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return res.status(response.status).json({ error: providerError(data, response.status) });
    const answer = data.choices?.[0]?.message?.content;
    if (!answer) return res.status(502).json({ error: "Provider tidak mengembalikan jawaban teks. Periksa kompatibilitas model dengan endpoint Chat Completions." });
    return res.json({ answer });
  } catch (err) {
    return res.status(502).json({ error: `Gagal menghubungi provider AI: ${err.name === "TimeoutError" ? "waktu koneksi habis" : err.message}` });
  }
});

app.post("/api/images", async (req, res) => {
  if (!requireKey(res)) return;
  const prompt = String(req.body?.prompt || "").trim();
  if (!prompt || prompt.length > 4000) return res.status(400).json({ error: "Prompt wajib diisi (maksimal 4000 karakter)." });
  try {
    const response = await fetch(`${BASE_URL}/images/generations`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ model: IMAGE_MODEL, prompt, size: req.body?.size || "1024x1024", n: 1 }),
      signal: AbortSignal.timeout(180000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return res.status(response.status).json({ error: providerError(data, response.status) });
    const item = data.data?.[0];
    if (!item) return res.status(502).json({ error: "Provider tidak mengembalikan gambar. Pastikan akun dan model memiliki akses image generation." });
    return res.json({ url: item.url || null, b64: item.b64_json || null, revised_prompt: item.revised_prompt || null });
  } catch (err) {
    return res.status(502).json({ error: `Gagal generate gambar: ${err.name === "TimeoutError" ? "waktu koneksi habis" : err.message}` });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, "0.0.0.0", () => {
  console.log(`NOVA AI berjalan pada port ${PORT}`);
  console.log(`API key terbaca: ${API_KEY ? "YA" : "TIDAK"}`);
  console.log(`Chat model: ${CHAT_MODEL} | Image model: ${IMAGE_MODEL}`);
});
