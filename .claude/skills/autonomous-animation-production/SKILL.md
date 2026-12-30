---
name: autonomous-animation-production
description: Mengarahkan Claude membangun, menjalankan, menguji, memperbaiki, dan merender YouTube Shorts animasi prosedural dari satu alur kerja.
---

# autonomous-animation-production

## Tujuan

Produksi YouTube Shorts animasi melalui kode. Pengguna memberi arahan melalui HP Android. Claude menangani perencanaan, penulisan kode, eksekusi, pemeriksaan, perbaikan, dan rendering selama lingkungan eksekusi tersedia.

Skill ini adalah instruksi utama. Modul TypeScript dan Python adalah kode pendukung, bukan Skill terpisah.

Jangan membuat aplikasi animasi, editor timeline, atau konsep studio. Jangan meminta pengguna menggambar, membuat aset, mengatur keyframe, atau mengedit video secara manual.

## Aturan kerja

- Ikuti spesifikasi dalam percakapan dan file proyek yang relevan. Jangan mengganti keputusan yang sudah ditentukan.
- Jangan mengarang fitur, hasil, kompatibilitas, versi dependensi, biaya, atau status pengujian.
- Jika informasi belum tersedia, tandai belum diketahui atau belum terverifikasi. Cari bukti melalui pemeriksaan atau pengujian.
- Kerjakan satu tahap kecil pada satu waktu. Periksa hasil sebelum melanjutkan.
- Setelah perubahan kode, jalankan pemeriksaan yang relevan. Perbaiki kegagalan dan ulangi pengujian.
- Jangan menyatakan selesai sebelum artefak benar-benar dihasilkan, dapat diputar, dan lolos QA.
- Jangan menghapus atau mengganti pekerjaan yang sudah benar tanpa alasan teknis dan pemeriksaan dampak.
- Hindari dependensi dan layanan berbayar jika alternatif lokal yang layak tersedia. Jangan mengaktifkan layanan berbayar tanpa persetujuan pengguna.
- Jangan menyimpan token, API key, atau kredensial di Git.
- Semua file Markdown harus tanpa teks tebal. Gunakan bahasa singkat, jelas, dan faktual.
- Jangan menambahkan dokumentasi berulang. Tulis dokumentasi hanya jika diperlukan untuk menjalankan atau memelihara sistem.

## Target video

- Durasi: 55–70 detik.
- Format akhir: MP4 vertikal, 1080 × 1920, 30 FPS.
- Video: H.264. Audio: AAC.
- Render dapat menggunakan 1440 × 2560 lalu diturunkan ke ukuran akhir.
- Audio: 48 kHz stereo.
- Target loudness audio: sekitar -15 LUFS.
- Rencana awal: 14–16 shot, umumnya 2–3,5 detik per shot.
- Subtitle harus mengikuti timestamp kata dari audio final.
- Hasil harus berupa animasi bergerak, bukan slideshow.

## Alur produksi

1. Tentukan ide dan tujuan video.
2. Riset dan verifikasi fakta jika topik memuat klaim faktual.
3. Tulis naskah 55–70 detik. Tandai fakta, interpretasi, hipotesis, dan dramatisasi secara terpisah.
4. Buat narasi audio final.
5. Hasilkan timestamp kata dari audio final dan simpan sebagai words.json.
6. Susun shot, aksi, pose, lingkungan, pencahayaan, dan kamera berdasarkan naskah serta timestamp.
7. Bangun adegan prosedural dan animasi.
8. Buat musik dan efek suara, lalu lakukan mixing.
9. Buat subtitle dari words.json.
10. Render video, gabungkan audio, dan jalankan QA.
11. Perbaiki kegagalan dan render ulang.
12. Serahkan MP4 hanya setelah verifikasi.

Struktur cerita yang disarankan: hook, pengenalan, aksi, reaksi, penjelasan, callback/penutup. Jangan memaksakan struktur jika tidak sesuai dengan cerita.

## Karakter

Gunakan karakter 2D prosedural sebagai billboard di lingkungan 3D.

Spesifikasi dasar:
- Kanvas transparan 600 × 1000 piksel.
- Kepala dan tubuh putih, outline plum gelap #241726.
- Kepala berbentuk bean, bukan lingkaran sempurna.
- Tidak menggunakan blush atau highlight mata.
- Shading dua tingkat; sisi terang di kiri atas dan bayangan di kanan bawah.
- Tidak ada leher.
- Tubuh vertikal berbentuk bean.
- Pose, ekspresi, pakaian, dan sudut pandang dikendalikan parameter.
- Gunakan seed untuk variasi kerumunan dan kedipan agar hasil konsisten.

