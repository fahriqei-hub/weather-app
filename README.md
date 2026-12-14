# Weather App

Aplikasi ramalan cuaca untuk Android dan iOS yang dibuat dengan React Native (Expo) dan TypeScript. Pengguna cukup mengetik nama kota untuk melihat kondisi cuaca saat ini dan prakiraan tujuh hari ke depan, tanpa perlu membuka banyak situs atau mengatur API key.

Proyek ini dibuat sebagai tugas kuliah untuk mempelajari pengembangan aplikasi mobile, pemanggilan REST API, dan alur kerja Git dengan feature branch.

## Fitur Utama

- Pencarian cuaca berdasarkan nama kota di seluruh dunia
- Pilihan kota cepat (Bandung, Jakarta, Surabaya, Medan, Yogyakarta, Makassar, Denpasar)
- Cuaca saat ini: suhu, kondisi cuaca, suhu tertinggi dan terendah hari ini
- Detail tambahan: suhu terasa seperti, kelembapan, kecepatan angin, dan waktu lokal kota
- Prakiraan 7 hari lengkap dengan peluang hujan
- Pergantian satuan suhu °C dan °F
- Warna kartu utama yang berubah mengikuti cuaca dan waktu (siang atau malam)
- Pesan error yang jelas saat kota tidak ditemukan atau koneksi gagal

## Teknologi yang Digunakan

| Kategori | Teknologi |
|---|---|
| Bahasa | TypeScript |
| Framework | React Native, Expo (SDK 58), Expo Router |
| Pustaka UI | `@expo/vector-icons`, `expo-linear-gradient`, `react-native-safe-area-context` |
| Sumber data | [Open-Meteo](https://open-meteo.com/) (Geocoding API dan Forecast API) |
| Database | Tidak ada, data diambil langsung dari API |

Open-Meteo gratis dan tidak membutuhkan API key, sehingga aplikasi bisa langsung dijalankan setelah instalasi.

## Cara Instalasi dan Menjalankan

### Prasyarat

- [Node.js](https://nodejs.org/) versi LTS
- [Git](https://git-scm.com/)
- Aplikasi **Expo Go** di HP Android atau iOS (versi terbaru yang mendukung SDK 58)
- HP dan komputer terhubung ke **jaringan Wi-Fi yang sama**

### Langkah-langkah

1. Kloning repositori:
   ```bash
   git clone https://github.com/USERNAME/weather-app.git
   cd weather-app
   ```

2. Pasang dependensi:
   ```bash
   npm install
   ```

3. Jalankan server pengembangan:
   ```bash
   npx expo start
   ```

4. Buka aplikasi:
   - **HP:** pindai QR code yang muncul di terminal dengan Expo Go
   - **Emulator Android:** tekan `a` di terminal
   - **Browser:** tekan `w` di terminal

### Jika aplikasi tidak bisa terbuka di Expo Go

- **Layar biru "Something went wrong":** biasanya HP tidak bisa menjangkau komputer. Izinkan **Node.js JavaScript Runtime** di Windows Firewall untuk jaringan Private, atau pastikan profil Wi-Fi diatur ke Private.
- **Tetap gagal:** jalankan dengan tunnel. Pada SDK 58, login Expo dulu dengan `npx expo login`, lalu `npx expo start --tunnel`.
- **Tampilan tidak berubah setelah edit:** bersihkan cache dengan `npx expo start -c`.

## Tangkapan Layar

<img width="410" height="911" alt="image" src="https://github.com/user-attachments/assets/27f5f012-6310-4288-b97e-dc988100584d" />
<img width="410" height="911" alt="image" src="https://github.com/user-attachments/assets/643f5756-9287-42da-b3c2-c3c64bbf07e4" />


## Struktur Proyek

```
weather-app/
├── src/
│   ├── app/
│   │   ├── _layout.tsx      # Layout utama navigasi
│   │   └── index.tsx        # Halaman cuaca
│   └── services/
│       └── weatherApi.ts    # Pemanggilan Open-Meteo API
├── assets/                  # Ikon dan gambar aplikasi
├── docs/screenshots/        # Tangkapan layar untuk README
└── package.json
```

## Sumber Data

Data cuaca disediakan oleh [Open-Meteo.com](https://open-meteo.com/) dan dilisensikan di bawah [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Pembuat

**Fahri Qeizal Sabil**

© 2026 Fahri Qeizal Sabil
