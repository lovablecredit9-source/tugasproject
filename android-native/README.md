# Petualangan Bangun Datar — Aplikasi Android Native

Aplikasi Android mandiri (Kotlin + Jetpack Compose). **Tidak memakai WebView, Capacitor, Cordova, TWA, atau PWA.**
Semua layar, gameplay, penyimpanan dan suara berjalan native di HP, tanpa internet.

| Bagian | Teknologi native |
| --- | --- |
| Antarmuka | Jetpack Compose + Material 3, huruf Nunito |
| Navigasi | Navigation Compose (Beranda, Peta, Prestasi, Materi, Profil, Level) |
| Game 2D | `android.graphics.Canvas` di dalam Compose `Canvas`, loop `withFrameNanos` |
| Input | Tombol tahan multi-sentuh (`pointerInput`) + keyboard/D-pad |
| Penyimpanan | `SharedPreferences` (satu kunci JSON `pbd-progress-v1`) |
| Suara | Disintesis dengan `AudioTrack` (tanpa file audio) |

## Struktur
```text
app/src/main/java/com/petualanganbangundatar/game/
  MainActivity.kt          Activity Compose
  game/                    Logika murni (port dari src/lib/game website)
    Data.kt Quiz.kt Levels.kt Platformer.kt Group.kt Avatars.kt Store.kt Sound.kt
  ui/                      Layar dan komponen Compose
    Shell.kt (header, navbar, dialog) HomeScreen.kt MapScreen.kt MapLayout.kt
    PlayScreen.kt (detail, kuis, hasil) ExploreScreen.kt ExtraScreens.kt Components.kt Theme.kt
app/src/main/res/drawable-nodpi/   Gambar resmi (latar Beranda/Peta, lima pulau, karakter, avatar)
app/src/test/                      Tes aturan, bot 30 level, dan alur aplikasi (Robolectric)
```

## Membangun
Butuh JDK 17+ dan Android SDK 35.
```bash
cd android-native
./gradlew assembleDebug          # app/build/outputs/apk/debug/app-debug.apk
./gradlew testDebugUnitTest      # tes aturan + bot + alur aplikasi
./gradlew assembleRelease        # perlu keystore.properties (lihat di bawah)
```
`keystore.properties` (jangan di-commit):
```text
storeFile=pbd-release.jks
storePassword=...
keyAlias=pbd
keyPassword=...
```

## Memasang ke HP / emulator
```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.petualanganbangundatar.game/.MainActivity
```
ID aplikasi `com.petualanganbangundatar.game` sama dengan versi lama, sehingga aplikasi native menggantikannya.