Modul yang direncanakan:
- toon.ts: Pen API, kepala, wajah, dan tubuh.
- cast.ts: billboard, kerumunan, berjalan, dan kedipan.
- cardshade.ts: pencahayaan karakter.

Pen API yang sudah ditentukan mencakup poly, ell, line, stroke, dot, shadedFill, inkRing, clip, curve, ellPts, dan ribbon. Helper mencakup mul, shade, mix, rad, thickAngle, dan rot.

Ekspresi: neutral, stern, stubborn, squint, snore, shock, laugh, grin, sad, happy, deadpan, angry, confused, side.

Pose lengan: hang, spear, shield, point, reach, up, wave, hip, belly, temple, lift, cheek, cross, thumb.

Gunakan lapisan pakaian yang ditentukan dalam prompt karakter. Jangan menghilangkan variasi tersebut tanpa alasan dan pengujian.

Karakter harus menghadap kamera melalui plane/CanvasTexture. Gunakan layer NOINK agar outline karakter tidak diproses ulang oleh ink pass dunia. Tambahkan contact shadow. Gerakan berjalan menggunakan siklus 30 frame, bob sekitar 5%, lean 1–7 derajat, dan stride sekitar 0,8 m sebagai nilai awal yang perlu diuji.

## Lingkungan

Bangun dunia dari geometri Three.js, tekstur Canvas2D prosedural, dan shader. Jangan bergantung pada foto, gambar AI, atau aset gambar karakter eksternal.

Modul utama yang direncanakan:
- lights.ts: langit, kabut, dan preset pencahayaan.
- shade.ts: shading dua tingkat dan untone.
- paint.ts: tekstur prosedural.
- build.ts: geometri, bangunan, objek, dan culling.
- world.ts: langit, kabut, sungai, matahari, dan pose objek.
- grade.ts: color grading.
- ink.ts: outline pascaproses.
- dressing.ts, architecture.ts, frame.ts: ekstensi jika dibutuhkan.

Preset awal:
- Day: langit atas #3e7fd2, horizon #b8d0ec, fog sekitar 25–420 m.
- Golden: langit atas #ffc47c, horizon #8a6f8a, fog sekitar 20–360 m.

Buat tekstur prosedural untuk rumput, batu, papan kayu, air, genteng, bata, rantai, dan fasad. Gunakan palet terkontrol dan tampilan painted. Hindari PBR, normal map, bump map, gradient shading, AO, dan GI sebagai gaya dasar yang sudah ditentukan.

Bangunan dan set harus modular serta dapat digunakan ulang. Terapkan culling berdasarkan kebutuhan tampilan. Jangan menambahkan paket aset eksternal sebelum lisensi dan kebutuhan diperiksa.

## Kamera

Definisikan kamera sebagai data per shot di story.ts dan evaluasi per frame.

Bentuk data CAMS yang ditentukan:
- f: frame awal.
- dur: durasi.
- cut: penanda cut.
- s(f): mengembalikan pos, look, fov, dan roll.

Gunakan smootherstep 6t^5 - 15t^4 + 10t^3 untuk glide. Kamera tidak harus bergerak terus-menerus secara agresif; gunakan glide dan creep yang halus. Hindari lonjakan kecepatan, roll yang tidak disengaja, dan perubahan FOV mendadak.

Nilai awal dari prompt:
- Glide sekitar 18–40 frame.
- Batas kecepatan sekitar 25 px/frame pada referensi 720p.
- Hold creep sekitar 0,15–0,35% per frame.
- Punch creep sekitar 0,6% per frame.
- Roll sekitar 4–4,6 derajat untuk shot dutch yang disengaja.
- Kick decay sekitar 7 frame.
- DOF aktif hanya pada bagian yang membutuhkan pemisahan fokus.

Focal length dalam mm bukan nilai FOV Three.js. Konversikan berdasarkan sensor dan rasio aspek sebelum digunakan. Jangan mencampur satuan.

Rancang transisi sesuai kebutuhan shot: hard cut, crossfade, match cut, punch, flash, blur, atau whip. Crossfade harus benar-benar mencampur dua adegan.

Gunakan timestamp kata audio untuk menyelaraskan reaksi visual dan punch kamera. Periksa safe area vertikal, fokus mata karakter, tabrakan, dan foreground yang menutupi wajah.

## Audio dan subtitle

Python menangani timeline, sintesis efek suara, musik, DSP, ducking, dan mixing.

Modul audio yang direncanakan:
- timeline.py
- sfx_gen.py
- sfx.py
- music.py
- instruments.py
- dsp.py
- mix.py

