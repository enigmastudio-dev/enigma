# Enigma Studio · Website + Panel Admin (Vercel)

Website commission Enigma Studio dengan panel admin di `/enigma-artist`. Admin login dengan email dan password, lalu bisa:

- melihat dan mengelola **request masuk** dari form di halaman utama (status: New, Replied, Accepted, Declined)
- mengubah link kontak Discord, X/Twitter, email, dan link tombol **Open Trello board**
- mengubah harga ilustrasi, model art, rig, paket, diskon bundle, dan add-on
- mengubah status buka/tutup, tagline, data tim, antrean **Where's my file?**, ToS, FAQ, toggles, dan galeri
- membuat backup dan memulihkan isi (file JSON)

Hosting di **Vercel**, data dan login di **Supabase**. Selama Supabase belum tersambung, situs berjalan dalam **mode demo**: semua fitur bisa dicoba, tapi data hanya tersimpan di browser yang dipakai.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Home: hero dan kartu menuju tiap halaman |
| `team.html` | Our Team (`/team`) |
| `gallery.html`, `gallery-illustrations.html` | Gallery tab Vtuber (`/gallery`) dan Illustrations (`/gallery-illustrations`) |
| `queue.html` | Antrean, cari nomor order (`/queue`) |
| `toggles.html` | Expressions & toggles (`/toggles`) |
| `tos.html` | Terms of Service dan FAQ dalam satu halaman (`/tos`). Alamat lama `/faq` dialihkan ke `/tos#faq` lewat `vercel.json` |
| `contact.html` | Form request (`/contact`) |
| `enigma-artist.html` | Panel admin (dibuka di `/enigma-artist`). Alamat lama `/admin` sudah tidak ada |
| `api/config.js` | Vercel Function: membaca kunci Supabase dari Environment Variables |
| `vercel.json` | Pengaturan Vercel (URL bersih, `/enigma-artist` tidak diindeks Google) |
| `js/config.js` | Isian manual kunci Supabase, hanya kalau tidak memakai Vercel |
| `js/content-default.js` | Isi awal / contoh |
| `js/store.js`, `js/site.js`, `js/admin.js` | Logika situs, form, dan panel (`site.js` dipakai semua halaman publik dan hanya mengisi bagian yang ada di halaman itu) |
| `css/site.css` | Tampilan (tema gelap/terang) |
| `assets/` | Maskot dan font Space Age |
| `supabase/setup.sql` | Skrip pembuatan tabel dan aturan akses |

## Langkah 1 · Upload ke Vercel

Pilih salah satu cara:

**A. Lewat GitHub (disarankan, gampang di-update)**
1. Buat repository baru di GitHub, lalu unggah isi folder ini (tombol "uploading an existing file" di halaman repo).
2. Di vercel.com pilih **Add New → Project**, lalu import repository tadi.
3. Framework Preset: **Other**. Biarkan Build Command dan Output Directory kosong. Klik **Deploy**.
4. Setiap kali file di GitHub diubah, Vercel otomatis deploy ulang.

**B. Lewat Vercel CLI**
1. Install Node.js, buka terminal di folder ini.
2. Jalankan `npx vercel` lalu ikuti pertanyaannya (login, buat project baru).
3. Jalankan `npx vercel --prod` untuk menerbitkan ke domain utama.

## Langkah 2 · Sambungkan Supabase

**A. Lewat Vercel Marketplace (paling praktis)**
1. Di project Vercel, buka tab **Storage** (atau **Integrations**), pilih **Supabase**, lalu buat database baru dan sambungkan ke project ini.
2. Vercel otomatis menambahkan Environment Variables Supabase ke project. `api/config.js` membaca `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` dan `SUPABASE_ANON_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (juga varian `PUBLISHABLE_KEY`).
3. Buka dashboard Supabase dari halaman integrasi tersebut untuk Langkah 3.

**B. Pakai project Supabase yang sudah ada**
1. Di Supabase: **Project Settings → API**, salin **Project URL** dan kunci **anon / publishable**.
2. Di Vercel: **Settings → Environment Variables**, tambahkan `SUPABASE_URL` dan `SUPABASE_ANON_KEY`.

Setelah Environment Variables ditambahkan, **Redeploy** project (tab Deployments → titik tiga → Redeploy) supaya nilainya terbaca.

Jangan pernah menaruh kunci **service_role** di file situs. Kunci anon aman dipakai di browser karena aturan akses di `setup.sql` membatasi siapa yang boleh mengubah data.

## Langkah 3 · Siapkan database dan akun admin

1. Di Supabase buka **SQL Editor → New query**, tempel isi `supabase/setup.sql`, ganti email di bagian paling bawah dengan email admin, lalu **Run**.
2. Buka **Authentication → Users → Add user**. Buat user dengan email yang sama dan password yang kuat (centang auto-confirm jika ada).
3. Di pengaturan Authentication, **matikan pendaftaran user baru** supaya orang lain tidak bisa membuat akun sendiri.
4. Buka `https://www.enigmvstudio.com/enigma-artist`, login, dan cek label di kiri atas sudah berbunyi **LIVE · Supabase**.

Untuk menambah admin lain: buat user baru di Supabase lalu jalankan

```sql
insert into public.admins (email) values ('admin2@contoh.com');
```

## Memakai panel admin

- Panel admin memakai bahasa Inggris.
- **Requests:** semua kiriman form di halaman Request Form tampil di sini. Ganti status atau hapus langsung, tanpa tombol Save.
- **Bagian lain:** ubah isinya, lalu tekan **Save & publish**. Pengunjung melihat isi baru saat membuka atau memuat ulang halaman. Tidak perlu deploy ulang.
- **Backup:** unduh file JSON sebelum perubahan besar.
 
