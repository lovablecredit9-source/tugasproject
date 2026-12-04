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
- **APK debug nyata telah dibangun dengan Gradle** dan disediakan sebagai lampiran unduhan. Ini paket debug dari snapshot keluaran lokal yang sudah dikompilasi, bukan build web production/release. Website dan desain tidak diubah.
- Pusat unduhan dalam game belum dihubungkan ke hosting APK; gunakan lampiran file yang diberikan, bukan tombol yang masih nonaktif.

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
Sumber: folder Google Drive dosen `18JvpvQAJYU2sWdVokLbijEkRob5aglIw`. Beranda, avatar, dan lima pulau diambil dari gambar resmi. Logo tulisan Beranda dan ikon aplikasi (favicon, PWA, launcher Android) memakai dua gambar logo final yang diunggah kelompok. Potongan beranda mempertahankan karakter; pulau asli tidak digambar ulang. Sebagian aset pulau berupa potongan referensi yang sudah berisi label dan node; kontrol interaktif terpisah berada di bawah pulau. Asset JSON menunjuk gambar pada CDN; PNG asli tidak diregangkan. Untuk penggantian manual, masukkan gambar ke kategori aset, unggah dengan lovable-assets, lalu gunakan .url dari pointer yang dihasilkan. Jangan menghapus pointer tanpa menghapus aset melalui CLI.

## Instalasi dan offline
Terbitkan aplikasi di HTTPS. Pada Chrome Android, buka Profil → Install Sekarang. Jika dialog tidak didukung, gunakan menu ⋮ → Instal aplikasi/Tambahkan ke layar utama. Ikon dan mode standalone disediakan oleh manifest; splash mengikuti kemampuan sistem. Buka halaman dan gambar saat online terlebih dahulu sebelum mencoba offline. Offline dan dialog instalasi **belum diverifikasi pada domain terbit**. Pratinjau sengaja tidak mendaftarkan service worker.

## Android Studio dan APK
### APK debug yang dihasilkan
- Hasil: `android/app/build/outputs/apk/debug/app-debug.apk`.
- App ID: `com.petualanganbangundatar.game`; nama: Petualangan Bangun Datar; minimum Android 7.0 (API 24).
- Build: `assembleDebug` berhasil dengan JDK 21, Android SDK 36, dan Gradle 8.14.3. Tanda tangan debug diverifikasi dengan `apksigner`.
- Keluaran production hosted dilaporkan berhasil oleh pemeriksaan Lovable, tetapi berkas hasilnya tidak tersedia di terminal dan URL preview mengembalikan 401. Tidak menjalankan ulang build website secara manual di sandbox.
- Sebagai pengganti **khusus APK debug**, `scripts/snapshot-android.mjs` mengambil HTML lima halaman, chunk yang sudah dikompilasi, gambar resmi, dan font dari pratinjau lokal; menonaktifkan transport reload dan mengarahkan pemuatan halaman ke chunk lokal. Tidak memerlukan server pratinjau setelah dikemas. Jangan gunakan snapshot sebagai rilis production.
- Isi APK diperiksa lewat `python3 scripts/verify-apk.py`; Beranda → Mulai → Peta, lima pulau, level terbuka/terkunci, seluruh menu dan pengaturan diuji dari isi paket tanpa server game; tidak ditemukan error JavaScript. Sembilan tes aturan/navigasi lulus.
- APK berukuran 7.859.822 byte (7,50 MiB), SHA-256 `3ea85676b71a5d0842d1597e271529461618786e7d070123cd8f0411f288dde3`. Salinan unduhan bernama `Petualangan-Bangun-Datar-debug.apk`.
- **Pemasangan dan pembukaan native belum terverifikasi**: emulator tersedia tetapi boot tanpa akselerasi belum selesai; percobaan install belum dapat mengakses layanan package Android. Pengujian pada HP tetap diperlukan. Jangan menyimpulkan kompatibilitas semua HP dari keberhasilan Gradle atau pengujian browser.
- Instalasi HP: unduh lampiran APK, buka file, lalu izinkan "Instal aplikasi tidak dikenal" untuk browser/pengelola berkas bila diminta. Paket debug untuk pengujian, bukan distribusi Play Store.

Untuk mengulangi paket debug lokal ketika keluaran production belum tersedia:
```sh
node scripts/snapshot-android.mjs
npx cap sync android
cd android
./gradlew assembleDebug
```
Pada Windows gunakan `gradlew.bat assembleDebug`. Snapshot hanya boleh dibuat ketika server lokal berjalan dan `dist/client/index.html` production belum tersedia. Paket production tetap mengikuti langkah berikut.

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
Hubungkan satu repository public untuk kelompok melalui Lovable. Commit source, pointer aset, konfigurasi dan dokumentasi; jangan commit node_modules, dist, token, password, keystore atau local.properties. APK debug disediakan sebagai file unduhan terpisah, bukan dimasukkan ke repository source.
