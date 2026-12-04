package com.petualanganbangundatar.game

import com.petualanganbangundatar.game.game.*
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Aturan game native harus sama persis dengan versi website. Nilai acuan diambil dari logika TypeScript. */
class RulesTest {
    @Test fun seededGeneratorMatchesWebsite() {
        val r = seeded(42)
        assertEquals(0.6011037519201636, r(), 1e-15)
        assertEquals(0.44829055899754167, r(), 1e-15)
    }

    @Test fun level7QuestionsMatchWebsite() {
        val q = buildQuestions(7)
        assertEquals(listOf("Bentuk apakah ini?", "Ada berapa persegi pada gambar?", "Sisi-sisi persegi panjangnya…", "Ada 2 persegi. Berapa jumlah semua sudutnya?", "Layar televisi ini berbentuk apa?"), q.map { it.prompt })
        assertEquals(listOf("Lingkaran", "Persegi", "Persegi panjang", "Segitiga"), q[0].options)
        assertEquals(listOf(1, 0, 3, 2, 1), q.map { it.answer })
        assertEquals(listOf("7", "10", "8", "9"), q[3].options)
    }

    @Test fun mapsMatchWebsite() {
        val m = buildMap(13)
        assertEquals(6182.0, m.length, 0.0)
        assertEquals(listOf(25, 5, 6), listOf(m.platforms.size, m.hazards.size, m.items.size))
        assertEquals(Pt(6062.0, 205.0), m.flag)
        assertEquals(Item(0, 770.5, 122.0, Shape.SEGITIGA, null, true), m.items[0])
        val m30 = buildMap(30)
        assertEquals(listOf(8719, 41, 9, 10), listOf(m30.length.toInt(), m30.platforms.size, m30.hazards.size, m30.items.size))
    }

    @Test fun everyLevelHasFiveQuestionsAndValidAnswers() {
        for (n in 1..TOTAL_LEVELS) {
            val q = buildQuestions(n)
            assertEquals(5, q.size)
            q.forEach { assertTrue(it.answer in it.options.indices) }
        }
    }

    @Test fun newPlayerStartsAtZero() {
        val p = newProgress()
        assertEquals(listOf(0, 0, 0, 1, 1), listOf(p.stars, p.diamonds, p.xp, playerLevel(p), p.currentLevel))
        assertEquals("", p.name)
        assertTrue(isLevelUnlocked(p, 1))
        assertFalse(isLevelUnlocked(p, 2))
    }

    @Test fun thirtyLevelsSpreadSixPerIsland() {
        assertEquals(listOf(1, 7, 13, 19, 25), ISLANDS.map { it.first })
        assertEquals("Kastil Geometri", getIsland(30).name)
        assertEquals("Hutan Segi Empat", getIsland(12).name)
    }

    @Test fun passingUnlocksNextAndRewardsAreNotDuplicated() {
        val a = applyResult(newProgress(), 1, 5, 5, "2026-12-04T10:00:00.000Z")
        assertEquals(listOf(3, 3, 1, 50), listOf(a.stars, a.progress.stars, a.progress.diamonds, a.progress.xp))
        assertTrue(isLevelUnlocked(a.progress, 2))
        assertEquals(2, a.progress.currentLevel)
        val again = applyResult(a.progress, 1, 5, 5, "2026-12-04T11:00:00.000Z")
        assertEquals(listOf(0, 0, 0), listOf(again.earnedStars, again.earnedDiamonds, again.earnedXp))
    }

    @Test fun failingKeepsNextLevelLocked() {
        val r = applyResult(newProgress(), 1, 2, 5)
        assertFalse(r.passed)
        assertFalse(isLevelUnlocked(r.progress, 2))
        assertEquals(0, r.progress.stars)
    }

    @Test fun starRules() {
        assertEquals(listOf(3, 2, 1, 1, 0), listOf(5, 4, 3, 3, 2).mapIndexed { i, c -> if (i == 3) starsFor(c, 5) else starsFor(c, 5) })
    }

    @Test fun profileEditKeepsProgressAndGroupData() {
        val base = applyResult(newProgress().copy(name = "Dina"), 1, 5, 5).progress
        val e = withProfile(base, "  Bima  ", "petualang", AVATAR_IDS)
        assertEquals("Bima", e.name)
        assertEquals("petualang", e.avatar)
        assertEquals(base.copy(name = "Bima", avatar = "petualang"), e)
        assertEquals("Bima", withProfile(e, "   ", "tidak-ada", AVATAR_IDS).name)
        assertEquals("petualang", withProfile(e, "Bima", "tidak-ada", AVATAR_IDS).avatar)
        assertTrue(AVATARS.size >= 9)
        assertEquals("Kelompok Karyawan", Group.NAME)
        assertEquals(listOf("2483207003", "2483207041", "2483207075"), Group.MEMBERS.map { it.nim })
        assertEquals("Pemrograman Mobile", Group.COURSE)
        assertEquals("Uli Rizki, M.Kom", Group.LECTURER)
    }

    @Test fun missionCountsPerfectLevelsToday() {
        var p = applyResult(newProgress(), 1, 5, 5, "2026-12-04T08:00:00.000Z").progress
        p = applyResult(p, 2, 5, 5, "2026-12-04T09:00:00.000Z").progress
        p = applyResult(p, 3, 4, 5, "2026-12-04T09:30:00.000Z").progress
        assertEquals(2, missionToday(p, "2026-12-04"))
        assertEquals(0, missionToday(p, "2026-12-05"))
    }
}
