# Backend NucleoMonitor

Backend memakai NestJS dengan pemisahan controller, service, dan model. Data laporan dan fasilitas disimpan di PostgreSQL melalui TypeORM.

## Menjalankan aplikasi

Terminal backend:

```powershell
cd src/backend
npm install
npm run dev
```

Salin `.env.example` menjadi `.env`, lalu isi `DB_PASSWORD` sesuai password role PostgreSQL lokalmu. Database `nucleomonitor` harus dibuat satu kali di pgAdmin. Saat backend pertama kali tersambung, TypeORM membuat tabel `laporan` dan `fasilitas` serta memasukkan data simulasi awal jika tabel masih kosong.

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

`DB_SYNC=true` cocok untuk development lokal. Untuk deployment, gunakan migration dan matikan schema synchronization.
