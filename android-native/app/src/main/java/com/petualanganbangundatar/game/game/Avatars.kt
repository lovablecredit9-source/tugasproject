package com.petualanganbangundatar.game.game

import com.petualanganbangundatar.game.R

/** Pilihan avatar. Hanya id yang disimpan di progres, jadi gambar bisa diganti tanpa merusak data. */
data class Avatar(val id: String, val label: String, val res: Int)

val AVATARS = listOf(
    Avatar("segitiga", "Segitiga kuning", R.drawable.avatar_segitiga),
    Avatar("rambut-hitam", "Anak laki-laki berambut hitam", R.drawable.avatar_rambut_hitam),
    Avatar("rambut-panjang", "Anak perempuan berambut panjang", R.drawable.avatar_rambut_panjang),
    Avatar("topi", "Anak laki-laki bertopi", R.drawable.avatar_topi),
    Avatar("kacamata", "Anak perempuan berkacamata", R.drawable.avatar_kacamata),
    Avatar("baju-biru", "Anak berbaju biru", R.drawable.avatar_baju_biru),
    Avatar("baju-hijau", "Anak berbaju hijau", R.drawable.avatar_baju_hijau),
    Avatar("petualang", "Anak petualang", R.drawable.avatar_petualang),
    Avatar("lucu", "Anak lucu", R.drawable.avatar_lucu),
)
val AVATAR_IDS = AVATARS.map { it.id }
fun avatarOf(id: String) = AVATARS.firstOrNull { it.id == id } ?: AVATARS[0]
