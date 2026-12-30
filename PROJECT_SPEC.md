Spesifikasi Proyek
==================

Tujuan
------

Membuat satu Claude Agent Skill bernama `autonomous-animation-production` untuk mengarahkan produksi YouTube Shorts animasi.

Pengguna mengendalikan proses melalui HP Android. Tidak perlu menggambar, mengedit timeline, atau mengoperasikan perangkat lunak animasi secara manual.

Skill menjadi pusat sistem. Kode TypeScript dan Python menjalankan proses produksi.

Target video
------------

- Durasi: 55–70 detik.
- Format: MP4 vertikal, 1080 × 1920.
- Frame rate: 30 FPS.
- Video: H.264.
- Audio: AAC.
- Struktur cerita: hook, pengenalan, aksi, reaksi, penjelasan, penutup.
- Rencana awal: sekitar 14–16 shot.
- Subtitle mengikuti timestamp kata dari audio sebenarnya.

Karakter
--------

- Dibuat dengan kode, bukan gambar manual.
- Karakter 2D procedural di dalam lingkungan 3D.
- Kanvas transparan: 600 × 1000 piksel.
- Kepala dan tubuh putih dengan garis tepi plum gelap.
- Ekspresi dan pose diatur melalui parameter.
- Kedipan dan variasi kerumunan menggunakan seed agar konsisten.

Lingkungan
----------

- Menggunakan Three.js.
- Bangunan, objek, tekstur, langit, kabut, dan pencahayaan dibuat secara prosedural.
- Tidak memerlukan foto lingkungan atau gambar AI.
- Preset cahaya awal: Day dan Golden.
- Gaya visual menyerupai lukisan dengan warna terkontrol dan shading dua tingkat.

Kamera dan tampilan
-------------------

- Kamera diatur melalui data setiap shot.
- Gerakan kamera halus dan terukur.
- Fokus utama pada karakter.
- Efek: outline, depth of field, bloom, dan color grading.
- QA memeriksa kamera diam, gerakan berlebihan, perubahan FOV mendadak, dan tabrakan objek.

Audio dan subtitle
------------------

- Narasi dibuat atau diperoleh sebelum pengaturan visual akhir.
- Timestamp kata diambil dari audio yang digunakan.
- Python menangani timeline, efek suara, musik, dan mixing.
- Target audio: 48 kHz stereo.
- Subtitle singkat dan berada di area aman.
- Durasi audio dan video harus sesuai.

Pemeriksaan kualitas
--------------------

- Periksa frame hitam atau putih.
- Periksa frame diam dan perubahan visual mendadak.
- Periksa gerakan kamera dan tabrakan.
- Periksa clipping dan sinkronisasi subtitle.
- Jika gagal, perbaiki lalu render ulang.
- Hasil dinyatakan selesai setelah MP4 dapat diputar dan lolos pemeriksaan.

Rencana 14 hari
---------------

1. Uji Node.js, Python, Remotion, Three.js, dan FFmpeg.
2. Siapkan repositori dan dependensi.
3. Buat Skill utama dan kerangka produksi.
4. Bangun karakter, lingkungan, kamera, dan efek.
5. Bangun audio dan subtitle.
6. Integrasikan dan render video percobaan.
7. Periksa, perbaiki, render ulang, dan verifikasi.

Hal yang belum terverifikasi
----------------------------

Jangan menebak atau menganggap berhasil sebelum diuji.

- Lingkungan Claude untuk membaca Skill dan menjalankan kode.
- Kemampuan GitHub Actions melakukan rendering tanpa GPU khusus.
- Versi dependensi yang saling cocok.
- Skala render dan pilihan tone mapping.
- Layanan narasi dan biayanya.
- Kemampuan menjalankan Whisper.
- Cara menghubungkan Claude dengan workflow GitHub.
- Lisensi aset tambahan jika digunakan.

Repositori
----------

- Repository: `rehanrhn8761/skill-youtube-short`
- Branch: `main`
- Lokasi Skill: `.claude/skills/autonomous-animation-production/SKILL.md`

Gunakan satu Skill utama. Kode dan workflow pendukung menjadi bagian dari sistem yang sama.

Jangan menyimpan API key, token, atau data rahasia di repositori.

Aturan dokumentasi
------------------

- Jangan gunakan format teks tebal.
- Gunakan kalimat singkat dan jelas.
- Tulis hanya hal yang diperlukan.
- Jangan menambahkan asumsi sebagai fakta.
- Tandai hal yang belum diuji sebagai belum terverifikasi.
- Jangan memasukkan konsep studio atau alur kerja studio.
