# Laundry Flow System

Laundry Flow adalah sistem manajemen laundry berbasis web yang terdiri dari backend PHP native MVC dan frontend React (Vite). Sistem ini mendukung beberapa role (owner, admin, karyawan, pelanggan) untuk mengelola transaksi, pembayaran, layanan, laporan, dan portal pelanggan.

## Ringkasan Fitur

- Autentikasi dan role-based access
- Manajemen transaksi dan rincian item
- Pembayaran dan struk transaksi
- Katalog layanan dan harga
- Laporan ringkas dan grafik pendapatan
- Portal pelanggan untuk pelacakan pesanan

## Struktur Folder

- `be_laundry/` : Backend PHP native MVC
- `laundry/` : Frontend React + Vite

## Backend (PHP MVC)

Backend menyediakan REST API untuk kebutuhan frontend.

Endpoint umum:

- Auth: `POST /auth/login`
- Transaksi: `GET /transactions`, `POST /transactions`, `PUT /transactions/{id}`
- Rincian transaksi: `GET /transactions/{id}/details`, `POST /transactions/{id}/details`
- Pembayaran: `GET /payments`, `POST /payments`
- Layanan: `GET /services`
- Laporan: `GET /reports/summary`

Base URL (lokal):

- `http://localhost/laundry/api`

## Frontend (React + Vite)

Halaman utama:

- Ringkasan operasional
- Antrian & Proses
- Transaksi
- Pembayaran
- Layanan & Harga
- Laporan
- Portal pelanggan

## Menjalankan Aplikasi

### Backend

Pastikan server lokal (mis. Laragon) mengarah ke folder `be_laundry/` dan API tersedia di `http://localhost/laundry/api`.

### Frontend

Masuk ke folder `laundry/` lalu jalankan:

1. `npm install`
2. `npm run dev`

## Konfigurasi Environment

Frontend menggunakan `VITE_API_BASE_URL` untuk mengarah ke API backend.

Contoh `.env` lokal:

```
VITE_API_BASE_URL=http://localhost/laundry/api
```

Catatan: file `.env*` diabaikan oleh Git sesuai aturan `.gitignore`.

## Aturan Bisnis Utama

- Pembayaran hanya boleh 1 kali per transaksi.
- Status transaksi mengikuti alur `proses -> selesai -> diambil`.
- Transaksi dan pembayaran tidak bisa dihapus setelah dicatat.
