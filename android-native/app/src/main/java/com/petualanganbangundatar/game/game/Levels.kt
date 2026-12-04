package com.petualanganbangundatar.game.game

import kotlin.math.ceil
import kotlin.math.floor

/** Isi dan peta eksplorasi 30 level (port dari src/lib/game/levels.ts). */
enum class MissionKind { ALL, TARGET, SORT, OBJECTS }

data class LevelDef(val place: String, val goal: String, val kind: MissionKind, val count: Int, val target: Shape? = null)

private fun d(place: String, goal: String, kind: MissionKind, count: Int, target: Shape? = null) = LevelDef(place, goal, kind, count, target)

val LEVEL_DEFS = listOf(
    d("Gerbang Pulau Bentuk", "Mengenali persegi, segitiga, persegi panjang, dan lingkaran.", MissionKind.ALL, 5),
    d("Taman Papan Bentuk", "Mencari bentuk persegi di antara bentuk lain.", MissionKind.TARGET, 4, Shape.PERSEGI),
    d("Jembatan Kayu", "Melewati rintangan sambil mengumpulkan segitiga.", MissionKind.TARGET, 5, Shape.SEGITIGA),
    d("Lapangan Kastil Kecil", "Mengelompokkan bentuk berdasarkan jenisnya.", MissionKind.SORT, 6),
    d("Pasar Pulau", "Mengenali bentuk dari benda sehari-hari.", MissionKind.OBJECTS, 4, Shape.LINGKARAN),
    d("Air Terjun Bentuk", "Tantangan gabungan Pulau Bentuk.", MissionKind.ALL, 8),
    d("Pintu Hutan Ungu", "Mengenali persegi dan keempat sisinya.", MissionKind.TARGET, 4, Shape.PERSEGI),
    d("Jalur Portal Kubus", "Mencari persegi panjang di hutan.", MissionKind.TARGET, 5, Shape.PERSEGI_PANJANG),
    d("Taman Blok Warna", "Mengelompokkan persegi dan persegi panjang.", MissionKind.SORT, 6),
    d("Rumah Pohon", "Menemukan benda berbentuk persegi panjang.", MissionKind.OBJECTS, 5, Shape.PERSEGI_PANJANG),
    d("Jalan Batu Melayang", "Menghitung sisi dan sudut segi empat.", MissionKind.TARGET, 6, Shape.PERSEGI),
    d("Jantung Hutan", "Tantangan gabungan Hutan Segi Empat.", MissionKind.ALL, 8),
    d("Kaki Gunung", "Mengenali segitiga di pegunungan.", MissionKind.TARGET, 4, Shape.SEGITIGA),
    d("Perkemahan Tenda", "Mengenal jenis-jenis segitiga.", MissionKind.TARGET, 5, Shape.SEGITIGA),
    d("Jalur Pinus", "Mengelompokkan segitiga dan bentuk lain.", MissionKind.SORT, 6),
    d("Jembatan Gantung", "Menemukan benda berbentuk segitiga.", MissionKind.OBJECTS, 5, Shape.SEGITIGA),
    d("Lereng Bersalju", "Menghitung keliling segitiga sederhana.", MissionKind.TARGET, 6, Shape.SEGITIGA),
    d("Puncak Segitiga", "Tantangan gabungan Pegunungan Segitiga.", MissionKind.ALL, 8),
    d("Tepi Danau Biru", "Mengenali lingkaran di sekitar danau.", MissionKind.TARGET, 4, Shape.LINGKARAN),
    d("Dermaga Bundar", "Mengenal titik pusat lingkaran.", MissionKind.TARGET, 5, Shape.LINGKARAN),
    d("Kolam Teratai", "Mengelompokkan lingkaran dan bentuk lain.", MissionKind.SORT, 6),
    d("Cincin Ungu", "Menemukan benda berbentuk lingkaran.", MissionKind.OBJECTS, 5, Shape.LINGKARAN),
    d("Jembatan Air", "Mengenal jari-jari dan diameter.", MissionKind.TARGET, 6, Shape.LINGKARAN),
    d("Pusaran Danau", "Tantangan gabungan Danau Lingkaran.", MissionKind.ALL, 8),
    d("Gerbang Kastil", "Mengenali gabungan bangun datar.", MissionKind.ALL, 6),
    d("Halaman Kastil", "Membandingkan persegi dan persegi panjang.", MissionKind.SORT, 6),
    d("Tangga Menara", "Menemukan benda berbentuk persegi.", MissionKind.OBJECTS, 5, Shape.PERSEGI),
    d("Menara Warna", "Mencari persegi panjang di menara.", MissionKind.TARGET, 6, Shape.PERSEGI_PANJANG),
    d("Ruang Kristal", "Mengenali ciri-ciri semua bangun datar.", MissionKind.SORT, 8),
    d("Singgasana Geometri", "Tantangan akhir Petualangan Bangun Datar!", MissionKind.ALL, 10),
)

