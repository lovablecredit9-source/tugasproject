package com.petualanganbangundatar.game.game

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/** Aturan permainan (port dari src/lib/game/data.ts). */
const val TOTAL_LEVELS = 30
const val LEVELS_PER_ISLAND = 6
const val QUESTIONS_PER_LEVEL = 5
const val XP_PER_PLAYER_LEVEL = 100
const val MISSION_TARGET = 3

data class Island(val name: String, val theme: String, val first: Int)

val ISLANDS = listOf(
    Island("Pulau Bentuk", "Mengenal bentuk dasar", 1),
    Island("Hutan Segi Empat", "Persegi dan persegi panjang", 7),
    Island("Pegunungan Segitiga", "Sisi dan sudut segitiga", 13),
    Island("Danau Lingkaran", "Mengenal lingkaran", 19),
    Island("Kastil Geometri", "Bentuk di sekitar kita", 25),
)

data class ShapeInfo(val name: String, val shape: Shape, val sides: Int, val corners: Int, val example: String, val fact: String)

val SHAPES = listOf(
    ShapeInfo("Persegi", Shape.PERSEGI, 4, 4, "Ubin lantai", "Keempat sisinya sama panjang."),
    ShapeInfo("Persegi panjang", Shape.PERSEGI_PANJANG, 4, 4, "Papan tulis", "Dua pasang sisi yang berhadapan sama panjang."),
    ShapeInfo("Segitiga", Shape.SEGITIGA, 3, 3, "Rambu lalu lintas", "Memiliki tiga sisi dan tiga sudut."),
    ShapeInfo("Lingkaran", Shape.LINGKARAN, 0, 0, "Jam dinding", "Tidak memiliki sisi lurus dan tidak memiliki sudut."),
)

fun islandIndexOf(level: Int) = minOf(ISLANDS.size - 1, (level - 1) / LEVELS_PER_ISLAND)
fun getIsland(level: Int) = ISLANDS[islandIndexOf(maxOf(1, level))]
fun getLevelQuestions(level: Int) = buildQuestions(level)

data class HistoryEntry(val level: Int, val correct: Int, val total: Int, val stars: Int, val date: String)

data class Progress(
    val name: String = "",
    val avatar: String = "segitiga",
    val currentLevel: Int = 1,
    val completed: List<Int> = emptyList(),
    val bestStars: Map<Int, Int> = emptyMap(),
    val bestCorrect: Map<Int, Int> = emptyMap(),
    val explored: List<Int> = emptyList(),
    val muted: Boolean = false,
    val motion: Boolean = true,
    val stars: Int = 0,
    val diamonds: Int = 0,
    val xp: Int = 0,
    val history: List<HistoryEntry> = emptyList(),
)

fun newProgress() = Progress()

fun playerLevel(p: Progress) = 1 + p.xp / XP_PER_PLAYER_LEVEL
fun xpInLevel(p: Progress) = p.xp % XP_PER_PLAYER_LEVEL

fun isLevelUnlocked(p: Progress, level: Int): Boolean {
    if (level < 1 || level > TOTAL_LEVELS) return false
    return level == 1 || (level - 1) in p.completed
}

fun highestUnlocked(p: Progress): Int {
    var n = 1
    while (n < TOTAL_LEVELS && isLevelUnlocked(p, n + 1)) n++
    return n
}

/** Level tujuan MULAI PETUALANGAN: level terbuka pertama yang belum selesai. */
fun nextPlayableLevel(p: Progress): Int {
    for (n in 1..TOTAL_LEVELS) if (isLevelUnlocked(p, n) && n !in p.completed) return n
    return TOTAL_LEVELS
}

fun starsFor(correct: Int, total: Int) = when {
    correct == total -> 3
    correct >= total - 1 -> 2
    correct >= (total + 1) / 2 -> 1
    else -> 0
}

data class LevelReward(val progress: Progress, val stars: Int, val passed: Boolean, val earnedStars: Int, val earnedDiamonds: Int, val earnedXp: Int)

fun isoNow(): String = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply { timeZone = TimeZone.getTimeZone("UTC") }.format(Date())

fun applyResult(p: Progress, level: Int, correct: Int, total: Int, date: String = isoNow()): LevelReward {
    val stars = starsFor(correct, total)
    val prevBest = p.bestStars[level] ?: 0
    val passed = stars > 0
    val prevCorrect = p.bestCorrect[level] ?: 0
    val firstPerfect = stars == 3 && prevBest < 3
    var next = p.copy(
        stars = p.stars + maxOf(0, stars - prevBest),
        diamonds = p.diamonds + (if (firstPerfect) 1 else 0),
        // XP hanya untuk peningkatan skor terbaik, jadi mengulang tidak menggandakan hadiah.
        xp = p.xp + (if (passed) maxOf(0, correct - prevCorrect) * 10 else 0),
        bestCorrect = if (passed) p.bestCorrect + (level to maxOf(prevCorrect, correct)) else p.bestCorrect,
        bestStars = p.bestStars + (level to maxOf(prevBest, stars)),
        completed = if (passed && level !in p.completed) (p.completed + level).sorted() else p.completed,
        history = (p.history + HistoryEntry(level, correct, total, stars, date)).takeLast(100),
    )
    next = next.copy(currentLevel = nextPlayableLevel(next))
    return LevelReward(next, stars, passed, next.stars - p.stars, next.diamonds - p.diamonds, next.xp - p.xp)
}

fun missionToday(p: Progress, today: String = isoNow().take(10)): Int {
    val perfect = p.history.filter { it.stars == 3 && it.date.take(10) == today }.map { it.level }.toSet()
    return minOf(MISSION_TARGET, perfect.size)
}

/** Ganti nama dan avatar pemain tanpa menyentuh progres permainan. */
fun withProfile(p: Progress, name: String, avatar: String, allowed: List<String>): Progress {
    val clean = name.trim().take(20)
    return p.copy(name = clean.ifEmpty { p.name }, avatar = if (avatar in allowed) avatar else p.avatar)
}

fun markExplored(p: Progress, level: Int) = if (level in p.explored) p else p.copy(explored = p.explored + level)

data class Badge(val name: String, val got: Boolean, val text: String, val show: String)

fun badges(p: Progress): List<Badge> {
    val done = p.completed.size
    val perfect = p.bestStars.values.count { it == 3 }
    return listOf(
        Badge("Penjelajah Pertama", done >= 1, "Selesaikan Level 1.", "${minOf(1, done)}/1 level"),
        Badge("Ahli Bentuk", done >= 6, "Selesaikan semua level Pulau Bentuk.", "${minOf(6, done)}/6 level"),
        Badge("Bintang Sempurna", perfect >= 3, "Raih 3 bintang di 3 level.", "${minOf(3, perfect)}/3 level sempurna"),
        Badge("Penakluk Kastil", done >= TOTAL_LEVELS, "Selesaikan ke-30 level.", "$done/$TOTAL_LEVELS level"),
    )
}
