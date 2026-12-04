package com.petualanganbangundatar.game.game

/** Bank soal 30 level (port langsung dari src/lib/game/quiz.ts di website). */
enum class Shape(val id: String) {
    PERSEGI("persegi"), PERSEGI_PANJANG("persegi panjang"), SEGITIGA("segitiga"), LINGKARAN("lingkaran");

    val label: String get() = id.replaceFirstChar { it.uppercase() }
}

val SHAPE_KINDS = Shape.entries.toList()
val SHAPE_COLORS = longArrayOf(0xFFFFC928, 0xFF2F80FF, 0xFFFF5D73, 0xFF35C26B, 0xFF9B5CFF, 0xFFFF8A1F)

sealed interface Visual {
    data class One(val shape: Shape, val color: Long, val rotate: Int) : Visual
    data class Row(val shapes: List<Pair<Shape, Long>>) : Visual
    data class Emoji(val value: String) : Visual
}

data class Question(
    val category: String,
    val prompt: String,
    val visual: Visual?,
    val options: List<String>,
    val answer: Int,
    val explain: String,
)

private val FACT = mapOf(
    Shape.PERSEGI to "Persegi punya 4 sisi sama panjang dan 4 sudut.",
    Shape.PERSEGI_PANJANG to "Persegi panjang punya 2 sisi panjang dan 2 sisi pendek yang berhadapan sama panjang.",
    Shape.SEGITIGA to "Segitiga punya 3 sisi lurus dan 3 sudut.",
    Shape.LINGKARAN to "Lingkaran punya garis tepi melengkung, tanpa sisi lurus dan tanpa sudut.",
)

private val P = Shape.PERSEGI
private val PP = Shape.PERSEGI_PANJANG
private val S = Shape.SEGITIGA
private val L = Shape.LINGKARAN

private val IDENTIFY = listOf(
    listOf(P, S, PP, L, P, S),
    listOf(P, PP, P, PP, PP, P),
    listOf(S, P, S, L, S, PP),
    listOf(L, P, L, S, L, PP),
    listOf(PP, S, L, P, S, L),
)
private val IDENTIFY_PROMPT = listOf(
    "Bentuk apakah ini?", "Apa nama bangun datar ini?", "Tebak nama bentuk ini!",
    "Bangun datar ini bernama…", "Lihat gambarnya. Bentuk apa ini?", "Sebutkan nama bentuk ini!",
)
private val CLASSIFY_TARGET = listOf(S, P, S, L, PP)

private class Trait(val prompt: String, val right: String, val wrong: List<String>, val explain: String)
private fun t(p: String, r: String, w: List<String>, e: String) = Trait(p, r, w, e)

