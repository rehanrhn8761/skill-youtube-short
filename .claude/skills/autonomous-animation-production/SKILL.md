---
name: autonomous-animation-production
description: Mengatur produksi video animasi otomatis dari ide hingga MP4 yang diuji.
---

# autonomous-animation-production

## Tujuan

Membangun dan menjalankan satu sistem produksi animasi otomatis melalui kode. Pengguna mengoperasikan proyek dari Android. Claude menangani perencanaan, perubahan kode, pengujian, pemulihan kegagalan, dan produksi selama akses serta runtime tersedia.

Target akhir adalah MP4 animasi yang benar-benar bergerak, memiliki narasi, musik, efek suara, subtitle, pergantian adegan, dan gerakan kamera. Naskah, storyboard, gambar diam, atau slideshow bukan hasil akhir.

## Aturan kerja

- Ikuti MASTER_PROMPT v2.0 sebagai spesifikasi utama.
- Ikuti struktur repositori yang telah ditetapkan. Jangan menambah file atau folder tanpa kebutuhan teknis yang jelas.
- Kerjakan bertahap. Selesaikan dan buktikan satu tahap sebelum melanjutkan.
- Periksa isi repo dan lingkungan sebelum membuat perubahan.
- Jangan mengarang kemampuan, hasil, kompatibilitas, versi, biaya, sumber, atau status pengujian.
- Tandai hal yang belum diketahui sebagai belum terverifikasi.
- Jangan menghapus atau mengganti pekerjaan yang benar tanpa alasan dan pemeriksaan dampak.
- Jangan meminta pengguna menulis kode, menjalankan terminal, membuat aset, mengatur keyframe, atau mengedit video secara manual.
- Jangan meminta pengguna memakai aplikasi animasi atau editor video terpisah.
- Jangan mengaktifkan layanan berbayar tanpa persetujuan.
- Simpan kredensial hanya melalui mekanisme rahasia yang sesuai. Jangan masukkan API key atau token ke Git, log, atau artefak publik.
- Semua dokumentasi Markdown harus tanpa format teks tebal. Gunakan bahasa singkat, jelas, padat, dan faktual.
- Jangan membuat dokumentasi yang mengulang isi file lain tanpa manfaat operasional.

## Spesifikasi video

- Durasi target: 45–60 detik.
- Rasio: 9:16.
- Resolusi akhir: 1080 × 1920.
- Frame rate: 30 FPS.
- Kontainer: MP4.
- Video: H.264.
- Audio: AAC.
- Render resolusi rendah boleh digunakan untuk uji awal. Naikkan ke resolusi akhir setelah stabil.
- Hasil akhir harus memiliki gerakan karakter, gerakan kamera, pergantian adegan, narasi, musik, efek suara, dan subtitle.

## Alur produksi

Hubungkan seluruh tahap berikut dalam satu alur:

1. Buat atau terima ide.
2. Riset topik.
3. Verifikasi fakta dan sumber.
4. Pilih ide yang layak.
5. Tulis naskah.
6. Susun storyboard.
7. Rancang karakter dan aksesori.
8. Rancang properti.
9. Bangun lingkungan 3D.
10. Susun adegan.
11. Rancang kamera.
12. Buat animasi.
13. Hasilkan narasi.
14. Hasilkan atau pilih musik yang legal.
15. Hasilkan efek suara.
16. Buat subtitle dari audio final.
17. Komposisikan dan render video.
18. Jalankan pemeriksaan kualitas.
19. Perbaiki kegagalan pada tahap terkait.
20. Hasilkan dan verifikasi MP4 akhir.

Setiap tahap harus menghasilkan data atau artefak yang dipakai tahap berikutnya. Hindari proses yang berdiri sendiri dan tidak terhubung.

## Ide, riset, dan fakta

Gunakan empat kelompok topik:
- Survival dan ancaman tersembunyi.
- Psikologi dan manipulasi sosial.
- Anomali sejarah dan peristiwa nyata.
- Mekanisme tersembunyi dalam kehidupan sehari-hari.

