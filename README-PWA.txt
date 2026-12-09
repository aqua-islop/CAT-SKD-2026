BER-ASN PWA — PAKET DEPLOY GITHUB PAGES

Isi paket:
- index.html: aplikasi dengan identitas BER-ASN, offline cache, dan notifikasi update.
- manifest.webmanifest: identitas dan konfigurasi installable PWA.
- service-worker.js: cache offline dan proses menerapkan update setelah pengguna menyetujui.
- version.json: nomor versi untuk deteksi pembaruan.
- icons/: ikon 192x192 dan 512x512 dari logo yang diberikan.

CARA PASANG
1. Buka repository https://github.com/pkk2026drmekanik-ship-it/CAT-SKD-2026
2. Upload/replace semua file dan folder dari paket ini ke ROOT repository (sejajar dengan index.html lama).
3. Commit perubahan ke branch main. GitHub Pages akan menerbitkan pembaruan.
4. Buka website lewat HTTPS dan pasang ke layar utama dari menu Chrome.

CARA UPDATE PADA RILIS BERIKUTNYA
- Setiap kali index.html berubah, naikkan nilai versi pada meta name="app-version" di index.html DAN version.json.
- File service-worker.js boleh tetap sama karena deteksi versi menggunakan version.json.
- Upload index.html dan version.json bersama-sama. Jangan upload hanya salah satunya.
- Ketika pengguna membuka aplikasi saat online, aplikasi mengecek versi. Pengguna memilih Perbarui Sekarang atau Nanti.

CATATAN OFFLINE
Aplikasi shell dan aset CDN (Tailwind, Mammoth, Google Fonts) akan tersimpan setelah berhasil dimuat setidaknya sekali saat online. Untuk penggunaan offline pertama kali, buka aplikasi saat online sampai pemuatan selesai. Fungsi yang memang membutuhkan internet atau resource eksternal yang belum pernah tersimpan tetap memerlukan koneksi.

PENTING
Paket ini menyiapkan file untuk diunggah. Saya tidak mengubah repository GitHub secara langsung. File lokal/unggahan GitHub harus dipasang ke repository agar website live berubah.