private val TRAITS = listOf(
    listOf(
        t("Bentuk mana yang tidak punya sudut?", "Lingkaran", listOf("Persegi", "Segitiga", "Persegi panjang"), "Lingkaran melengkung, jadi tidak punya sudut."),
        t("Bentuk mana yang punya 3 sisi?", "Segitiga", listOf("Persegi", "Lingkaran", "Persegi panjang"), "Segitiga artinya bentuk bersisi tiga."),
        t("Bentuk mana yang keempat sisinya sama panjang?", "Persegi", listOf("Persegi panjang", "Segitiga", "Lingkaran"), "Semua sisi persegi sama panjang."),
        t("Bentuk mana yang punya 2 sisi panjang dan 2 sisi pendek?", "Persegi panjang", listOf("Persegi", "Segitiga", "Lingkaran"), "Persegi panjang punya pasangan sisi panjang dan pendek."),
        t("Bentuk mana yang garis tepinya melengkung?", "Lingkaran", listOf("Segitiga", "Persegi", "Persegi panjang"), "Tepi lingkaran melengkung tanpa ujung."),
        t("Bentuk mana yang sisinya paling sedikit?", "Segitiga", listOf("Persegi", "Persegi panjang", "Lingkaran"), "Segitiga hanya punya 3 sisi."),
    ),
    listOf(
        t("Sisi-sisi persegi panjangnya…", "Sama panjang semua", listOf("Berbeda semua", "Hanya dua", "Melengkung"), "Persegi: keempat sisinya sama panjang."),
        t("Sisi persegi panjang yang berhadapan…", "Sama panjang", listOf("Selalu berbeda", "Melengkung", "Tidak ada"), "Sisi atas = sisi bawah, sisi kiri = sisi kanan."),
        t("Sudut pada persegi berbentuk…", "Siku-siku", listOf("Melengkung", "Tumpul semua", "Tidak ada"), "Keempat sudut persegi adalah sudut siku-siku seperti pojok buku."),
        t("Apa beda persegi dan persegi panjang?", "Panjang sisinya", listOf("Jumlah sisinya", "Jumlah sudutnya", "Warnanya"), "Keduanya punya 4 sisi dan 4 sudut; bedanya panjang sisinya."),
        t("Persegi dan persegi panjang sama-sama punya…", "4 sudut siku-siku", listOf("3 sisi", "Tepi melengkung", "Tanpa sudut"), "Keduanya punya 4 sudut siku-siku."),
        t("Jika persegi panjang dipotong tepat di tengah, bisa menjadi…", "Dua persegi", listOf("Dua lingkaran", "Satu segitiga", "Tiga lingkaran"), "Persegi panjang yang panjangnya 2 kali lebarnya bisa jadi dua persegi."),
    ),
    listOf(
        t("Segitiga yang ketiga sisinya sama panjang disebut segitiga…", "Sama sisi", listOf("Siku-siku", "Bulat", "Panjang"), "Segitiga sama sisi: tiga sisinya sama panjang."),
        t("Segitiga yang punya sudut seperti pojok buku disebut segitiga…", "Siku-siku", listOf("Sama sisi", "Bulat", "Persegi"), "Sudut pojok buku disebut sudut siku-siku."),
        t("Segitiga sama kaki punya berapa sisi yang sama panjang?", "2", listOf("3", "0", "4"), "Segitiga sama kaki punya 2 sisi sama panjang."),
        t("Sisi segitiga berupa garis…", "Lurus", listOf("Melengkung", "Bergelombang", "Tidak ada"), "Semua sisi segitiga adalah garis lurus."),
        t("Titik pertemuan dua sisi segitiga disebut…", "Sudut", listOf("Pusat", "Diameter", "Tepi"), "Dua sisi bertemu membentuk sudut."),
        t("Dua segitiga siku-siku yang sama bisa disusun menjadi…", "Persegi panjang", listOf("Lingkaran", "Segitiga kecil", "Bulan"), "Dua segitiga siku-siku yang sama dapat membentuk persegi panjang."),
    ),
    listOf(
        t("Titik tepat di tengah lingkaran disebut…", "Titik pusat", listOf("Sudut", "Sisi", "Ujung"), "Titik pusat berjarak sama ke seluruh tepi lingkaran."),
        t("Garis dari titik pusat ke tepi lingkaran disebut…", "Jari-jari", listOf("Diameter", "Sisi", "Sudut"), "Jari-jari menghubungkan pusat dengan tepi."),
        t("Garis dari tepi ke tepi melewati pusat disebut…", "Diameter", listOf("Jari-jari", "Sudut", "Sisi"), "Diameter melewati titik pusat lingkaran."),
        t("Semua jari-jari pada satu lingkaran panjangnya…", "Sama", listOf("Berbeda", "Makin pendek", "Tidak ada"), "Itulah sebabnya lingkaran sangat bulat."),
        t("Mengapa roda dibuat berbentuk lingkaran?", "Agar mudah menggelinding", listOf("Agar punya sudut", "Agar berat", "Agar lancip"), "Lingkaran tanpa sudut sehingga mudah berputar."),
        t("Diameter sama dengan berapa jari-jari?", "2 jari-jari", listOf("1 jari-jari", "3 jari-jari", "4 jari-jari"), "Diameter = jari-jari + jari-jari."),
    ),
    listOf(
        t("Rumah sederhana bisa digambar dari persegi dan…", "Segitiga", listOf("Lingkaran saja", "Titik", "Garis lengkung"), "Atapnya segitiga, dindingnya persegi."),
        t("Bentuk mana yang punya sudut paling banyak?", "Persegi", listOf("Segitiga", "Lingkaran", "Garis"), "Persegi punya 4 sudut, segitiga 3, lingkaran 0."),
        t("Bentuk mana yang tidak punya sisi lurus?", "Lingkaran", listOf("Persegi panjang", "Segitiga", "Persegi"), "Tepi lingkaran melengkung."),
        t("Bentuk yang punya 4 sisi tetapi sisinya tidak sama semua adalah…", "Persegi panjang", listOf("Persegi", "Segitiga", "Lingkaran"), "Persegi panjang punya sisi panjang dan pendek."),
        t("Robot dari 2 persegi dan 2 lingkaran memiliki berapa bentuk?", "4", listOf("2", "3", "6"), "2 persegi + 2 lingkaran = 4 bentuk."),
        t("Bentuk mana yang semua sisinya lurus dan berjumlah 3?", "Segitiga", listOf("Persegi", "Lingkaran", "Persegi panjang"), "Tiga sisi lurus = segitiga."),
    ),
)