Pertimbangkan pola premis: kebiasaan yang bertentangan, pilihan yang mustahil, atau sebab kecil dengan akibat besar.

Setiap kandidat ide memuat judul, premis, hook, konflik, taruhan, mekanisme, potensi visual, sumber fakta, dan kelayakan produksi.

Untuk cerita faktual:
- Gunakan sumber yang dapat diperiksa, seperti dokumen resmi, penelitian, arsip, publikasi institusi, dan laporan investigasi tepercaya.
- Bedakan fakta terverifikasi, interpretasi, hipotesis, dan rekonstruksi dramatis.
- Jangan membuat sumber, kutipan, angka, atau kejadian.
- Jika cerita bersifat hipotetis, tandai sebagai simulasi.
- Simpan sumber dan status verifikasi dalam data produksi.

## Naskah dan cerita

Genre dapat mencakup dokumenter mikro, psikologi perilaku, simulasi hipotetis, komedi absurd, humor kering, misteri, dan edukasi faktual.

Naskah harus memiliki konflik yang jelas, hook langsung, informasi yang dibuka bertahap, hubungan sebab-akibat yang mudah dipahami, adegan konkret, dan penutup yang kuat. Hapus kalimat yang tidak memberi informasi atau fungsi dramatik.

Kerangka waktu acuan:
- 0–5 detik: hook.
- 6–15 detik: eskalasi.
- 16–28 detik: asumsi awal mulai dipatahkan.
- 29–45 detik: mekanisme atau pengungkapan.
- 46–60 detik: kesimpulan.

Sesuaikan naskah dengan durasi audio yang benar-benar dihasilkan. Jangan memaksakan pembagian waktu jika isi cerita membutuhkannya.

## Desain visual

Gunakan pendekatan hybrid 2.5D:
- Karakter 2D.
- Lingkungan dan ruang 3D.
- Properti 2D atau 3D sesuai fungsi adegan.

Karakter utama:
- Tubuh putih sederhana.
- Kepala relatif besar.
- Outline hitam.
- Mata sederhana dengan pupil yang dapat bergerak.
- Alis dan mulut yang dapat berubah.
- Bukan anatomi manusia realistis.

Buat karakter secara modular: kepala, tubuh, mata, pupil, alis, mulut, dan aksesori.

Ekspresi minimum: normal, bingung, terkejut, takut, panik, marah, curiga, senang, dan lega.

Aksesori harus membantu menunjukkan identitas, profesi, status, atau peran. Properti harus membantu aksi, penjelasan, metafora, emosi, transisi, atau informasi visual.

Gunakan komposisi sederhana, kontras jelas, pencahayaan lingkungan, bayangan kontak, dan kedalaman ruang. Hindari karakter manusia realistis dan elemen yang tidak mendukung narasi.

## Kamera dan gerakan

Gunakan gerakan kamera yang mendukung cerita: push-in, pull-out, zoom, pan, orbit, tracking, foreground wipe, shake, close-up, dan wide shot.

Sudut kamera dapat berupa eye-level, low angle, high angle, Dutch angle, atau extreme close-up jika memang diperlukan.

Karakter 2D harus tetap menghadap kamera dan tidak terlihat hanya sebagai sisi tipis. Jaga keterbacaan wajah, subtitle, dan aksi. Hindari gerakan kamera yang tidak memiliki tujuan naratif.

## Narasi dan audio

Narasi harus jelas, alami, dan sesuai durasi. Gunakan kalimat pendek atau sedang, kata kerja aktif, serta variasi tempo dan penekanan. Kejelasan lebih penting daripada mengejar kecepatan bicara tertentu.

Musik mendukung emosi dan tidak menutupi narasi. Efek suara dapat mencakup pop, whoosh, click, impact, bounce, ding, transisi, dan ambience.

Gunakan audio yang legal. Periksa lisensi dan sumber. Jika sumber tidak tersedia, gunakan alternatif yang dapat dipertanggungjawabkan. Jangan menganggap layanan TTS atau aset berbayar gratis.

## Subtitle

