# Laundry Flow

Laundry Flow adalah sistem manajemen laundry berbasis web untuk mengelola transaksi, pembayaran, layanan, dan laporan. Aplikasi ini mendukung beberapa role (owner, admin, karyawan, pelanggan) dengan akses menu yang berbeda.

## Fitur Utama

- Autentikasi dan role-based access
- Manajemen transaksi (buat, update status, rincian item)
- Pembayaran dan cetak struk
- Katalog layanan dan harga
- Laporan ringkas dan grafik pendapatan
- Portal pelanggan untuk pelacakan pesanan

## Struktur Proyek

- `laundry/` : Frontend React + Vite
- `be_laundry/` : Backend PHP native MVC

## Menjalankan Aplikasi

### Backend (PHP MVC)

Pastikan server lokal (mis. Laragon) mengarah ke folder `be_laundry/` dan URL API tersedia di:

`http://localhost/laundry/api`

### Frontend (React + Vite)

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Jalankan dev server:
   `npm run dev`

## Konfigurasi Environment

Frontend menggunakan `VITE_API_BASE_URL` untuk mengarah ke API backend.

Contoh `.env` (lokal):

```
VITE_API_BASE_URL=http://localhost/laundry/api
```

Catatan: file `.env` diabaikan oleh Git (sudah ada di `.gitignore`).

## Catatan Penggunaan

- Transaksi hanya bisa dibayar sekali per transaksi.
- Status transaksi mengikuti alur `proses -> selesai -> diambil`.
- Transaksi dan pembayaran tidak dapat dihapus setelah dicatat.
