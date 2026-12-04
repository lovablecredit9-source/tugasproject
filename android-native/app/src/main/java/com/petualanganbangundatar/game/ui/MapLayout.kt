package com.petualanganbangundatar.game.ui

/**
 * Tata letak peta HP — sama dengan src/components/game/mapLayout.ts di website.
 * x dan w dalam persen lebar, y dalam satuan lebar/100 (kanvas setinggi 326).
 */
data class IslandPlace(val x: Float, val y: Float, val w: Float, val ratio: Float, val spots: List<Pair<Float, Float>>)

const val MAP_CANVAS = 326f

val ISLAND_LAYOUTS = listOf(
    IslandPlace(0f, 0f, 82f, 1.5f, listOf(30f to 38f, 50f to 38f, 70f to 38f, 32f to 57f, 52f to 57f, 72f to 57f)),
    IslandPlace(18f, 56f, 82f, 1.5f, listOf(29f to 37f, 49f to 37f, 69f to 37f, 32f to 57f, 52f to 57f, 72f to 57f)),
    IslandPlace(0f, 120f, 82f, 1.5f, listOf(29f to 40f, 49f to 40f, 69f to 40f, 31f to 59f, 51f to 59f, 71f to 59f)),
    IslandPlace(20f, 182f, 78f, 1.5f, listOf(28f to 40f, 48f to 40f, 68f to 40f, 32f to 61f, 52f to 61f, 72f to 61f)),
    IslandPlace(6f, 246f, 88f, 1.5f, listOf(29f to 48f, 49f to 48f, 69f to 48f, 31f to 66f, 51f to 66f, 71f to 66f)),
)

/** Jalur bertitik antar pulau (kurva kubik), sama dengan mapPaths.mobile. */
const val MAP_PATH = "M57 26 C96 36 97 67 76 87 M44 87 C5 100 4 130 25 152 M58 152 C98 164 98 188 76 214 M45 214 C4 231 4 258 33 275"
