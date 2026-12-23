# NOVA AI — Pterodactyl

## Penting: konfigurasi API Key
Aplikasi membaca:
- variable environment Pterodactyl pada tab **Startup**, terutama `AI_API_KEY`; atau
- file bernama **`.env`** di direktori utama.

File **`.env.example` tidak dibaca otomatis**. File itu hanya contoh konfigurasi. Jangan menaruh API key asli di file contoh atau folder `public`.

## Pterodactyl
1. Cabut/revoke API key yang pernah terlihat di screenshot atau dibagikan. Buat key baru.
2. Upload ZIP dan ekstrak isinya ke direktori utama server.
3. Jalankan `npm install` di Console.
4. Buka tab **Startup** dan isi:
   - `AI_BASE_URL` = `https://api.openai.com/v1`
   - `AI_API_KEY` = API key baru (rahasia)
   - `AI_CHAT_MODEL` = `gpt-4o-mini` atau model chat yang tersedia pada akun API
   - `AI_IMAGE_MODEL` = `gpt-image-1` atau model gambar yang tersedia
   - `PORT` = port allocation yang diminta egg/panel (jangan paksa 3000 jika panel memberikan port lain)
5. Startup command: `npm start`.
6. Restart server.
7. Buka `/api/health` pada domain/URL server. Jika `configured` bernilai `true`, backend sudah membaca key. Endpoint ini tidak mengembalikan key.
8. Tes chat. Jika muncul error 401/403, periksa key/akses; 429 biasanya terkait kuota atau rate limit; 404 dapat berarti nama model/endpoint tidak tersedia.

## Alternatif memakai file .env
Salin `.env.example` menjadi file baru bernama `.env`, lalu ganti `PASTE_API_KEY_BARU_DI_SINI` dengan key baru. Jangan menamai file itu `.env.example`.

## Catatan
- Jangan pernah memasukkan API key ke `public/app.js`, `public/index.html`, atau file frontend.
- `gpt-4o-mini` tidak menjamin jawaban selalu benar. Kualitas juga bergantung pada model yang benar-benar tersedia di akun API, instruksi sistem, dan konteks.
- Fitur gambar memerlukan akses ke model gambar dan dapat dikenai biaya API terpisah.
- Chat memiliki konteks selama halaman chat masih terbuka; riwayat frontend saat ini tidak disimpan permanen setelah halaman dimuat ulang.