private data class Count(val prompt: String, val right: Int, val explain: String)

private fun countQuestion(island: Int, j: Int): Count {
    when (island) {
        0 -> {
            val list = listOf(
                Count("Berapa sisi segitiga?", 3, "Segitiga punya 3 sisi."),
                Count("Berapa sudut persegi?", 4, "Persegi punya 4 sudut."),
                Count("Berapa sudut lingkaran?", 0, "Lingkaran tidak punya sudut."),
                Count("Berapa sisi persegi panjang?", 4, "Persegi panjang punya 4 sisi."),
                Count("Ada 2 segitiga. Berapa jumlah sudutnya?", 6, "3 + 3 = 6 sudut."),
                Count("Ada 2 persegi. Berapa jumlah sisinya?", 8, "4 + 4 = 8 sisi."),
            )
            return list.getOrElse(j) { list[0] }
        }
        1 -> {
            val n = j + 2
            val shape = if (j % 2 == 0) "persegi" else "persegi panjang"
            val part = if (j % 3 == 0) "sudut" else "sisi"
            return Count("Ada $n $shape. Berapa jumlah semua ${part}nya?", n * 4, "Satu $shape punya 4 $part. $n × 4 = ${n * 4}.")
        }
        2 -> {
            val sides = listOf(listOf(3, 3, 3), listOf(2, 3, 4), listOf(4, 4, 2), listOf(5, 3, 4), listOf(2, 2, 2), listOf(6, 4, 5)).getOrElse(j) { listOf(3, 3, 3) }
            val (a, b, c) = sides
            return Count("Sisi segitiga $a cm, $b cm, dan $c cm. Berapa kelilingnya (cm)?", a + b + c, "Keliling = jumlah semua sisi: $a + $b + $c = ${a + b + c} cm.")
        }
        3 -> {
            val r = j + 2
            return if (j % 2 == 0) Count("Jari-jari lingkaran $r cm. Berapa diameternya (cm)?", r * 2, "Diameter = 2 × jari-jari = 2 × $r = ${r * 2} cm.")
            else Count("Diameter lingkaran ${r * 2} cm. Berapa jari-jarinya (cm)?", r, "Jari-jari = setengah diameter = ${r * 2} : 2 = $r cm.")
        }
    }
    val list = listOf(
        Count("1 persegi dan 1 segitiga. Berapa jumlah sisinya?", 7, "4 + 3 = 7 sisi."),
        Count("1 lingkaran dan 1 segitiga. Berapa jumlah sudutnya?", 3, "0 + 3 = 3 sudut."),
        Count("2 persegi panjang dan 1 segitiga. Berapa jumlah sisinya?", 11, "4 + 4 + 3 = 11 sisi."),
        Count("1 persegi dan 1 lingkaran. Berapa jumlah sisi lurusnya?", 4, "Persegi 4 sisi, lingkaran 0 sisi lurus."),
        Count("Ada 3 segitiga. Berapa jumlah sudutnya?", 9, "3 + 3 + 3 = 9 sudut."),
        Count("Persegi, persegi panjang, dan segitiga. Berapa jumlah sisinya?", 11, "4 + 4 + 3 = 11 sisi."),
    )
    return list.getOrElse(j) { list[0] }
}