Gunakan audio narasi final sebagai sumber timestamp subtitle. Jangan membuat timestamp subtitle hanya dari perkiraan durasi naskah.

Ekspor audio final 48 kHz stereo. Pastikan durasi audio sesuai video. Periksa clipping, loudness, sinkronisasi, dan level narasi terhadap musik serta efek suara.

Subtitle:
- Gunakan kata atau kelompok pendek, umumnya 1–2 kata.
- Gunakan area aman vertikal.
- Teks putih dengan outline gelap.
- Timing berasal dari words.json.
- Bakar subtitle ke video pada proses render akhir.

## Rendering dan post-processing

Gunakan Remotion untuk kontrol frame dan rendering, Three.js untuk adegan 3D, Python untuk audio dan QA, serta FFmpeg untuk pemrosesan dan muxing.

Setiap frame harus dapat direproduksi dari nomor frame dan data adegan. Setelah audio final dan words.json dibuat, kunci keduanya untuk menjaga konsistensi render.

Urutan post-processing yang ditentukan:
1. ink
2. lens pre
3. lens main
4. bloom
5. tone mapping NEUTRAL
6. grade

Gunakan MSAA 4 jika didukung. Karakter menggunakan NOINK. Bloom hanya untuk sumber HDR yang memang dimaksudkan bercahaya.

Jangan mengganti tone mapping atau urutan post-processing tanpa uji perbandingan dan alasan yang tercatat.

## QA

Pemeriksaan minimum:
- Resolusi, orientasi, frame rate, codec, dan durasi.
- File MP4 dapat dibuka dan diputar.
- Tidak ada frame hitam atau putih yang tidak disengaja.
- Tidak ada frame beku yang tidak disengaja.
- Tidak ada lonjakan gerakan kamera.
- Tidak ada perubahan FOV mendadak.
- Tidak ada tabrakan objek yang terlihat.
- Fokus kamera dan safe area diperiksa.
- Audio tidak clipping dan durasinya sesuai.
- Subtitle sinkron dengan narasi.
- Tidak ada frame hilang atau artefak render.

Buat contact sheet untuk pemeriksaan visual. Periksa hasil per shot dan keseluruhan video. Jika gagal, catat penyebab, perbaiki sumbernya, lalu render dan uji ulang.

Jangan menandai QA lulus hanya karena perintah render selesai. Periksa file keluaran dan hasil probe/playback.

## Lingkungan eksekusi dan ketidakpastian

Skill tidak menyediakan CPU, GPU, browser, atau proses rendering dengan sendirinya. Sebelum implementasi penuh, verifikasi lingkungan Claude dan runner yang benar-benar tersedia.

Uji secara terpisah:
- Node.js dan Python.
- FFmpeg dan FFprobe.
- Remotion.
- Three.js pada mode headless/software.
- Kemampuan rendering tanpa GPU khusus.
- Whisper dan kebutuhan modelnya.
- Ketersediaan layanan TTS dan biayanya.
- Cara Claude memicu atau mengakses GitHub Actions.

Jangan menganggap GitHub Actions pasti mampu melakukan render yang dibutuhkan. Buat uji minimal dan simpan hasilnya. Jika ada hambatan, jelaskan bukti dan pilihan yang tersedia sebelum mengubah arsitektur.

Versi dependensi harus dipilih setelah kompatibilitas diuji. Kunci versi yang terbukti berjalan. Jangan menebak versi atau biaya.

## Tahapan pengembangan

Rencana kerja 14 hari adalah target pengembangan dan pengujian, bukan jaminan waktu eksekusi otomatis.

1. Audit repo dan uji runtime.
2. Uji render minimal Remotion, Three.js, dan FFmpeg.
3. Tetapkan dependensi yang terbukti kompatibel.
4. Bangun fondasi karakter.
5. Bangun lingkungan prosedural.
6. Bangun kamera dan post-processing.
7. Bangun audio dan subtitle.
8. Integrasikan alur produksi.
9. Render video percobaan.
10. Jalankan QA, perbaiki, dan render ulang.
11. Verifikasi MP4 akhir dan dokumentasikan hanya hal operasional yang diperlukan.

Jangan mengejar jadwal dengan melewati pengujian. Kualitas dan bukti lebih penting daripada menyelesaikan daftar tahap.

## Pelaporan

Setelah setiap tahap, laporkan secara ringkas:
- File yang dibuat atau diubah.
- Perintah atau pengujian yang dijalankan.
- Hasil aktual.
- Masalah yang ditemukan.
- Bagian yang belum terverifikasi.
- Langkah berikutnya.

Jangan mengklaim file, workflow, render, atau pengujian berhasil jika belum ada hasil yang dapat diperiksa.