fun getLevelDef(level: Int) = LEVEL_DEFS.getOrElse(level - 1) { LEVEL_DEFS[0] }

fun missionText(def: LevelDef) = when (def.kind) {
    MissionKind.TARGET -> "Kumpulkan semua ${def.target?.id}!"
    MissionKind.OBJECTS -> "Temukan benda berbentuk ${def.target?.id}!"
    MissionKind.SORT -> "Kumpulkan dan kelompokkan semua bentuk!"
    MissionKind.ALL -> "Kumpulkan semua bentuk!"
}

enum class Axis { X, Y }
data class Mover(val axis: Axis, val range: Double, val speed: Double, val phase: Double)
enum class PlatformKind { GROUND, ROCK, FLOAT, BRIDGE, MOVING }
data class Platform(val x: Double, val y: Double, val w: Double, val h: Double, val kind: PlatformKind, val move: Mover? = null)
enum class HazardKind { SPIKE, ENEMY }
data class Hazard(val x: Double, val y: Double, val w: Double, val h: Double, val kind: HazardKind, val move: Mover? = null)
data class Item(val id: Int, val x: Double, val y: Double, val shape: Shape, val emoji: String?, val good: Boolean)
enum class DecorKind { TREE, BUSH, STONE, WATERFALL }
data class Decor(val x: Double, val y: Double, val kind: DecorKind, val size: Double)
data class Pt(val x: Double, val y: Double)
data class LevelMap(
    val level: Int, val island: Int, val length: Double,
    val platforms: List<Platform>, val hazards: List<Hazard>, val items: List<Item>, val decor: List<Decor>,
    val checkpoints: List<Pt>, val spawn: Pt, val flag: Pt, val target: Int,
)

const val WORLD_H = 360.0
const val MAX_GAP = 130.0
const val MAX_RISE = 64.0

private fun round(v: Double) = Math.round(v).toDouble()

