# Product Requirements Document (PRD)
**Nama Produk:** (Contoh: PasarCepat / PasarDalamGenggaman)
**Status Dokumen:** Draf Awal
**Target Rilis:** MVP (Minimum Viable Product)

---

## 1. Ringkasan Eksekutif
Aplikasi ini adalah platform e-commerce hyperlocal yang menghubungkan pembeli dengan produk-produk pasar tradisional (sembako, sayuran, daging, ayam, dll). Aplikasi ini beroperasi tanpa menahan inventaris sendiri; pesanan yang masuk akan diteruskan ke pembelanja (shopper) atau kurir untuk dibelikan langsung di mitra pedagang pasar tradisional, lalu dikirimkan secara instan ke rumah pelanggan.

## 2. Tujuan Produk
*   Memperluas jangkauan pasar bagi pedagang tradisional.
*   Memberikan kemudahan bagi konsumen untuk berbelanja bahan segar tanpa perlu mengorbankan waktu, tenaga, dan kenyamanan untuk pergi ke pasar fisik.

## 3. Proporsi Nilai (Value Proposition)
*   **Praktis:** Tidak perlu repot, becek, atau tawar-menawar di pasar.
*   **Cepat:** Pengiriman instan setelah barang selesai dibelanjakan.
*   **Segar:** Barang dibeli langsung dari pasar di hari yang sama.

## 4. Target Pengguna
*   **Pembeli:** Pekerja sibuk, ibu rumah tangga, atau individu yang membutuhkan bahan segar harian namun tidak memiliki waktu ke pasar.
*   **Mitra (Pedagang/Shopper):** Pedagang pasar yang ingin dagangannya laku lebih banyak, atau mitra kurir yang bertugas membelikan barang.

---

## 5. Kebutuhan Fitur Utama (MVP Core Features)

Untuk memastikan aplikasi ini bisa berjalan sesuai dengan kebutuhan wajib yang Anda sebutkan, berikut adalah rincian fitur-fiturnya:

| Nama Fitur | Deskripsi Fungsi | Kriteria Penerimaan (Acceptance Criteria) |
| :--- | :--- | :--- |
| **Cari Barang Pasar** | Fitur pencarian teks dan filter kategori untuk menemukan produk spesifik. | Pengguna dapat mengetik nama barang (misal: "Ayam Kampung") dan melihat daftar harga dari pasar terdekat. Tersedia kategori seperti Sembako, Sayur, Daging, dll. |
| **Bayar Lewat HP** | Integrasi gerbang pembayaran digital untuk transaksi non-tunai yang aman. | Mendukung pembayaran melalui e-Wallet (GoPay, OVO, Dana, ShopeePay), QRIS, dan Virtual Account Bank. Status pesanan otomatis berubah saat dibayar. |
| **Pesan Antar Rumah** | Integrasi peta untuk menentukan titik pengiriman dan melacak status pesanan. | Pengguna dapat memasukkan atau *pin* alamat di peta. Pengguna bisa melihat status pesanan (Diterima, Sedang Dibelanjakan, Sedang Dikirim). |
| **Lihat Stok Segar** | Indikator ketersediaan barang secara *real-time* atau berdasarkan estimasi harian. | Barang memiliki label "Tersedia", "Stok Menipis", atau "Habis". **Catatan Realita:** Mengingat pedagang pasar jarang pakai sistem, fitur ini bisa diakali dengan sistem kuota harian atau *update* otomatis menjadi "Habis" setelah jam 12 siang. |
| **Ongkir Berbasis Jarak** | Sistem kalkulasi biaya pengiriman secara otomatis berdasarkan titik pasar ke alamat pembeli. | Sistem menggunakan Google Maps API untuk menghitung kilometer. Ongkir ditambahkan secara otomatis ke total pembayaran sebelum *checkout*. |

---

## 6. Alur Pengguna (User Flow) Utama
1.  **Eksplorasi:** Pengguna membuka aplikasi, memilih lokasi/pasar terdekat, dan mencari barang.
2.  **Keranjang:** Pengguna memasukkan barang segar ke keranjang belanja.
3.  **Checkout:** Pengguna mengonfirmasi alamat pengiriman. Sistem menghitung ongkos kirim berdasarkan jarak.
4.  **Pembayaran:** Pengguna memilih metode pembayaran digital (e-wallet/bank) dan menyelesaikan transaksi.
5.  **Pemrosesan:** Admin/Sistem menerima pesanan dan menugaskan *shopper* di lapangan untuk membeli barang ke lapak pedagang tradisional.
6.  **Pengiriman:** Kurir mengantarkan barang dari pasar ke rumah pembeli. Pesanan selesai.

## 7. Pertimbangan Operasional (Opsional tapi Penting)
Sebagai aplikasi yang mengambil stok dari toko orang lain, masalah utama biasanya terjadi pada **barang kosong** saat kurir sudah sampai di pasar. Anda perlu menambahkan fitur tambahan berupa "Opsi Penggantian Barang" (Refund sebagian atau ganti merek lain) agar pembeli tidak kecewa jika stok ayam atau sayur incaran mereka ternyata sudah diborong orang lain di pasar fisik.
