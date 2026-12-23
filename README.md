# Nova AI — Chat & Image Generator

Website full-stack Node.js untuk chat AI dan generate gambar. Dirancang untuk Pterodactyl/Pterodactyl fork.

## Persyaratan
- Node.js 22 atau 24
- API key dari provider yang kompatibel dengan OpenAI API
- Provider harus mendukung `POST /chat/completions` dan `POST /images/generations` untuk kedua fitur.

## Menjalankan lokal
1. Install Node.js 22+.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env`.
4. Isi `AI_API_KEY`, dan sesuaikan model serta base URL.
5. Jalankan `npm start`.
6. Buka `http://localhost:3000`.

## Menjalankan di Pterodactyl
1. Buat server baru dengan egg Node.js (Node 22 atau 24).
2. Upload isi ZIP ini ke server, lalu ekstrak pada direktori utama.
3. Startup command: `npm start` (atau egg startup yang menjalankan `npm install && npm start`).
4. Install dependencies melalui console: `npm install`.
5. Pada Startup/Variables panel, tambahkan:
   - `AI_BASE_URL` = `https://api.openai.com/v1`
   - `AI_API_KEY` = API key provider kamu
   - `AI_CHAT_MODEL` = `gpt-4o-mini` (atau model chat yang tersedia)
   - `AI_IMAGE_MODEL` = `gpt-image-1` (atau model gambar yang tersedia)
   - `PORT` = port yang dialokasikan panel, bila egg meminta variable ini.
6. Start server. Pastikan aplikasi bind ke `0.0.0.0` (sudah diatur).
7. Akses alamat allocation/port yang diberikan panel atau pasang reverse proxy/domain.

## Catatan penting
- Panel Pterodactyl hanya menjalankan backend; panel bukan penyedia AI dan tidak otomatis memberi API key/model AI.
- API key jangan pernah dimasukkan ke file frontend atau dibagikan ke pengunjung.
- Tidak semua OpenAI-compatible provider mendukung image generation. Chat dan gambar memerlukan endpoint/model yang sesuai.
- Untuk OpenAI, cek model dan akses API yang tersedia pada akun kamu. Penggunaan API dapat dikenakan biaya terpisah dari langganan ChatGPT.
- Endpoint pemeriksaan: `GET /api/health`.
