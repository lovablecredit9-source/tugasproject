# PETUALANGAN BANGUN DATAR

**Jelajahi Dunia, Temukan Bentuknya!**

Petualangan Bangun Datar merupakan aplikasi game edukasi interaktif untuk membantu siswa SD kelas 2–3 mempelajari berbagai bangun datar melalui aktivitas petualangan, eksplorasi, pengumpulan bentuk, permainan, dan kuis.

- Website: https://tugasproject.lovable.app
- Repository kelompok: https://github.com/lovablecredit9-source/tugasproject
- Aplikasi Android mandiri: proyek **`android-native/`**, Kotlin + Jetpack Compose, **bukan WebView**.

## Identitas kelompok

**Kelompok Karyawan**

| Anggota | NIM |
| --- | --- |
| Agung Fitriadi | 2483207003 |
| Khoniatul Mubarokah | 2483207041 |
| Irwan Efendi | 2483207075 |

**Mata Kuliah:** Pemrograman Mobile  
**Dosen Pengampu:** Uli Rizki, M.Kom.

Identitas kelompok adalah data tetap, terpisah dari nama dan avatar pemain.

## Tujuan aplikasi

Mengenalkan persegi, persegi panjang, segitiga, lingkaran, sisi dan sudut, serta bentuk geometri dalam kehidupan sehari-hari.

## Fitur yang tersedia

- Beranda dengan latar portrait/landscape, logo unggahan, dan papan interaktif menuju Materi.
- Peta lima pulau dan 30 level: Pulau Bentuk 1–6, Hutan Segi Empat 7–12, Pegunungan Segitiga 13–18, Danau Lingkaran 19–24, Kastil Geometri 25–30.
- Alur peta → detail → eksplorasi → lima soal kuis → hasil dan hadiah.
- Karakter berjalan dan melompat, gravitasi, platform, tabrakan, rintangan, koleksi bentuk, nyawa, checkpoint, dan bendera akhir.
- Kontrol sentuh/keyboard, jeda, ulang, suara sintetis dan mute.
- Profil dengan nama yang dapat diubah, sembilan avatar, XP, bintang, diamond, riwayat, koleksi dan prestasi.
- Pemain baru: Level 1, XP 0, Bintang 0, Diamond 0; level berikutnya dibuka melalui penyelesaian permainan, hadiah pengulangan tidak digandakan.
- Materi, Prestasi, Profil, Pengaturan dan lima menu navigasi.
- Website menyesuaikan HP/desktop; PWA dikonfigurasi untuk instalasi dan cache, tetapi instalasi/offline domain terbit masih perlu pengujian tersendiri.
- Android native memuat gambar, navigasi, gameplay dan penyimpanan lokal tanpa bergantung pada website.

## Teknologi

**Web:** React 19, TypeScript, Vite, TanStack Start/Router, Tailwind CSS v4, Vitest, vite-plugin-pwa.  
**Android:** Kotlin, Jetpack Compose, Navigation Compose, Canvas, SharedPreferences, AudioTrack, Gradle, Robolectric/JUnit.

Folder `android/` dan konfigurasi Capacitor adalah peninggalan percobaan lama; **bukan aplikasi yang dikumpulkan**. Gunakan `android-native/` untuk APK mandiri.

## Menjalankan website

Butuh Node.js 22+ dan npm, atau Bun dengan lockfile `bun.lock`.

```sh
git clone https://github.com/lovablecredit9-source/tugasproject.git
cd tugasproject
bun install --frozen-lockfile
bun run dev
```

Alternatif: `npm install` lalu `npm run dev`. Repository menggunakan `bun.lock`, bukan package-lock.

```sh
bun run test --maxWorkers=2
bun run build
bun run preview
```

Build mengikuti pipeline TanStack Start. Jangan mengganti server build hosted dengan bundle Capacitor lama.

### Gambar web ketika dijalankan di luar Lovable

Pointer `src/assets/**/*.asset.json` menyimpan identitas gambar resmi dan jalur `/__l5e/assets-v1/`. Di Lovable, jalur ini dilayani oleh hosting. Untuk clone di komputer sendiri, unduh salinan gambar ke `public/` sebelum menjalankan website:

```sh
node scripts/materialize-assets.mjs
```

Script hanya membaca pointer dan mengunduh gambar dari website resmi; tidak menggambar ulang atau mengubah pointer. Dalam ZIP pengumpulan, gambar sudah disertakan pada jalur `public/__l5e/assets-v1/`, sehingga tidak perlu diunduh lagi. Gambar serta font Android sudah berada di `android-native/app/src/main/res/`.

## Struktur folder

```text
src/routes/                 halaman TanStack dan metadata
src/components/game/        layar, peta, eksplorasi dan kontrol web
src/lib/game/               aturan, profil/progres, soal, peta, fisika, suara
src/assets/                 pointer logo, latar, pulau, karakter dan avatar
src/lib/pwa.ts              registrasi offline dengan pengamanan preview
public/                     favicon, manifest dan gambar lokal hasil materialisasi
android-native/             aplikasi Android Kotlin/Compose yang dikumpulkan
android/                    percobaan Capacitor lama, tidak digunakan sebagai APK
scripts/                    materialisasi gambar dan alat packaging lama
README.md                   informasi pengumpulan dan menjalankan proyek
roadmap.md                  pekerjaan selesai dan verifikasi yang masih tertunda
```

## Android native

Buka folder `android-native/` di Android Studio. Butuh JDK 17+ dan Android SDK 35; Gradle wrapper disertakan. Minimum Android 7.0 (API 24), ID `com.petualanganbangundatar.game`.

```sh
cd android-native
./gradlew testDebugUnitTest
./gradlew assembleDebug
```

APK debug: `android-native/app/build/outputs/apk/debug/app-debug.apk`. Di Windows, gunakan Android Studio atau jalankan wrapper melalui WSL.

Rilis bertanda tangan membutuhkan **kunci milik kelompok** serta `android-native/keystore.properties` yang disimpan pribadi; keduanya tidak disertakan pada repository/ZIP. Lihat `android-native/README.md`. Jangan membuat kunci baru untuk memperbarui aplikasi yang sudah terpasang dengan kunci lama.

```sh
./gradlew assembleRelease
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.petualanganbangundatar.game/.MainActivity
```

APK native debug/rilis dengan logo terbaru telah dibuat pada 4 Desember 2026 dan disediakan sebagai lampiran pengumpulan. Tidak dibangun ulang hanya untuk pembaruan dokumentasi ini. Laporan pengujian sebelumnya mencatat pemasangan di emulator Android 9, navigasi, profil, gerak/lompat/koleksi, kuis, hasil dan penyimpanan. Eksplorasi penuh dibuktikan bot 30 level; bukan permainan manual sampai bendera di emulator. Kelancaran suara/animasi di HP fisik belum diverifikasi.

## Penyimpanan dan batasan

- Web: satu penyimpanan lokal browser melalui progress store.
- Android: SharedPreferences lokal native.
- Tidak ada akun/backend bersama: progres web dan APK **tidak otomatis disinkronkan**.
- Suara dihasilkan kode; tidak ada file audio yang perlu diunduh.
- Gambar resmi dosen dan logo unggahan dipertahankan. Avatar tambahan dibuat pada tahap sebelumnya; bukan semua avatar berasal dari dosen.

## Keamanan dan pengumpulan

Jangan mengunggah `.env`, token, password, `local.properties`, keystore, `keystore.properties`, `node_modules`, cache atau hasil build. Root `.gitignore` dikelola platform; pengecualian Android ada di `android-native/.gitignore`. Periksa daftar berkas yang akan di-commit sebelum publikasi.

ZIP memuat sumber dari commit yang dicatat dalam laporan pengumpulan, ditambah salinan gambar resmi pada jalur pointer agar dapat dijalankan kembali. APK dibagikan terpisah dari sumber. Status publik, commit GitHub, Release dan ukuran/hash lampiran harus mengikuti hasil verifikasi, bukan asumsi dari adanya konfigurasi.
