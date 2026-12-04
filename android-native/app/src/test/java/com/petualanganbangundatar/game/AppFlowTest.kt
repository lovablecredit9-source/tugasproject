package com.petualanganbangundatar.game

import android.graphics.Bitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.petualanganbangundatar.game.game.ProgressCodec
import com.petualanganbangundatar.game.game.buildQuestions
import com.petualanganbangundatar.game.game.newProgress
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Alur nyata aplikasi native: profil → Beranda → Peta → Level 1 → eksplorasi → kuis → hasil → profil → simpan ulang. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w392dp-h850dp-xhdpi")
class AppFlowTest {
    @get:Rule val rule = createAndroidComposeRule<MainActivity>()
    private val dir = File(System.getProperty("screens.dir") ?: "build/screens").apply { mkdirs() }

    private fun shot(name: String) {
        rule.waitForIdle()
        val roots = rule.onAllNodes(isRoot())
        val n = roots.fetchSemanticsNodes().size
        // Ambil jendela teratas yang bisa digambar (dialog lebih dulu, lalu layar utama).
        for (i in n - 1 downTo 0) {
            val bmp = runCatching { roots[i].captureToImage().asAndroidBitmap() }.getOrNull() ?: continue
            File(dir, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
            return
        }
    }

    // Gulir ke tombol lalu jalankan aksi kliknya (navigasi bawah bisa menutupi tepi bawah layar uji).
    private fun tap(tag: String) = rule.onNodeWithTag(tag, useUnmergedTree = true).performScrollTo().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)

    @Test fun fullAdventureFlow() {
        // 1. Pemain baru: dialog profil, saldo awal nol.
        rule.onNodeWithText("Halo, Petualang Baru!").assertExists()
        shot("01-profil-baru")
        rule.onNodeWithTag("setup-name").performTextInput("Dina")
        rule.onNodeWithContentDescription("Anak perempuan berkacamata").performClick()
        rule.onNodeWithText("MULAI BERMAIN").performClick()
        rule.onNodeWithContentDescription("Profil Dina").assertExists()
        assertEquals(listOf(0, 0, 0), rule.activity.store.progress.let { listOf(it.stars, it.diamonds, it.xp) })
        shot("02-beranda")

        // 2. Papan Kenali Bangun Datar → Materi.
        rule.onNodeWithTag("board-hotspot").performClick()
        rule.onNodeWithText("YUK, KENALI BENTUK!").assertExists()
        shot("03-materi")
        rule.onNodeWithTag("nav-prestasi").performClick()
        rule.onNodeWithText("PRESTASI PETUALANGAN").assertExists()
        shot("04-prestasi")

        // 3. Peta: Level 1 terbuka, Level 2 terkunci.
        rule.onNodeWithTag("nav-peta").performClick()
        rule.onNodeWithContentDescription("Level 1 — mulai").assertExists()
        rule.onNodeWithContentDescription("Level 2 terkunci").assertExists()
        rule.onNodeWithContentDescription("Level 30 terkunci").assertExists()
        shot("05-peta")
        rule.onNodeWithContentDescription("Level 2 terkunci").performClick()
        rule.onNodeWithText("Level terkunci").assertExists()
        rule.onNodeWithText("MENGERTI").performClick()

        // 4. Detail Level 1 → eksplorasi dengan kontrol sentuh.
        rule.onNodeWithTag("level-1").performClick()
        rule.onNodeWithText("Gerbang Pulau Bentuk").assertExists()
        shot("06-detail-level")
        // Eksplorasi (kanvas + kontrol sentuh) diuji langsung di emulator Android; fisikanya diuji AutoplayTest.
        rule.onNodeWithTag("level-play").assertExists()
        rule.onNodeWithContentDescription("Kembali ke Peta").performClick()

        // 5. Eksplorasi dianggap selesai (bot di AutoplayTest membuktikan levelnya bisa diselesaikan), lalu kuis 5 soal.
        rule.runOnUiThread { rule.activity.store.markExplored(1) }
        rule.onNodeWithTag("level-1").performClick()
        tap("quiz-direct")
        val qs = buildQuestions(1)
        shot("09-kuis")
        val wrong = (qs[0].answer + 1) % qs[0].options.size
        tap("option-$wrong")
        rule.onNodeWithText("Belum tepat ✘ — coba pilih jawaban lain.").assertExists()
        shot("10-kuis-salah")
        qs.forEachIndexed { i, q ->
            tap("option-${q.answer}")
            if (i == 0) shot("11-kuis-benar")
            tap("quiz-next")
        }
        rule.onNodeWithText("LEVEL SELESAI!").assertExists()
        shot("12-hasil")
        val p = rule.activity.store.progress
        assertEquals(listOf(1), p.completed)
        assertEquals(2, p.bestStars[1])
        assertTrue(p.stars == 2 && p.xp == 40)

        // 6. Lanjut ke Level 2 yang sekarang terbuka.
        tap("result-next")
        rule.onNodeWithText("Taman Papan Bentuk").assertExists()

        // 7. Edit profil, identitas kelompok.
        rule.onNodeWithTag("nav-profil").performClick()
        shot("13-profil")
        tap("edit-profile")
        rule.onNodeWithTag("edit-name").performTextClearance()
        rule.onNodeWithTag("edit-name").performTextInput("Bima")
        rule.onNodeWithContentDescription("Anak petualang").performClick()
        shot("14-edit-profil")
        rule.onNodeWithTag("edit-save").performClick()
        rule.onNodeWithTag("profile-name").assertTextEquals("Bima")
        rule.onNodeWithTag("group-card").performScrollTo()
        rule.onNodeWithText("NIM: 2483207041", substring = true).assertExists()
        rule.onNodeWithText("Dosen Pengampu: Uli Rizki, M.Kom").assertExists()
        shot("15-identitas-kelompok")

        // 8. Tutup-buka ulang: data tetap.
        rule.activityRule.scenario.recreate()
        rule.onNodeWithContentDescription("Profil Bima").assertExists()
        val after = rule.activity.store.progress
        assertEquals(listOf("Bima", "petualang"), listOf(after.name, after.avatar))
        assertEquals(listOf(1), after.completed)
        rule.onNodeWithTag("nav-peta").performClick()
        rule.onNodeWithContentDescription("Level 1 — selesai").assertExists()
        rule.onNodeWithContentDescription("Level 2 — mulai").assertExists()
        shot("16-peta-setelah-buka-ulang")
        rule.onNodeWithTag("nav-beranda").performClick()
        rule.onNodeWithContentDescription("Pengaturan").performClick()
        shot("17-pengaturan")
    }

    @Test fun codecRoundTripsAndRejectsGarbage() {
        val p = newProgress().copy(name = "Dina", completed = listOf(1, 2), bestStars = mapOf(1 to 3), stars = 3, xp = 50)
        assertEquals(p, ProgressCodec.decode(ProgressCodec.encode(p)))
        assertEquals(newProgress(), ProgressCodec.decode("bukan json"))
    }
}