private data class Daily(val emoji: String, val name: String, val shape: Shape, val explain: String)

private val DAILY = listOf(
    listOf(
        Daily("🕐", "Jam dinding", L, "Jam dinding bulat seperti lingkaran."),
        Daily("🏠", "Atap rumah", S, "Atap rumah sering berbentuk segitiga."),
        Daily("🚪", "Pintu", PP, "Pintu tinggi dan lebarnya berbeda, berbentuk persegi panjang."),
        Daily("🎲", "Sisi dadu", P, "Setiap sisi dadu berbentuk persegi."),
        Daily("🍕", "Potongan pizza", S, "Potongan pizza punya 3 ujung seperti segitiga."),
        Daily("🪙", "Koin", L, "Koin berbentuk lingkaran."),
    ),
    listOf(
        Daily("📺", "Layar televisi", PP, "Layar televisi lebih lebar daripada tingginya."),
        Daily("🧇", "Wafel", P, "Wafel ini sisinya sama panjang."),
        Daily("📖", "Buku", PP, "Sampul buku berbentuk persegi panjang."),
        Daily("🪟", "Jendela kotak", P, "Jendela ini keempat sisinya sama panjang."),
        Daily("📱", "Telepon genggam", PP, "Telepon genggam panjang dan ramping."),
        Daily("🟨", "Ubin kuning", P, "Ubin lantai ini berbentuk persegi."),
    ),
    listOf(
        Daily("⛺", "Tenda", S, "Bagian depan tenda berbentuk segitiga."),
        Daily("⚠️", "Rambu peringatan", S, "Rambu peringatan berbentuk segitiga."),
        Daily("🔺", "Penanda jalur", S, "Penanda ini punya 3 sisi."),
        Daily("📐", "Penggaris segitiga", S, "Penggaris ini berbentuk segitiga siku-siku."),
        Daily("🧀", "Potongan keju", S, "Potongan keju ini sisinya tiga."),
        Daily("🏔️", "Puncak gunung", S, "Gunung terlihat seperti segitiga."),
    ),
    listOf(
        Daily("⚽", "Bola", L, "Bola terlihat bulat seperti lingkaran."),
        Daily("🍩", "Donat", L, "Donat berbentuk lingkaran."),
        Daily("🎯", "Papan target", L, "Papan target terdiri dari lingkaran-lingkaran."),
        Daily("🍪", "Kue kering", L, "Kue kering ini bulat."),
        Daily("🛞", "Roda", L, "Roda berbentuk lingkaran agar mudah berputar."),
        Daily("🍊", "Jeruk", L, "Jeruk terlihat bulat."),
    ),
    listOf(
        Daily("🏳️", "Bendera", PP, "Bendera berbentuk persegi panjang."),
        Daily("♟️", "Papan catur", P, "Papan catur sisinya sama panjang."),
        Daily("🥧", "Kue pai utuh", L, "Kue pai utuh berbentuk lingkaran."),
        Daily("💳", "Kartu", PP, "Kartu berbentuk persegi panjang."),
        Daily("🔻", "Bendera kecil", S, "Bendera kecil ini berbentuk segitiga."),
        Daily("🖼️", "Bingkai foto", PP, "Bingkai foto ini berbentuk persegi panjang."),
    ),
)

