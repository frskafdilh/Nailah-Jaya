## 📌PROJECT PEMROGRAMAN WEB KOM B

## 👥 Anggota Kelompok:
- Friska Fadillah Simatupang (251401011)
- Meisrik Wahyuni (251401014)
- Bunga Lestari (251401023)
- Baktiar Lammartua Purba (251401041)
- Sri Rezeki Marito Manalu (251401083)

# 🚗 NAILAH JAYA

Website dan sistem manajemen **kursus mengemudi NAILAH JAYA** (Medan, Sumatera Utara). Calon siswa bisa melihat paket, mendaftar, membayar, dan memantau jadwal. Admin mengelola semuanya dari satu dashboard.

## ✨ Fitur

- **Publik:** tentang, keunggulan, paket kursus, lokasi cabang, kontak, dan chatbot FAQ
- **Siswa:** daftar akun, daftar kursus, bayar (QRIS/tunai), lihat jadwal dan absensi
- **Admin:** kelola pendaftaran, verifikasi pembayaran, jadwal, absensi, paket, cabang, pengguna, dan laporan ringkasan

## 🛠️ Teknologi

| Bagian | Teknologi |
| --- | --- |
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express |
| Database | Supabase |
| Keamanan | JWT dan bcryptjs |
| Deploy | Vercel |

## 🔄 Alur Website

### Alur Siswa

```mermaid
flowchart TD
    A[Buka Beranda] --> B[Lihat paket, lokasi, dan chatbot FAQ]
    B --> C[Buat akun]
    C --> D[Login]
    D --> E[Pilih paket dan cabang]
    E --> F[Bayar via QRIS atau tunai]
    F --> G[Admin verifikasi pembayaran]
    G --> H[Admin atur jadwal]
    H --> I[Siswa lihat jadwal]
    I --> J[Ikut kursus dan absensi dicatat admin]
    J --> K[Pantau riwayat di dashboard siswa]
```

1. Pengunjung membuka **Beranda** (`/`) untuk melihat paket, lokasi cabang, dan bertanya ke chatbot.
2. Pengunjung membuat akun di `/register-account`, lalu login di `/login`.
3. Siswa memilih paket dan cabang di `/register`.
4. Siswa membayar di `/payment` (QRIS atau tunai) dan mengirim bukti pembayaran ke admin.
5. Admin memverifikasi pembayaran dan menyusun jadwal.
6. Siswa melihat jadwal di `/student/schedule` dan mengikuti kursus.
7. Admin mencatat absensi. Siswa memantau data di `/student/dashboard` dan `/student/detail`.

### Alur Admin

1. Login di `/login`, otomatis masuk ke `/dashboard-admin` (ringkasan pendapatan, jumlah siswa, status pembayaran).
2. Buka menu di `/admin/:page` untuk mengelola:
   - **Pendaftaran:** terima, tolak, atau blokir akses siswa
   - **Pembayaran:** verifikasi atau tolak bukti pembayaran
   - **Jadwal:** buat, ubah, hapus jadwal kursus
   - **Absensi:** catat hadir, izin, sakit, atau tidak hadir

## 📁 Struktur Folder

```
Nailah-Jaya/
├── README.md
├── .gitignore
│
├── client/                          # FRONTEND (React + Vite)
│   ├── index.html
│   ├── vite.config.js             
│   ├── vercel.json                 
│   ├── test-chatbot.mjs           
│   └── src/
│       ├── main.jsx                
│       ├── App.jsx                 
│       ├── assets/                 
│       ├── components/
│       │   ├── chatbot/             
│       │   └── public/              
│       │                           
│       ├── pages/
│       │   ├── public/              
│       │   ├── auth/                
│       │   ├── student/             
│       │   └── admin/

│       ├── services/api.js          
│       ├── utils/chatbotRules.js    
│       └── styles/                  
│
└── server/                          # BACKEND (Express + PostgreSQL)
    ├── .env.example                 
    ├── database/
    │   ├── schema.sql               
    │   ├── operational-tables.sql   
    │   └── seed.sql                 
    └── src/
        ├── server.js                
        ├── app.js                   
        ├── config/database.js       
        ├── routes/                  
        ├── controllers/             
        ├── services/                
        ├── middleware/             
        ├── utils/                   
        └── scripts/createAdmin.js   
```

Alur backend: **routes → controllers → services → database**.

## 🗄️ Tabel Database

| Tabel | Fungsi |
| --- | --- |
| `users` | Akun siswa dan admin |
| `packages` | Paket kursus (kode, durasi, harga) |
| `branches` | Cabang kursus |
| `registrations` | Pendaftaran siswa ke paket dan cabang |
| `schedules` | Jadwal kursus per pendaftaran |
| `payments` | Pembayaran dan status verifikasi |
| `attendance` | Absensi per jadwal |

## Link Youtube
https://youtu.be/0Hrt6yf0Mdk?si=gWL1aucpLWCiL6G3