fun buildMap(level: Int): LevelMap {
    val island = minOf(4, (level - 1) / 6)
    val j = (level - 1) % 6
    val def = getLevelDef(level)
    val rand = seeded(level * 7919 + 11)
    val diff = minOf(1.0, (level - 1) / 29.0)
    val platforms = mutableListOf<Platform>()
    val hazards = mutableListOf<Hazard>()
    val decor = mutableListOf<Decor>()
    val spots = mutableListOf<Pt>()
    val checkpoints = mutableListOf<Pt>()
    val segments = 6 + island + (if (j >= 4) 1 else 0) + def.count / 4
    fun ground(x: Double, y: Double, w: Double) { platforms += Platform(x, y, w, WORLD_H + 200 - y, PlatformKind.GROUND) }

    var x: Double
    var y = 270.0
    ground(0.0, y, 420.0)
    decor += Decor(60.0, y, DecorKind.TREE, 1.0)
    decor += Decor(330.0, y, DecorKind.BUSH, 1.0)
    spots += Pt(300.0, y - 50)
    x = 420.0
    for (s in 1..segments) {
        val r = rand()
        val kind = if (r < 0.15 + diff * 0.25) "moving" else if (r < 0.35 + diff * 0.2) "bridge" else if (r < 0.85) "gap" else "step"
        when (kind) {
            "gap" -> {
                val gap = round(60 + rand() * (40 + 30 * diff))
                val rise = round((rand() - 0.5) * 2 * (if (rand() < 0.5) MAX_RISE else 30.0))
                spots += Pt(x + gap / 2, y - 75)
                x += gap
                y = maxOf(205.0, minOf(295.0, y + (if (gap > 105) minOf(rise, 20.0) else rise)))
            }
            "bridge" -> {
                val gap = round(170 + rand() * 60)
                platforms += Platform(x, y, gap, 14.0, PlatformKind.BRIDGE)
                spots += Pt(x + gap / 2, y - 40)
                if (rand() < 0.35 + diff * 0.4) hazards += Hazard(x + gap / 2 - 16, y - 32, 32.0, 32.0, HazardKind.ENEMY, Mover(Axis.X, gap / 2 - 30, 1 + diff, s.toDouble()))
                x += gap
            }
            "moving" -> {
                val gap = round(230 + rand() * 50)
                val vertical = island == 2 && rand() < 0.5
                val w = 100.0
                platforms += Platform(
                    x + gap / 2 - w / 2, y - (if (vertical) 40 else 6), w, 16.0, PlatformKind.MOVING,
                    if (vertical) Mover(Axis.Y, 34.0, 1.3, s.toDouble()) else Mover(Axis.X, gap / 2 - w / 2 - 28, 1.1 + diff * 0.6, s.toDouble()),
                )
                spots += Pt(x + gap / 2, y - 100)
                x += gap
            }
            else -> y = maxOf(205.0, minOf(295.0, y + (if (rand() < 0.5) -MAX_RISE + 10 else 50.0)))
        }
        val w = round(300 + rand() * 220)
        ground(x, y, w)
        if (s == ceil(segments / 2.0).toInt()) checkpoints += Pt(x + 40, y)
        decor += Decor(x + 30 + rand() * 60, y, if (rand() < 0.6) DecorKind.TREE else DecorKind.BUSH, 0.8 + rand() * 0.5)
        if (rand() < 0.3) decor += Decor(x + w - 60, y, DecorKind.STONE, 1.0)
        var used = x + 130
        if (w > 340 && rand() < 0.5 + diff * 0.3) {
            val h = round(36 + rand() * 20)
            platforms += Platform(used, y - h, 46.0, h, PlatformKind.ROCK)
            spots += Pt(used + 23, y - h - 45)
            used += 140
        }
        if (used + 90 < x + w - 90 && rand() < 0.35 + diff * 0.4) {
            val hw = round(48 + rand() * 32)
            hazards += Hazard(used, y - 18, hw, 18.0, HazardKind.SPIKE)
            spots += Pt(used + hw / 2, y - 90)
            used += hw + 60
        } else if (diff > 0.25 && used + 160 < x + w - 40 && rand() < diff * 0.6) {
            hazards += Hazard(used + 40, y - 30, 30.0, 30.0, HazardKind.ENEMY, Mover(Axis.X, 50.0, 1.2 + diff, s * 2.0))
            used += 150
        }
        if (rand() < 0.55) {
            val fy = y - 105
            platforms += Platform(x + w / 2 - 55, fy, 110.0, 16.0, PlatformKind.FLOAT)
            spots += Pt(x + w / 2, fy - 40)
        }
        spots += Pt(x + w - 50, y - 50)
        if (s % 3 == 0) decor += Decor(x + w / 2, y, DecorKind.WATERFALL, 1.0)
        x += w
    }
    val endW = 460.0
    ground(x, y, endW)
    spots += Pt(x + 120, y - 50)
    spots += Pt(x + 200, y - 50)
    val flag = Pt(x + endW - 120, y)
    decor += Decor(x + endW - 40, y, DecorKind.TREE, 1.1)
    val length = x + endW

    val pool = SHAPE_KINDS.filter { island != 1 || def.kind != MissionKind.SORT || it == Shape.PERSEGI || it == Shape.PERSEGI_PANJANG }
    val decoys = if (def.kind == MissionKind.TARGET || def.kind == MissionKind.OBJECTS) ceil(def.count / 2.0).toInt() else 0
    val total = minOf(spots.size, def.count + decoys)
    val step = spots.size.toDouble() / total
    val chosen = List(total) { k -> spots.getOrNull(floor(k * step + rand() * step * 0.6).toInt()) ?: spots[k] }
    val order = chosen.indices.map { it to rand() }.sortedBy { it.second }
    val decoyAt = order.take(total - minOf(def.count, total)).map { it.first }.toSet()
    val items = chosen.mapIndexed { k, p ->
        val good = k !in decoyAt
        val shape = if (def.target != null) {
            if (good) def.target else SHAPE_KINDS.filter { it != def.target }[k % 3]
        } else pool[k % pool.size]
        Item(k, p.x, p.y, shape, if (def.kind == MissionKind.OBJECTS) OBJECTS.getValue(shape)[k % 6] else null, good)
    }
    return LevelMap(level, island, length, platforms, hazards, items, decor, checkpoints, Pt(60.0, 270.0), flag, def.count)
}
