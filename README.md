# PathFinder Admin Web Portal

Portal web khusus untuk admin program studi yang dipakai untuk memantau aktivitas magang mahasiswa, mengelola data mahasiswa, serta mengundang mitra industri melalui kode undangan 6 digit. Selain panel admin, tersedia juga halaman aktivasi kode undangan bagi mitra baru untuk membuat akun dan mengisi profil awal perusahaan.

## Tim Pengembang

- Femas ([@femas66](https://github.com/femas66))
- Ibnu ([@ibnuzzi](https://github.com/ibnuzzi))
- Kreszen ([@encen-ya](https://github.com/encen-ya))
- Iqbal ([@iqbaal24](https://github.com/iqbaal24))
- Wandi ([@wandi1209](https://github.com/wandi1209))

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
