package com.petualanganbangundatar.game.ui

import androidx.compose.animation.core.*
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.filled.Rule
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Diamond
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.TrackChanges
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.petualanganbangundatar.game.R
import com.petualanganbangundatar.game.game.*

private enum class Stage { DETAIL, EXPLORE, QUIZ, RESULT }
private data class Result(val correct: Int, val wrong: Int, val stars: Int, val passed: Boolean, val earnedStars: Int, val earnedDiamonds: Int, val earnedXp: Int, val score: Int)

private val body = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = Pbd.Ink, lineHeight = 21.sp)

@Composable
fun StarRow(n: Int, size: Dp = 34.dp) {
    val anim = rememberInfiniteTransition(label = "stars")
    val pulse by anim.animateFloat(1f, 1.08f, infiniteRepeatable(tween(900), RepeatMode.Reverse), label = "pulse")
    val motion = LocalStore.current.progress.motion
    Row(Modifier.semantics { contentDescription = "$n dari 3 bintang" }, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        for (k in 1..3) Icon(
            Icons.Filled.Star, null,
            tint = if (k <= n) Pbd.Gold else Color(0xFFC9D3E3),
            modifier = Modifier.size(size).graphicsLayer { if (k <= n && motion) { scaleX = pulse; scaleY = pulse } },
        )
    }
}

@Composable
fun PlayScreen(level: Int, onMap: () -> Unit, onNext: (Int) -> Unit) {
    val store = LocalStore.current
    val p = store.progress
    val valid = level in 1..TOTAL_LEVELS
    var stage by rememberSaveable { mutableStateOf(Stage.DETAIL) }
    var explore by remember { mutableStateOf<ExploreStats?>(null) }
    var result by remember { mutableStateOf<Result?>(null) }
    var run by remember { mutableIntStateOf(0) }

    if (!valid || !isLevelUnlocked(p, level)) {
        ScreenColumn {
            GameCard(Modifier.fillMaxWidth()) {
                Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Icon(Icons.Filled.Lock, null, tint = Pbd.Navy, modifier = Modifier.size(64.dp))
                    DialogTitle(if (valid) "Level $level masih terkunci" else "Level tidak ditemukan")
                    DialogBody(if (valid) "Selesaikan Level ${level - 1} terlebih dahulu." else "Pilih level dari Peta Petualangan.")
                    StartButton("KE PETA", icon = Icons.Filled.Map, onClick = onMap)
                }
            }
        }
        return
    }
    when (stage) {
        Stage.EXPLORE -> key(run) {
            ExploreScreen(level, onExit = onMap, onWin = { s -> explore = s; store.markExplored(level); stage = Stage.QUIZ })
        }
        Stage.DETAIL -> LevelDetail(level, onBack = onMap, onPlay = { stage = Stage.EXPLORE }, onQuiz = { stage = Stage.QUIZ })
        Stage.QUIZ -> Quiz(level, onBack = onMap) { correct ->
            val total = QUESTIONS_PER_LEVEL
            val r = store.finishLevel(level, correct, total)
            val e = explore
            val bonus = if (e != null) e.collected * 10 + e.livesLeft * 10 else 0
            result = Result(correct, total - correct, r.stars, r.passed, r.earnedStars, r.earnedDiamonds, r.earnedXp, correct * 100 + bonus)
            if (r.passed) Sound.play(Sfx.WIN)
            stage = Stage.RESULT
        }
        Stage.RESULT -> result?.let { r ->
            ResultView(level, r, explore, onNext = { onNext(level + 1) }, onRetry = { result = null; explore = null; run++; stage = Stage.EXPLORE }, onMap = onMap)
        }
    }
}

@Composable
fun ScreenColumn(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(top = topInset(), bottom = bottomInset(), start = 14.dp, end = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        content = content,
    )
}

@Composable
private fun PlayTop(level: Int, onBack: () -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        BackButton("Kembali ke Peta", onBack)
        Spacer(Modifier.width(12.dp))
        Column {
            Text(getIsland(level).name, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Pbd.Navy))
            Text("LEVEL $level", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 28.sp, color = Pbd.Navy, letterSpacing = 1.sp))
        }
    }
}

@Composable
private fun InfoRow(icon: ImageVector, label: String, text: String, tint: Color = Pbd.Primary) {
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(Pbd.CardBlue).padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, null, tint = tint, modifier = Modifier.size(22.dp))
        Spacer(Modifier.width(10.dp))
        Text(buildAnnotatedString { withStyle(SpanStyle(fontWeight = FontWeight.Black)) { append("$label: ") }; append(text) }, style = body)
    }
}