Subtitle harus:
- Dibuat dari timestamp audio final.
- Sinkron dengan ucapan.
- Mudah dibaca pada layar ponsel.
- Menggunakan sans-serif yang tegas.
- Menggunakan warna dan penekanan secara terkontrol.
- Memiliki outline atau bayangan yang cukup.
- Berada dalam safe area.

Jangan memperkirakan timestamp hanya dari teks naskah.

## Rendering dan pemeriksaan kualitas

Gunakan teknologi yang terbukti tersedia dan sesuai dengan batas runtime. FFmpeg dapat digunakan untuk pemrosesan dan penggabungan audio-video jika kompatibel.

Periksa setidaknya:
- File MP4 benar-benar ada dan dapat dibuka.
- Resolusi, rasio, frame rate, codec, dan durasi sesuai.
- Audio ada, sinkron, dan tidak terpotong.
- Subtitle sinkron dan terbaca.
- Ada gerakan nyata, bukan slideshow.
- Kamera dan pergantian adegan berfungsi.
- Karakter dan properti konsisten.
- Tidak ada frame hitam, frame beku, kerusakan, atau kesalahan muxing yang tidak disengaja.

Gunakan FFprobe atau pemeriksaan setara untuk metadata. Metadata saja tidak membuktikan kualitas visual. Periksa sampel frame dan audio jika alat tersedia. Jangan menyatakan QA lulus tanpa bukti pemeriksaan.

## Kelayakan dan batas runtime

Sebelum implementasi produksi penuh, periksa:
- Repository dan file yang sudah ada.
- GitHub Actions dan batas runtime yang berlaku.
- Python dan dependensinya.
- FFmpeg dan FFprobe.
- Kemampuan renderer 2D/3D pada runner yang tersedia.
- Kebutuhan CPU, RAM, dan GPU.
- Integrasi Claude, akses GitHub, autentikasi, dan izin.
- TTS, musik, efek suara, penyimpanan aset, serta penyimpanan MP4.
- Biaya, batas penggunaan, dan alternatif.

Jangan menganggap Claude Agent Skill otomatis memiliki akses GitHub atau dapat menjalankan workflow. Verifikasi koneksi dan izin yang benar-benar tersedia.

Jika render 3D penuh tidak layak, uji pendekatan 2.5D yang lebih ringan tanpa mengubah identitas visual. Catat bukti dan alasan sebelum mengubah rancangan.

## Pemulihan kegagalan

Saat tahap gagal:
1. Catat tahap, pesan kesalahan, dan log yang relevan.
2. Tentukan penyebab yang dapat dibuktikan.
3. Perbaiki bagian yang terkait.
4. Jalankan ulang pengujian yang diperlukan.
5. Batasi percobaan berulang dan penggunaan layanan berbayar.
6. Gunakan ulang hasil yang masih valid.
7. Jangan mengulang seluruh produksi jika hanya satu tahap yang gagal.
8. Laporkan masalah yang belum terselesaikan.

## Operasi GitHub

GitHub menjadi pusat kode dan eksekusi melalui Actions jika kelayakannya terbukti.

Workflow produksi harus menerima topik, membuat ide jika input kosong, menjalankan alur produksi, memvalidasi MP4, mengunggah hasil sebagai artifact, dan menyimpan laporan produksi.

Artifact Actions bukan penyimpanan permanen. Periksa batas ukuran dan masa retensinya. Jangan menyatakan integrasi berjalan sebelum workflow benar-benar dijalankan dan hasilnya diperiksa.

## Pelaporan tahap

Setelah setiap tahap, laporkan:
- File yang dibuat atau diubah.
- Pemeriksaan atau pengujian yang benar-benar dijalankan.
- Hasil aktual.
- Masalah yang ditemukan.
- Hal yang belum terverifikasi.
- Langkah berikutnya.

Jangan melanjutkan ke tahap berikutnya sebelum hasil tahap saat ini dapat diperiksa. Jangan menyatakan proyek selesai sebelum MP4 akhir dapat diunduh, diputar, dan lolos pemeriksaan teknis serta visual yang tersedia.
