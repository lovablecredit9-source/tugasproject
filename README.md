# Petualangan Bangun Datar

Game edukasi petualangan berbahasa Indonesia untuk anak SD kelas 2–3. **Jelajahi Dunia, Temukan Bentuknya!**

## Tujuan pembelajaran
Mengenal persegi, persegi panjang, segitiga, lingkaran, sisi dan sudut, serta bentuk dalam kehidupan sehari-hari.

## Teknologi
React 19, TypeScript, Vite, TanStack Start/Router, Tailwind CSS, vite-plugin-pwa, Capacitor Android. Kerangka bawaan TanStack dipertahankan; tidak ada App.tsx/router tambahan.

## Fitur dan status
- Beranda dan peta dengan lima pulau menggunakan gambar asli dosen.
- Navigasi Beranda/Peta/Prestasi/Materi/Profil, pengaturan, informasi misi dan koleksi.
- Level pertama dapat dipilih; level lain memberi informasi terkunci. Gameplay lengkap belum disediakan pada tahap pertama.
- Profil, saldo, misi, koleksi, dan lencana merupakan data contoh, bukan kemajuan tersimpan.
- Instalasi web dengan dialog browser bila tersedia; petunjuk manual bila tidak.
- PWA offline dikonfigurasi untuk halaman publik dan gambar yang telah dibuka. Tidak aktif di pratinjau Lovable.
- Konfigurasi Capacitor dan platform Android tersedia. **APK belum dibuat**, tombol unduh dinonaktifkan sampai file nyata tersedia.

## Struktur
```
src/routes/              halaman dan judul masing-masing
src/components/game/     tampilan dan kontrol game
src/lib/game/            data contoh, aturan, pengujian
src/assets/              karakter, background, pulau, maps, buttons,
                         icons, decorations, logo, sounds
src/lib/pwa.ts           pendaftaran offline dengan pengamanan pratinjau
public/                  manifest dan favicon
scripts/prepare-android.mjs
capacitor.config.ts
```

## Menjalankan
```sh
npm install
npm run dev
npm run test
npm run build
npm run preview
```
Build website menggunakan pipeline TanStack bawaan. Halaman publik diprerender ke dist/client. Jangan menambahkan rahasia atau mengganti berkas generated route tree.

## Aset resmi
Sumber: folder Google Drive dosen `18JvpvQAJYU2sWdVokLbijEkRob5aglIw`. Beranda, avatar, logo, dan lima pulau diambil dari gambar resmi. Potongan beranda mempertahankan karakter; pulau asli tidak digambar ulang. Sebagian aset pulau berupa potongan referensi yang sudah berisi label dan node; kontrol interaktif terpisah berada di bawah pulau. Asset JSON menunjuk gambar pada CDN; PNG asli tidak diregangkan. Untuk penggantian manual, masukkan gambar ke kategori aset, unggah dengan lovable-assets, lalu gunakan .url dari pointer yang dihasilkan. Jangan menghapus pointer tanpa menghapus aset melalui CLI.

## Instalasi dan offline
Terbitkan aplikasi di HTTPS. Pada Chrome Android, buka Profil → Install Sekarang. Jika dialog tidak didukung, gunakan menu ⋮ → Instal aplikasi/Tambahkan ke layar utama. Ikon dan mode standalone disediakan oleh manifest; splash mengikuti kemampuan sistem. Buka halaman dan gambar saat online terlebih dahulu sebelum mencoba offline. Offline dan dialog instalasi **belum diverifikasi pada domain terbit**. Pratinjau sengaja tidak mendaftarkan service worker.

## Android Studio dan APK
Pasang Node.js, Android Studio, Android SDK dan JDK sesuai persyaratan Capacitor 8.
```sh
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
node scripts/prepare-android.mjs
npx cap add android
npx cap sync android
npx cap open android
```
Jalankan `cap add` **hanya jika folder android belum ada**. Persiapan menyalin HTML/aset client ke dist dan mengunduh gambar resmi ke jalur lokal. Unduhan harus berhasil sebelum sync. Jangan menyebarkan dist hasil packaging Android sebagai pengganti keluaran website.

- Emulator: Android Studio → Device Manager → buat perangkat → Run.
- HP: aktifkan Developer Options dan USB debugging, hubungkan USB, izinkan komputer, pilih perangkat lalu Run.
- Debug APK: Build → Build App Bundle(s)/APK(s) → Build APK(s), atau `cd android && ./gradlew assembleDebug`. Hasil biasanya `android/app/build/outputs/apk/debug/app-debug.apk`.
- Release: Build → Generate Signed App Bundle/APK → APK → buat/pilih keystore → release. Simpan keystore dan password di luar repository.
- Ikon/splash native: ikon mipmap dan resources splash memakai gambar karakter resmi. Konfigurasi plugin SplashScreen/StatusBar telah disediakan; hasil native perlu diperiksa pada perangkat.
- Tombol kembali Android harus diuji pada navigasi dan dialog; sistem riwayat web digunakan. Belum diuji pada emulator/HP.
- Publikasikan APK nyata ke storage setelah build berhasil, lalu aktifkan tautan unduh dengan URL file yang benar. Jangan membuat tautan palsu.

## Pengujian
`npm run test` menguji aturan awal, level terkunci, batas PWA, navigasi dan hook mobile. Periksa Beranda → Mulai → Peta → Level 1 → level terkunci → kembali; kelima tab; pengaturan; pusat unduhan. Uji 360px, tablet, dan desktop; pastikan tidak ada horizontal scroll atau navigasi menutup konten. Setelah publikasi, uji instalasi, standalone, offline, pembaruan dan `/~oauth` yang tidak dicache. APK harus diuji terpisah.

## GitHub
Hubungkan satu repository public untuk kelompok melalui Lovable. Commit source, pointer aset, konfigurasi dan dokumentasi; jangan commit node_modules, dist, token, password, keystore atau local.properties. Source tersedia pada repository proyek ini; tidak ada APK final dalam repository.