@Composable
private fun LevelDetail(level: Int, onBack: () -> Unit, onPlay: () -> Unit, onQuiz: () -> Unit) {
    val p = LocalStore.current.progress
    val def = getLevelDef(level)
    val best = p.bestStars[level] ?: 0
    val explored = level in p.explored
    ScreenColumn {
        PlayTop(level, onBack)
        GameCard(Modifier.fillMaxWidth()) {
            Box(Modifier.fillMaxWidth().aspectRatio(1.5f).clip(RoundedCornerShape(18.dp)).background(Color(0xFFE8F4FF))) {
                Image(painterResource(ISLAND_IMAGES[islandIndexOf(level)]), "Ilustrasi ${getIsland(level).name}", Modifier.fillMaxSize(), contentScale = ContentScale.Fit)
                Image(painterResource(R.drawable.hero_triangle), "Karakter segitiga kuning", Modifier.align(Alignment.BottomStart).padding(6.dp).size(92.dp))
            }
            Spacer(Modifier.height(10.dp))
            Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(def.place, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 24.sp, color = Pbd.Navy), textAlign = TextAlign.Center)
                Text(buildAnnotatedString { withStyle(SpanStyle(fontWeight = FontWeight.Black)) { append("Tujuan: ") }; append(def.goal) }, style = body, textAlign = TextAlign.Center)
                InfoRow(Icons.Filled.TrackChanges, "Misi", "${missionText(def)} (${def.count} bentuk)")
                InfoRow(Icons.AutoMirrored.Filled.Rule, "Tantangan", "rintangan, bendera akhir, lalu 5 soal")
                InfoRow(Icons.Filled.Schedule, "Waktu bermain", "± 3–5 menit")
                InfoRow(Icons.Filled.Star, "Bintang terbaik", "$best/3" + if (explored) " · eksplorasi selesai" else "", tint = Pbd.Gold)
                StarRow(best)
                StartButton("MULAI", Modifier.fillMaxWidth().testTag("level-play"), icon = Icons.Filled.PlayArrow, onClick = onPlay)
                if (explored) SecondaryButton("Langsung ke Kuis", Modifier.fillMaxWidth().testTag("quiz-direct"), icon = Icons.Filled.AutoAwesome, onClick = onQuiz)
            }
        }
    }
}

@Composable
private fun QuestionVisual(q: Question) {
    when (val v = q.visual) {
        null -> {}
        is Visual.Emoji -> Text(v.value, Modifier.fillMaxWidth(), fontSize = 72.sp, textAlign = TextAlign.Center)
        is Visual.One -> Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { ShapeIcon(v.shape, Color(v.color), 110.dp, rotate = v.rotate.toFloat()) }
        is Visual.Row -> Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterHorizontally)) {
            v.shapes.forEach { (s, c) -> ShapeIcon(s, Color(c), 42.dp) }
        }
    }
}

