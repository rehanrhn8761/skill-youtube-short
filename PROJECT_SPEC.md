# Spesifikasi Proyek

## Tujuan

Membuat satu Claude Agent Skill bernama `autonomous-animation-production` untuk mengarahkan produksi YouTube Shorts animasi secara otomatis.

Pengguna mengendalikan proses melalui HP Android. Tidak perlu menggambar, mengedit timeline, atau mengoperasikan aplikasi animasi secara manual.

Skill adalah bagian utama. Kode TypeScript dan Python menjadi mesin pendukung, bukan Skill atau aplikasi terpisah.

## Target video

- Durasi: 55–70 detik.
- Format: MP4 vertikal, 1080 × 1920.
- Frame rate: 30 FPS.
- Video: H.264.
- Audio: AAC.
- Cerita: hook, pengenalan, aksi, reaksi, penjelasan, penutup.
- Rencana awal: sekitar 14–16 shot.
- Subtitle mengikuti timestamp kata dari audio sebenarnya.

## Karakter

- Karakter dibuat dengan kode, bukan gambar manual.
- Bentuk 2D procedural di dalam dunia 3D.
- Kanvas transparan: 600 × 1000 piksel.
- Kepala dan tubuh putih dengan garis tepi plum gelap.
- Ekspresi dan pose dibuat dari parameter.
- Gerakan kedip dan variasi kerumunan memakai seed agar konsisten.

## Lingkungan

- Menggunakan Three.js.
- Bangunan, objek, tekstur, langit, kabut, dan pencahayaan dibuat secara prosedural.
- Tidak membutuhkan foto lingkungan atau gambar AI.
- Preset cahaya awal: Day dan Golden.
- Gaya visual seperti lukisan dengan warna terkontrol dan shading dua tingkat.

## Kamera dan tampilan

- Kamera diatur melalui data setiap shot.
- Gerakan kamera halus dan terukur.
- Fokus utama pada karakter.
- Efek meliputi outline, depth of field, bloom, dan color grading.
- Pemeriksaan otomatis mendeteksi kamera diam, gerakan berlebihan, perubahan FOV mendadak, dan tabrakan objek.

## Audio dan subtitle

- Narasi dibuat atau diperoleh sebelum pengaturan visual akhir.
- Timestamp kata diambil dari audio yang digunakan.
- Python menangani timeline, efek suara, musik, dan mixing.
- Audio akhir ditargetkan 48 kHz stereo.
- Subtitle singkat, jelas, dan berada di area aman.
- Durasi audio dan video harus sesuai.

## Pemeriksaan kualitas

- Periksa frame hitam atau putih.
- Periksa frame diam dan perubahan visual mendadak.
- Periksa gerakan kamera dan tabrakan.
- Periksa suara, clipping, dan sinkronisasi subtitle.
- Jika gagal, perbaiki bagian terkait dan render ulang.
- Video dinyatakan selesai hanya setelah MP4 berhasil diputar dan lolos pemeriksaan.

## Rencana 14 hari

1. Uji Node.js, Python, Remotion, Three.js, dan FFmpeg.
2. Siapkan struktur repositori dan dependensi.
3. Buat Skill utama dan kerangka produksi.
4. Bangun karakter, lingkungan, kamera, dan efek.
5. Bangun audio dan subtitle.
6. Integrasikan dan render video percobaan.
7. Periksa, perbaiki, render ulang, dan verifikasi hasil.

## Hal yang harus diuji

Jangan menebak atau menganggap berhasil sebelum diuji.

- Lingkungan Claude yang dapat membaca Skill dan menjalankan kode.
- Kemampuan GitHub Actions melakukan rendering tanpa GPU khusus.
- Versi dependensi yang saling cocok.
- Skala render dan pilihan tone mapping.
- Layanan narasi dan biayanya.
- Kemampuan menjalankan Whisper.
- Cara menghubungkan Claude dengan workflow GitHub.
- Lisensi aset tambahan jika digunakan.

## Repositori

- Repository: `rehanrhn8761/skill-youtube-short`
- Branch: `main`
- Lokasi Skill: `.claude/skills/autonomous-animation-production/SKILL.md`

Tetap gunakan satu Skill utama. File kode dan workflow pendukung diperbolehkan. Jangan membuat Skill tambahan atau aplikasi animasi terpisah.

Jangan menyimpan API key, token, atau data rahasia di dalam repositori.
