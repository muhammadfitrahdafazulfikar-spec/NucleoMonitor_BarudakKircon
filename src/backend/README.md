# Backend NucleoMonitor

Backend memakai NestJS dengan pemisahan controller, service, dan model. Prisma ORM menyimpan laporan dan fasilitas di PostgreSQL.

## Menjalankan aplikasi

Terminal backend:

```powershell
cd src/backend
npm install
npm run dev
```

`DATABASE_URL` ada di `.env` dan menunjuk ke database PostgreSQL `nucleomonitorUAS`. Pastikan database itu sudah ada di pgAdmin. Migration Prisma membuat tabel sesuai schema; data simulasi awal dimasukkan otomatis bila tabel laporan atau fasilitas masih kosong.

Terminal frontend dari root proyek:

```powershell
npm install
npm run dev
```

Frontend Vite meneruskan request `/api` ke NestJS pada `http://localhost:3000`.

## Route

| Method | Route | Kegunaan |
| --- | --- | --- |
| GET | `/api/laporan` | Mengambil laporan |
| POST | `/api/laporan` | Menambah laporan |
| PUT | `/api/laporan` | Mengganti seluruh daftar laporan |
| PATCH | `/api/laporan/:id` | Mengubah status tinjauan |
| DELETE | `/api/laporan/:id` | Menghapus laporan |
| GET | `/api/pemantauan` | Mengambil pengukuran lingkungan terbaru yang sudah ditinjau |
| GET | `/api/fasilitas` | Mengambil fasilitas dengan pembaruan dari laporan yang sudah ditinjau |

## Struktur MVC

- `src/*/*.controller.ts` menerima request HTTP dan mengembalikan response.
- `src/*/*.service.ts` menjalankan aturan bisnis dan membentuk data untuk halaman.
- `src/models` memuat kontrak data laporan, pemantauan, dan fasilitas.
- `src/*/*.module.ts` mendaftarkan controller dan service NestJS.
- `src/database/entities` memetakan model ke tabel PostgreSQL.

Schema ada di `prisma/schema.prisma`; migration tersimpan di `prisma/migrations`. Untuk mengubah schema, edit model Prisma lalu jalankan `npm run prisma:migrate -- --name nama_perubahan`.