@Composable
private fun Quiz(level: Int, onBack: () -> Unit, onDone: (Int) -> Unit) {
    val questions = remember(level) { getLevelQuestions(level) }
    var index by rememberSaveable { mutableIntStateOf(0) }
    var chosen by rememberSaveable { mutableStateOf<Int?>(null) }
    var firstTry by rememberSaveable { mutableStateOf(true) }
    var correct by rememberSaveable { mutableIntStateOf(0) }
    val q = questions[index]
    val isRight = chosen != null && chosen == q.answer
    ScreenColumn {
        PlayTop(level, onBack)
        GameCard(Modifier.fillMaxWidth()) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Text("Soal ${index + 1}/${questions.size}", style = body.copy(fontWeight = FontWeight.Black))
                    Spacer(Modifier.weight(1f))
                    Pill(q.category, bg = Pbd.Gold, size = 12.sp)
                    Spacer(Modifier.weight(1f))
                    Text("Skor $correct", style = body.copy(fontWeight = FontWeight.Black))
                }
                GameProgressBar(index + if (isRight) 1 else 0, questions.size, Modifier.fillMaxWidth(), height = 10.dp, fill = Pbd.Primary)
                QuestionVisual(q)
                Text(q.prompt, Modifier.fillMaxWidth().testTag("quiz-prompt"), style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 21.sp, color = Pbd.Navy, lineHeight = 27.sp), textAlign = TextAlign.Center)
                q.options.forEachIndexed { i, o ->
                    val state = when {
                        chosen == null -> 0
                        i == chosen -> if (i == q.answer) 1 else -1
                        isRight && i == q.answer -> 1
                        else -> 0
                    }
                    val bg = when (state) { 1 -> Color(0xFFD5F5E0); -1 -> Color(0xFFFFE0E1); else -> Color.White }
                    val bd = when (state) { 1 -> Pbd.Green; -1 -> Pbd.Red; else -> Color(0xFFC9DBF2) }
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .heightIn(min = 54.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(bg)
                            .border(2.dp, bd, RoundedCornerShape(16.dp))
                            .clickable(enabled = !isRight, role = Role.Button) {
                                chosen = i
                                if (i == q.answer) { Sound.play(Sfx.RIGHT); if (firstTry) correct += 1 } else { Sound.play(Sfx.WRONG); firstTry = false }
                            }
                            .testTag("option-$i")
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(o, Modifier.weight(1f), style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = Pbd.Navy))
                        if (state == 1) Icon(Icons.Filled.Check, "Benar", tint = Pbd.Green)
                        if (state == -1) Icon(Icons.Filled.Close, "Salah", tint = Pbd.Red)
                    }
                }
                if (chosen != null) {
                    Column(
                        Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(if (isRight) Color(0xFFE3F8EA) else Color(0xFFFFEDEE)).padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            if (isRight) (if (firstTry) "Benar! Hebat! ✔" else "Benar! Tapi soal ini tidak dapat skor.") else "Belum tepat ✘ — coba pilih jawaban lain.",
                            style = body.copy(fontWeight = FontWeight.Black, color = if (isRight) Color(0xFF1B7A3F) else Pbd.Red),
                        )
                        Text(q.explain, style = body.copy(color = Pbd.Gray))
                        if (isRight) StartButton(if (index + 1 < questions.size) "SOAL BERIKUTNYA" else "LIHAT HASIL", Modifier.fillMaxWidth().testTag("quiz-next"), trailing = Icons.AutoMirrored.Filled.KeyboardArrowRight) {
                            if (index + 1 < questions.size) { index += 1; chosen = null; firstTry = true } else onDone(correct)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ResultView(level: Int, r: Result, explore: ExploreStats?, onNext: () -> Unit, onRetry: () -> Unit, onMap: () -> Unit) {
    val anim = rememberInfiniteTransition(label = "cheer")
    val jump by anim.animateFloat(0f, 1f, infiniteRepeatable(tween(520, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "jump")
    val motion = LocalStore.current.progress.motion
    ScreenColumn {
        GameCard(Modifier.fillMaxWidth().semantics { contentDescription = "Hasil level" }) {
            Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                OutlinedTitle(if (r.passed) "LEVEL SELESAI!" else "AYO COBA LAGI!", size = 30.sp)
                Image(
                    painterResource(R.drawable.hero_triangle), "Karakter segitiga merayakan",
                    Modifier.size(120.dp).graphicsLayer { if (r.passed && motion) translationY = -jump * 18.dp.toPx() },
                )
                StarRow(r.stars, 48.dp)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Stat("Skor", "${r.score}", Pbd.Navy)
                    Stat("Benar", "${r.correct}", Pbd.Green)
                    Stat("Salah", "${r.wrong}", Pbd.Red)
                    Stat("Bentuk", explore?.let { "${it.collected}/${it.target}" } ?: "—", Pbd.Navy)
                }
                if (r.passed) {
                    Row(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Star, null, tint = Pbd.Gold); Text("+${r.earnedStars}", style = body.copy(fontWeight = FontWeight.Black))
                        Icon(Icons.Filled.Diamond, null, tint = Color(0xFF35D4F5)); Text("+${r.earnedDiamonds}", style = body.copy(fontWeight = FontWeight.Black))
                        Text("XP +${r.earnedXp}", style = body.copy(fontWeight = FontWeight.Black))
                    }
                } else Text("Jawab minimal 3 soal dengan benar untuk membuka level berikutnya.", style = body, textAlign = TextAlign.Center)
                if (r.passed && r.earnedXp == 0) Text("Hadiah sudah diambil sebelumnya. Raih skor lebih tinggi untuk hadiah tambahan.", style = body.copy(fontSize = 13.sp, color = Pbd.Gray), textAlign = TextAlign.Center)
                if (r.passed && level == TOTAL_LEVELS) Text("Selamat! Semua 30 level sudah kamu taklukkan.", style = body.copy(fontWeight = FontWeight.Black), textAlign = TextAlign.Center)
                if (r.passed && level < TOTAL_LEVELS) StartButton("LANJUTKAN", Modifier.fillMaxWidth().testTag("result-next"), trailing = Icons.AutoMirrored.Filled.KeyboardArrowRight, onClick = onNext)
                SecondaryButton("ULANGI", Modifier.fillMaxWidth(), icon = Icons.Filled.Refresh, onClick = onRetry)
                SecondaryButton("KEMBALI KE PETA", Modifier.fillMaxWidth(), icon = Icons.Filled.Map, onClick = onMap)
            }
        }
    }
}

@Composable
private fun RowScope.Stat(label: String, value: String, color: Color) {
    Column(Modifier.weight(1f).clip(RoundedCornerShape(14.dp)).background(Pbd.CardBlue).padding(vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(label, style = body.copy(fontSize = 12.sp, color = Pbd.Gray))
        Text(value, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 20.sp, color = color))
    }
}
