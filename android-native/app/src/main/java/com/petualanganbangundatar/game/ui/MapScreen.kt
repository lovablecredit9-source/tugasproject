package com.petualanganbangundatar.game.ui

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Diamond
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.petualanganbangundatar.game.R
import com.petualanganbangundatar.game.game.ISLANDS
import com.petualanganbangundatar.game.game.TOTAL_LEVELS
import com.petualanganbangundatar.game.game.isLevelUnlocked

val ISLAND_IMAGES = listOf(R.drawable.island_bentuk, R.drawable.island_hutan, R.drawable.island_gunung, R.drawable.island_danau, R.drawable.island_kastil)

private fun parsePath(d: String, scale: Float): Path {
    val path = Path()
    val tok = d.split(" ").filter { it.isNotBlank() }
    var i = 0
    fun num(s: String) = s.trimStart('M', 'C').toFloat() * scale
    while (i < tok.size) {
        val t = tok[i]
        if (t.startsWith("M")) {
            path.moveTo(num(t), tok[i + 1].toFloat() * scale); i += 2
        } else if (t.startsWith("C")) {
            path.cubicTo(num(t), tok[i + 1].toFloat() * scale, tok[i + 2].toFloat() * scale, tok[i + 3].toFloat() * scale, tok[i + 4].toFloat() * scale, tok[i + 5].toFloat() * scale); i += 6
        } else i++
    }
    return path
}

@Composable
fun MapScreen(onBack: () -> Unit, onLevel: (Int) -> Unit) {
    val p = LocalStore.current.progress
    val notice = LocalNotice.current
    val done = p.completed.size
    val float = rememberInfiniteTransition(label = "float")
    val bob by float.animateFloat(0f, 1f, infiniteRepeatable(tween(2600, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "bob")
    val motion = p.motion
    Box(Modifier.fillMaxSize()) {
        Image(painterResource(R.drawable.bg_map), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(top = topInset(), bottom = bottomInset())) {
            Row(Modifier.padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                BackButton("Kembali ke Beranda", onBack)
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                    OutlinedTitle("PETA PETUALANGAN", size = 26.sp, fill = Color.White)
                    OutlinedTitle("Jelajahi Dunia, Temukan Bentuknya!", size = 13.sp, fill = Pbd.Navy, stroke = Color.White)
                }
                Spacer(Modifier.width(44.dp))
            }
            BoxWithConstraints(Modifier.fillMaxWidth()) {
                val w = maxWidth
                val unit = w / 100f
                val density = LocalDensity.current
                Box(Modifier.fillMaxWidth().height(unit * MAP_CANVAS)) {
                    val scalePx = with(density) { unit.toPx() }
                    val path = remember(scalePx) { parsePath(MAP_PATH, scalePx) }
                    Canvas(Modifier.matchParentSize()) {
                        drawPath(path, Color.White.copy(alpha = 0.95f), style = Stroke(width = 5.dp.toPx(), cap = StrokeCap.Round, pathEffect = PathEffect.dashPathEffect(floatArrayOf(1f, 16.dp.toPx()))))
                    }
                    ISLANDS.forEachIndexed { i, island ->
                        val l = ISLAND_LAYOUTS[i]
                        val iw = unit * l.w
                        val ih = iw / l.ratio
                        val phase = if (i % 2 == 0) bob else 1f - bob
                        Box(
                            Modifier
                                .offset(x = unit * l.x, y = unit * l.y)
                                .size(iw, ih)
                                .graphicsLayer { translationY = if (motion) (phase - 0.5f) * 10.dp.toPx() else 0f }
                                .semantics { contentDescription = "Wilayah ${i + 1}: ${island.name} — ${island.theme}" },
                        ) {
                            Image(painterResource(ISLAND_IMAGES[i]), "${i + 1}. ${island.name}", Modifier.fillMaxSize(), contentScale = ContentScale.FillBounds)
                            OutlinedTitle("${i + 1}. ${island.name}", Modifier.align(Alignment.TopCenter).padding(top = ih * 0.04f), size = 16.sp, fill = Color.White)
                            l.spots.forEachIndexed { j, (sx, sy) ->
                                val level = island.first + j
                                val open = isLevelUnlocked(p, level)
                                val finished = level in p.completed
                                val here = level == p.currentLevel && open
                                val bx = iw * (sx / 100f)
                                val by = ih * (sy / 100f)
                                if (here) Image(
                                    painterResource(R.drawable.hero_triangle), null,
                                    Modifier.offset(x = bx - 4.dp, y = by - 58.dp).size(40.dp),
                                )
                                LevelBadge(level, open, finished, here, Modifier.offset(x = bx - 21.dp, y = by - 21.dp)) {
                                    if (open) onLevel(level) else notice("Level terkunci", "Selesaikan Level ${level - 1} untuk membuka Level $level.")
                                }
                            }
                        }
                    }
                }
            }
            Row(
                Modifier
                    .padding(horizontal = 14.dp, vertical = 10.dp)
                    .fillMaxWidth()
                    .shadow(6.dp, RoundedCornerShape(22.dp))
                    .clip(RoundedCornerShape(22.dp))
                    .background(Color.White.copy(alpha = 0.96f))
                    .clickable(role = Role.Button) { notice("Koleksi Bentuk", "Setiap level yang selesai menambah satu kartu bentuk. Koleksimu: $done dari $TOTAL_LEVELS.") }
                    .padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(Icons.Filled.Diamond, null, tint = Pbd.Purple, modifier = Modifier.size(32.dp))
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Text("KOLEKSI BENTUK", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 15.sp, color = Pbd.Navy))
                    GameProgressBar(done, TOTAL_LEVELS, Modifier.fillMaxWidth().padding(top = 6.dp))
                }
                Text("$done/$TOTAL_LEVELS", Modifier.padding(horizontal = 8.dp), style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 15.sp, color = Pbd.Navy))
                Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, tint = Pbd.Navy)
            }
        }
    }
}

@Composable
private fun LevelBadge(level: Int, open: Boolean, finished: Boolean, here: Boolean, modifier: Modifier, onClick: () -> Unit) {
    val bg = when {
        finished -> Pbd.Green
        open -> Pbd.Blue
        else -> Color(0xFF3A4462)
    }
    val label = "Level $level" + when { finished -> " — selesai"; open -> " — mulai"; else -> " terkunci" }
    Box(
        modifier
            .size(42.dp)
            .shadow(5.dp, CircleShape)
            .clip(CircleShape)
            .background(bg)
            .border(if (here) 4.dp else 3.dp, if (here || finished) Pbd.Gold else Color.White, CircleShape)
            .clickable(role = Role.Button) { onClick() }
            .semantics { contentDescription = label }
            .testTag("level-$level"),
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(
                when { finished -> Icons.Filled.Check; open -> Icons.Filled.Star; else -> Icons.Filled.Lock },
                null, tint = if (open && !finished) Pbd.Gold else Color.White, modifier = Modifier.size(13.dp),
            )
            Text("$level", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color.White, lineHeight = 13.sp))
        }
    }
}
