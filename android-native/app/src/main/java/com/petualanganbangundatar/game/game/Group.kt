package com.petualanganbangundatar.game.game

/** Identitas kelompok tugas — data proyek tetap, terpisah dari profil pemain. */
data class Member(val name: String, val nim: String)

object Group {
    const val NAME = "Kelompok Karyawan"
    val MEMBERS = listOf(
        Member("Agung Fitriadi", "2483207003"),
        Member("Khoniatul Mubarokah", "2483207041"),
        Member("Irwan Efendi", "2483207075"),
    )
    const val COURSE = "Pemrograman Mobile"
    const val LECTURER = "Uli Rizki, M.Kom"
}
