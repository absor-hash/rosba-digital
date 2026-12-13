# Memasang Rosba Digital (sekali pasang, semua diubah dari admin)

Aplikasi ini satu kode saja. Setelah terpasang, **semua isi** (nama toko, banner, kategori, produk, link, materi,
teks beranda, FAQ, harga, rekening) diubah lewat `/admin.html`, tanpa menyentuh kode lagi.

## Mode
- **LIVE** (Cloudflare Pages + KV): data di server, perubahan admin terlihat oleh semua member. Ini yang dipakai untuk jualan.
- **DEMO** (buka `index.html` dari komputer): data hanya di browser itu. Untuk coba-coba saja.

## Langkah pasang di Cloudflare Pages (gratis)
1. **Buat KV**: Cloudflare Dashboard → Workers & Pages → KV → *Create namespace* → nama bebas (mis. `rosba-kv`).
2. **Buat proyek Pages** dari folder ini:
   - Lewat GitHub: unggah isi folder ini ke repo, lalu *Workers & Pages → Create → Pages → Connect to Git*.
     Build command: kosong. Output directory: `/` (atau kosong).
   - Atau lewat terminal: `npx wrangler pages deploy . --project-name rosba-digital`
   - Catatan: unggah-seret (drag & drop) zip mungkin **tidak** memproses folder `functions/`; pakai Git atau wrangler.
3. **Pasang binding KV**: proyek Pages → *Settings → Bindings → Add → KV namespace* →
   Variable name **`RD_KV`** → pilih KV tadi (isi untuk Production *dan* Preview). Lalu *Redeploy*.
4. **(Sangat disarankan, lakukan SEBELUM membuka admin)** *Settings → Variables and secrets* → tambah secret
   **`SETUP_KEY`** berisi kata sandi bebas. Tanpa ini, siapa pun yang membuka `/admin.html` lebih dulu bisa mengklaim akun admin.
5. Buka `https://namaproyek.pages.dev/admin.html` → buat akun admin (username + password min. 8 karakter + SETUP_KEY).
6. Di admin: tab **Pembayaran** isi WhatsApp & rekening; tab **Tampilan Toko** isi link produkmu → **Simpan & lihat halaman toko**.

## Cara kerja draft
Setiap perubahan di tab *Tampilan Toko* / *Halaman Publik* masuk ke **draft** (tidak terlihat member).
Tombol **Simpan & lihat halaman toko** menerbitkannya. **Pratinjau draft** untuk mengecek dulu. Pengaturan
**Pembayaran/harga** langsung berlaku.

## Keamanan (sudah ditangani)
- Password di-hash (PBKDF2), sesi cookie HttpOnly, batas percobaan login, cek Origin.
- Link produk & isi popup/materi **tidak dikirim** ke pengunjung yang belum menjadi member aktif.
- Semua perubahan admin dicek di server, bukan hanya di tampilan.

## Batasan yang perlu kamu tahu
- KV bersifat *eventually consistent*: perubahan bisa butuh sampai ± 1 menit terlihat di lokasi lain.
- Gratis KV: ±1.000 tulis/hari, cukup untuk toko kecil. Untuk volume besar, pindah ke D1 (logikanya terpisah di `js/core.js`).
- Verifikasi bayar masih manual (admin menyetujui). Belum ada lupa-password otomatis: admin mereset di tab Member.
- Unduh **Backup** (tab Backup) secara berkala.

## Uji lokal (opsional, butuh Node 18+)
`node dev-server.mjs` → buka http://localhost:8787/admin.html (data hilang saat server dimatikan).
