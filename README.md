# NucleoMonitor

Aplikasi dashboard simulasi untuk mengelola laporan pemantauan lingkungan dan fasilitas PLTN. Frontend memakai React dan Vite; backend memakai NestJS, Prisma ORM, dan PostgreSQL.

> Seluruh data pada proyek ini merupakan data simulasi untuk pembelajaran.

## Fitur

- Mengelola laporan lingkungan dan fasilitas, termasuk status tinjauan.
- Menampilkan pengukuran lingkungan terbaru dari laporan yang sudah ditinjau.
- Menampilkan pembaruan fasilitas dari laporan fasilitas yang sudah ditinjau.
- Menyediakan API register/login berbasis bcrypt dan JWT.

## Kebutuhan

- Node.js dan npm.
- PostgreSQL lokal; pgAdmin dapat digunakan untuk mengelola server dan database.
- Database bernama `nucleomonitorUAS`.

## Setup pertama kali

1. Pastikan server PostgreSQL lokal aktif. Di pgAdmin, buat database `nucleomonitorUAS` bila belum tersedia.
2. Buka folder backend dan siapkan environment:

   ```powershell
   cd "src/backend"
   Copy-Item .env.example .env
   ```

3. Edit `src/backend/.env`. Isi password PostgreSQL pada `DATABASE_URL` dan ganti `JWT_SECRET` dengan secret acak minimal 32 karakter. Jangan commit file `.env`.
4. Install dependency dan sinkronkan schema Prisma:

   ```powershell
   npm install
   npm run prisma:generate
   npm run prisma:migrate
   ```

Migration membuat tabel `laporan`, `fasilitas`, dan `users` jika database masih baru. Backend mengisi data simulasi awal untuk laporan dan fasilitas saat tabel masih kosong.

## Menjalankan aplikasi

Jalankan backend dan frontend di **dua terminal terpisah**.

Terminal backend:

```powershell
cd "E:\Rama Coding\Semester 5\WEB\FOLDER UAS\NucleoMonitor_BarudakKircon\src\backend"
npm run dev
```

Terminal frontend:

```powershell
cd "E:\Rama Coding\Semester 5\WEB\FOLDER UAS\NucleoMonitor_BarudakKircon"
npm install
npm run dev
```

Buka alamat Vite yang tampil di terminal, biasanya `http://localhost:5173`. Vite meneruskan request `/api` ke NestJS di `http://localhost:3000`.

## REST API

### Laporan

| Method | Route | Kegunaan |
| --- | --- | --- |
| GET | `/api/laporan` | Mengambil semua laporan |
| POST | `/api/laporan` | Menambah laporan |
| PUT | `/api/laporan` | Mengganti daftar laporan |
| PATCH | `/api/laporan/:id` | Mengubah status tinjauan |
| DELETE | `/api/laporan/:id` | Menghapus laporan |

### Pemantauan dan fasilitas

| Method | Route | Kegunaan |
| --- | --- | --- |
| GET | `/api/pemantauan` | Mengambil hasil lingkungan terbaru yang sudah ditinjau |
| GET | `/api/fasilitas` | Mengambil data fasilitas beserta laporan tinjauan terakhir |

### Auth

| Method | Route | Kegunaan |
| --- | --- | --- |
| POST | `/auth/register` | Membuat akun; password di-hash dengan bcrypt |
| POST | `/auth/login` | Login dan menerima JWT |
| GET | `/auth/profile` | Mengambil profil menggunakan JWT |

Contoh body register:

```json
{
  "name": "Nama Pengguna",
  "email": "pengguna@example.com",
  "password": "minimal-8-karakter"
}
```

Untuk `/auth/profile`, kirim header `Authorization: Bearer <accessToken>`. JWT berlaku satu hari. Saat ini guard dipakai pada route profile; endpoint data proyek belum diproteksi supaya frontend tanpa form login tetap berfungsi.

## Struktur backend

```text
src/backend/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
└── src/
    ├── auth/          # controller, service, DTO, JWT strategy, guard
    ├── database/      # Prisma module dan service
    ├── fasilitas/     # controller, service, module
    ├── laporan/       # controller, service, module
    ├── models/        # kontrak data
    └── pemantauan/    # controller, service, module
```

Controller menangani route HTTP, service menjalankan logika aplikasi, dan Prisma schema memetakan model ke PostgreSQL.

## Build

Frontend dari root proyek:

```powershell
npm run build
```

Backend dari `src/backend`:

```powershell
npm run build
```

Untuk mengubah database, edit `src/backend/prisma/schema.prisma`, lalu jalankan migration dari folder backend:

```powershell
npm run prisma:migrate -- --name nama_perubahan
```