private fun <T> rotate(all: List<T>, seed: Int): List<T> {
    val r = ((seed % all.size) + all.size) % all.size
    return all.drop(r) + all.take(r)
}

private fun choice(right: String, wrong: List<String>, seed: Int): Pair<List<String>, Int> {
    val options = rotate(listOf(right) + wrong.take(3), seed)
    return options to options.indexOf(right)
}

private fun numbers(right: Int, seed: Int): Pair<List<String>, Int> {
    val cands = listOf(right + 1, right - 1, right + 2, right + 3).filter { it >= 0 && it != right }
    return choice(right.toString(), cands.take(3).map { it.toString() }, seed)
}

/** Generator deterministik (mulberry32) — hasilnya identik dengan versi website. */
fun seeded(seed: Int): () -> Double {
    var a = seed
    return {
        a += 0x6d2b79f5
        var t = a
        t = (t xor (t ushr 15)) * (t or 1)
        t = t xor (t + (t xor (t ushr 7)) * (t or 61))
        ((t xor (t ushr 14)).toLong() and 0xffffffffL) / 4294967296.0
    }
}

fun buildQuestions(level: Int): List<Question> {
    val island = minOf(4, (level - 1) / 6)
    val j = (level - 1) % 6
    val names = SHAPE_KINDS.map { it.label }
    val qs = mutableListOf<Question>()

    val id = IDENTIFY[island][j]
    val (o1, a1) = choice(id.label, names.filter { it != id.label }, level)
    qs += Question("Identifikasi", IDENTIFY_PROMPT[j], Visual.One(id, SHAPE_COLORS[(level + 1) % SHAPE_COLORS.size], if (island == 2) j * 25 else j * 8), o1, a1, FACT.getValue(id))

    val rand = seeded(level * 131 + 7)
    val target = if (island == 0) SHAPE_KINDS[j % 4] else CLASSIFY_TARGET[island]
    val row = MutableList(5 + (j % 3)) { k -> SHAPE_KINDS[(rand() * 4).toInt()] to SHAPE_COLORS[k % SHAPE_COLORS.size] }
    if (row.none { it.first == target }) {
        val k = (rand() * row.size).toInt()
        row[k] = target to row[k].second
    }
    val c = row.count { it.first == target }
    val (o2, a2) = numbers(c, level + 1)
    qs += Question("Klasifikasi", "Ada berapa ${target.id} pada gambar?", Visual.Row(row), o2, a2, "Hitung satu per satu: ada $c ${target.id}. ${FACT.getValue(target)}")

    val tr = TRAITS[island][j]
    val (o3, a3) = choice(tr.right, tr.wrong, level + 2)
    qs += Question("Ciri-ciri", tr.prompt, null, o3, a3, tr.explain)

    val cq = countQuestion(island, j)
    val (o4, a4) = numbers(cq.right, level + 3)
    qs += Question("Sisi dan sudut", cq.prompt, null, o4, a4, cq.explain)

    val d = DAILY[island][j]
    val (o5, a5) = choice(d.shape.label, names.filter { it != d.shape.label }, level + 4)
    qs += Question("Kehidupan sehari-hari", "${d.name} ini berbentuk apa?", Visual.Emoji(d.emoji), o5, a5, d.explain)
    return qs
}

/** Benda sehari-hari untuk misi "temukan benda". */
val OBJECTS: Map<Shape, List<String>> = mapOf(
    L to listOf("🕐", "⚽", "🍩", "🪙", "🍪", "🍊"),
    P to listOf("🎲", "🧇", "🟨", "🪟", "🟦", "🔲"),
    PP to listOf("🚪", "📺", "📱", "📖", "💳", "🏳️"),
    S to listOf("⛺", "🍕", "🔺", "📐", "🧀", "⚠️"),
)
