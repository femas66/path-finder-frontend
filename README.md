# PathFinder Admin Web Portal

Portal web khusus untuk admin program studi yang dipakai untuk memantau aktivitas magang mahasiswa, mengelola data mahasiswa, serta mengundang mitra industri melalui kode undangan 6 digit. Selain panel admin, tersedia juga halaman aktivasi kode undangan bagi mitra baru untuk membuat akun dan mengisi profil awal perusahaan.

## Fitur Utama

- **Login Khusus Admin (`/login`)**: Autentikasi memakai JWT dari backend Go. Akun dengan role selain `admin` otomatis ditolak agar portal ini hanya bisa diakses oleh admin.
- **Statistik & Analitik (`/dashboard`)**: Menampilkan ringkasan KPI (total mahasiswa, mitra, lowongan, tingkat keterserapan magang, dan status undangan), grafik tren bulanan (rentang 3, 6, 12, atau 24 bulan), distribusi kategori lowongan, rasio status lamaran, serta daftar 5 mitra paling aktif.
- **Kelola Data Mahasiswa (`/mahasiswa`)**: Tambah, cari, ubah, dan hapus akun mahasiswa. Saat admin menambahkan mahasiswa baru, password awal otomatis mengikuti NIM.
- **Undangan Mitra 6 Digit (`/invitations`)**: Admin bisa membuat kode undangan numerik 6 digit dengan masa berlaku tertentu dan catatan opsional, menyaring daftar undangan berdasarkan status (`active`, `used`, `expired`, `revoked`), menyalin kode, maupun mencabut kode yang masih aktif.
- **Katalog Lowongan (`/jobs`)**: Melihat daftar lowongan magang beserta filter kategori, status (`aktif` atau `ditutup`), pencarian, dan detail requirement skill.
- **Aktivasi & Onboarding Mitra (`/mitra/join`)**: Alur publik bagi mitra yang sudah menerima kode 6 digit untuk memvalidasi kode, membuat kredensial login (kode langsung hangus setelah diklaim), lalu mengisi profil awal perusahaan seperti nama perusahaan, bidang industri, alamat, deskripsi, kontak, dan website.

## Tech Stack

- React 19 + TypeScript
- Vite
- React Router
- TanStack Query (server state, caching, dan invalidasi data)
- Lucide React

## Menjalankan Secara Lokal

1. Masuk ke folder project dan install dependency:

   ```bash
   cd frontend
   npm install
   ```

2. Konfigurasi environment (opsional, jika backend berjalan di URL selain `http://localhost:3000`):

   ```bash
   cp .env.example .env
   ```

   Pada mode development, Vite sudah memakai proxy `/api` ke `VITE_PROXY_TARGET` (default `http://localhost:3000`) supaya request ke backend tidak terkena kendala CORS. Jika ingin menembak endpoint backend langsung tanpa proxy, isi `VITE_API_BASE_URL` pada file `.env`.

3. Jalankan dev server:

   ```bash
   npm run dev
   ```

4. Build untuk production:

   ```bash
   npm run build
   ```