## Catatan

- **Domain sendiri:** Vercel → Settings → Domains.
- **Gambar galeri:** isi "Link gambar" dengan URL gambar yang sudah diunggah, misalnya dari Supabase Storage (bucket publik).
- **Font:** Space Age hanya untuk nama studio (judul hero, logo header, footer). Semua teks lain memakai Montserrat dari Google Fonts. Diatur lewat `--f-title` dan `--f-body` di `css/site.css`.
- **Lisensi Space Age:** file font hanya bertuliskan "Distribute freely" tanpa izin komersial yang jelas. Pastikan studio punya lisensi komersial. Kalau tidak, hapus `assets/space-age.ttf`; judul otomatis memakai Montserrat.
- **Notifikasi request:** setiap request baru dikirim ke email studio lewat Resend. Lihat bagian "Email untuk setiap request" di bawah.

## SEO, preview link, dan domain

- `robots.txt` sengaja tidak menyebut alamat panel admin supaya alamatnya tidak terbaca orang; halaman admin tetap tidak diindeks lewat tag `noindex` dan header `X-Robots-Tag`.
- `robots.txt`, `sitemap.xml`, dan `404.html` ada di akar folder. `assets/og.jpg` dipakai sebagai gambar preview saat link dibagikan, `assets/favicon-32.png` dan `assets/apple-touch-icon.png` sebagai ikon tab.
- Semua link internal memakai alamat bersih (`/team`, `/contact`, ...). Urutan menu: Home, Our Team, Gallery, Toggles, Request Form, Queue, ToS & FAQ. Halaman Price sudah dihapus karena harga dan estimasi ada di Request Form; `/prices` dialihkan ke `/contact` lewat `vercel.json`. Kartu "Before you book" (isi `priceNotes`, diubah di panel admin) tampil di bawah form Request. `cleanUrls` di `vercel.json` mengalihkan alamat lama `.html` ke alamat bersih.
- Alamat lengkap `https://www.enigmvstudio.com` tertulis di tag canonical, og:url, og:image (semua halaman publik), `robots.txt`, dan `sitemap.xml`. `enigmvstudio.com` dialihkan Vercel ke `www`. Kalau domain berganti, ganti alamat itu di semua tempat tersebut.
- `.vercelignore` mencegah `README.md` dan folder `supabase/` ikut tayang di web.
- Harga, add-on, kartu "Before you book", ToS, FAQ, dan harga toggles mengikuti price list Nov 2026. Semuanya bisa diubah di panel admin.
- `contentVersion` di `js/content-default.js`: kalau isi di kode harus menimpa isi yang tersimpan dari admin, naikkan angkanya dan tulis kunci yang diganti di `resetOnUpgrade` di bawah nomor versi baru. Hanya kunci dari versi yang belum pernah tersimpan yang diganti. Tulis `kunci?teks` kalau kunci hanya boleh diganti selama isinya masih memuat teks itu. Versi 4 memakai `queue?#0142`: antrean contoh dikosongkan, antrean asli dari admin tetap. Versi 5 sampai 7 menyusun tim: ilustrator Comgi, Axnons, Mandalu, rigger Dyrave. Versi 11 memasang email dan X studio (enigmvstudio). Versi 8 sampai 10 mengganti daftar contoh galeri dan toggle dengan karya asli; item tanpa gambar tidak ditampilkan.
- Musik latar: `assets/bgm.mp3` (60 detik, diputar berulang, volume 35%). Mulai saat pengunjung pertama kali klik atau menekan tombol keyboard, bisa dimatikan lewat tombol not di kanan bawah. Pilihannya diingat di browser pengunjung. Diatur di bagian "background music" di `js/site.js`.
- Navigasi halus: klik link internal mengganti isi `<main>` tanpa memuat ulang halaman (bagian "soft navigation" di `js/site.js`), jadi musik latar tidak terputus. Tombol Back dan Forward tetap jalan, dan kalau ada yang gagal web kembali ke pemuatan biasa.


## Email untuk setiap request

Setiap request yang berhasil tersimpan juga dikirim ke inbox studio lewat `api/notify-request.js` (Resend).

- `RESEND_API_KEY` dibuat otomatis oleh integrasi Resend di Vercel Marketplace.
- `NOTIFY_TO` (opsional) inbox tujuan. Bawaan: enigmvstudio@gmail.com.
- `NOTIFY_FROM` (opsional) alamat pengirim di domain yang sudah diverifikasi di Resend. Bawaan: request@enigmvstudio.com. Kalau domain belum terverifikasi, fungsi mencoba pengirim uji Resend (onboarding@resend.dev), yang hanya bisa mengirim ke email pemilik akun Resend.
- Kalau klien menulis email di kolom kontak, tombol Reply di Gmail langsung membalas ke klien.
- Kalau email gagal terkirim, request tetap tersimpan dan tampil di /enigma-artist. Penyebab gagal terlihat di log fungsi di dashboard Vercel.


## Klip video di galeri

Isi "Link gambar" dengan file `.mp4` atau `.webm` (misalnya `/assets/gallery/nama-klip.mp4`) dan klip itu diputar seperti GIF: otomatis, tanpa suara, berulang. Siapkan juga gambar `.jpg` dengan nama yang sama sebagai poster (dipakai di daftar model dan saat pengunjung mematikan animasi). Klip pertama milik seorang anggota tim otomatis tampil di kartunya di Our Team.
