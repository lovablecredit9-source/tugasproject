package com.petualanganbangundatar.game.ui

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.VolumeOff
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.petualanganbangundatar.game.R
import com.petualanganbangundatar.game.game.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin

data class ExploreStats(val collected: Int, val target: Int, val livesLeft: Int)

private class Theme(val sky0: Int, val sky1: Int, val grass: Int, val dirt: Int, val dirtDark: Int, val tree: Int, val trunk: Int, val far: Int, val hazard: Int, val flag: Int)

private fun c(hex: Long) = hex.toInt()
private val THEMES = listOf(
    Theme(c(0xFF6CC8FF), c(0xFFD8F3FF), c(0xFF5FD04A), c(0xFFB97A3E), c(0xFF8A5427), c(0xFF3FAE3A), c(0xFF7A4A22), c(0xFF9FDC9A), c(0xFF8B95A8), c(0xFFFF4D5E)),
    Theme(c(0xFF8FB7FF), c(0xFFEFE1FF), c(0xFF7BD95A), c(0xFF7D5A9E), c(0xFF5B3F78), c(0xFFA15CFF), c(0xFF5A3A2A), c(0xFFC3A6FF), c(0xFFB04FD6), c(0xFFFFC928)),
    Theme(c(0xFF7CC4FF), c(0xFFF4FBFF), c(0xFFF2F8FF), c(0xFF8B93A3), c(0xFF666E7D), c(0xFF2F8A5A), c(0xFF5B3B22), c(0xFFCFE3F5), c(0xFF5F6B80), c(0xFFFF8A1F)),
    Theme(c(0xFF5FD0FF), c(0xFFD4F8FF), c(0xFF4FD39A), c(0xFF5D7BB0), c(0xFF3F5B8F), c(0xFF2FB58F), c(0xFF5A4026), c(0xFF93E2E6), c(0xFF8A4FD6), c(0xFF9B5CFF)),
    Theme(c(0xFF7FB0FF), c(0xFFFFE8C4), c(0xFF9BE15D), c(0xFFA48A72), c(0xFF7A6450), c(0xFFFF6B6B), c(0xFF6B5444), c(0xFFF3C7A6), c(0xFF6C6F8C), c(0xFF2F80FF)),
)
val SHAPE_FILL = mapOf(Shape.PERSEGI to 0xFF2F80FF, Shape.PERSEGI_PANJANG to 0xFF35C26B, Shape.SEGITIGA to 0xFFFFC928, Shape.LINGKARAN to 0xFFFF5D73)

private class Particle(var x: Float, var y: Float, val vx: Float, var vy: Float, var life: Float, val color: Int, val text: String? = null)
private class Anim(var squash: Float = 0f, var collect: Float = 0f, var winAt: Double = 0.0, var hurtFlash: Float = 0f)

/** Penggambar adegan platformer dengan android.graphics.Canvas (port drawScene di website). */
private class SceneRenderer(val hero: Bitmap?) {
    val p = Paint(Paint.ANTI_ALIAS_FLAG)
    val path = Path()
    val r = RectF()

    fun shape(cv: android.graphics.Canvas, s: Shape, x: Float, y: Float, rr: Float, fill: Int) {
        path.reset()
        when (s) {
            Shape.PERSEGI -> path.addRoundRect(RectF(x - rr, y - rr, x + rr, y + rr), 3f, 3f, Path.Direction.CW)
            Shape.PERSEGI_PANJANG -> path.addRoundRect(RectF(x - rr * 1.35f, y - rr * 0.75f, x + rr * 1.35f, y + rr * 0.75f), 3f, 3f, Path.Direction.CW)
            Shape.SEGITIGA -> { path.moveTo(x, y - rr * 1.1f); path.lineTo(x + rr * 1.15f, y + rr * 0.85f); path.lineTo(x - rr * 1.15f, y + rr * 0.85f); path.close() }
            Shape.LINGKARAN -> path.addCircle(x, y, rr, Path.Direction.CW)
        }
        p.style = Paint.Style.FILL; p.color = fill; cv.drawPath(path, p)
        p.style = Paint.Style.STROKE; p.strokeWidth = 3f; p.color = android.graphics.Color.WHITE; cv.drawPath(path, p)
        p.style = Paint.Style.FILL
    }

    private fun tri(cv: android.graphics.Canvas, x1: Float, y1: Float, x2: Float, y2: Float, x3: Float, y3: Float) {
        path.reset(); path.moveTo(x1, y1); path.lineTo(x2, y2); path.lineTo(x3, y3); path.close(); cv.drawPath(path, p)
    }

    fun draw(cv: android.graphics.Canvas, w: World, cw: Float, ch: Float, parts: List<Particle>, anim: Anim) {
        val map = w.map
        val th = THEMES.getOrElse(map.island) { THEMES[0] }
        val s = ch / WORLD_H.toFloat()
        val viewW = cw / s
        val pl = w.player
        val cam = maxOf(0f, minOf((map.length - viewW).toFloat(), (pl.x + PLAYER_W / 2 - viewW * 0.38).toFloat()))
        val t = w.t.toFloat()
        p.shader = android.graphics.LinearGradient(0f, 0f, 0f, ch, th.sky0, th.sky1, android.graphics.Shader.TileMode.CLAMP)
        cv.drawRect(0f, 0f, cw, ch, p)
        p.shader = null
        cv.save()
        cv.scale(s, s)

        p.color = android.graphics.Color.argb(230, 255, 255, 255)
        for (i in 0 until 6) {
            val span = viewW + 300
            val cx = (((i * 260 + t * 10 - cam * 0.2f) % span) + span) % span - 150
            val cy = 40f + (i % 3) * 30
            cv.drawCircle(cx, cy, 18f, p); cv.drawCircle(cx + 22, cy - 8, 22f, p); cv.drawCircle(cx + 46, cy, 16f, p)
        }
        p.color = th.far
        val off = -(cam * 0.45f) % 300
        var fx = off - 300
        while (fx < viewW + 300) {
            when (map.island) {
                2 -> {
                    tri(cv, fx, 260f, fx + 90, 120f, fx + 180, 260f); tri(cv, fx + 130, 260f, fx + 220, 150f, fx + 310, 260f)
                    p.color = android.graphics.Color.WHITE; tri(cv, fx + 70, 146f, fx + 90, 120f, fx + 110, 146f); p.color = th.far
                }
                4 -> {
                    cv.drawRect(fx + 40, 150f, fx + 80, 260f, p); cv.drawRect(fx + 150, 120f, fx + 200, 260f, p)
                    tri(cv, fx + 35, 150f, fx + 60, 110f, fx + 85, 150f); tri(cv, fx + 145, 120f, fx + 175, 75f, fx + 205, 120f)
                }
                else -> {
                    r.set(fx - 40, 190f, fx + 200, 330f); cv.drawArc(r, 180f, 180f, true, p)
                    r.set(fx + 140, 210f, fx + 320, 310f); cv.drawArc(r, 180f, 180f, true, p)
                }
            }
            fx += 300
        }
        cv.translate(-cam, 0f)

        p.color = if (map.island == 3) c(0xFF3AA8FF) else c(0xFF4FB6FF)
        cv.drawRect(cam, 325f, cam + viewW, 365f, p)
        p.style = Paint.Style.STROKE; p.strokeWidth = 2f; p.color = android.graphics.Color.argb(150, 255, 255, 255)
        var wx = floor(cam / 40) * 40
        while (wx < cam + viewW + 40) {
            val wy = 332 + sin(t * 3 + wx * 0.05f) * 2
            path.reset(); path.moveTo(wx, wy); path.quadTo(wx + 10, wy - 4, wx + 20, wy); cv.drawPath(path, p)
            wx += 40
        }
        p.style = Paint.Style.FILL

        fun visible(x: Float, wd: Float) = x + wd > cam - 60 && x < cam + viewW + 60
        for (d in map.decor) {
            if (d.kind != DecorKind.WATERFALL || !visible(d.x.toFloat() - 20, 60f)) continue
            val dx = d.x.toFloat(); val dy = d.y.toFloat()
            p.color = c(0xFF8FDCFF); cv.drawRect(dx - 14, dy - 170, dx + 14, dy, p)
            p.color = android.graphics.Color.argb(190, 255, 255, 255)
            for (k in 0 until 6) {
                val yy = dy - 170 + (((t * 90 + k * 30) % 170) + 170) % 170
                cv.drawRect(dx - 10 + (k % 3) * 8, yy, dx - 7 + (k % 3) * 8, yy + 14, p)
            }
        }
        for (pf in map.platforms) {
            val at = platformAt(pf, w.t)
            val x = at.x.toFloat(); val y = at.y.toFloat(); val pw = pf.w.toFloat(); val ph = pf.h.toFloat()
            if (!visible(x, pw)) continue
            when (pf.kind) {
                PlatformKind.GROUND -> {
                    p.color = th.dirt; r.set(x, y, x + pw, y + ph); cv.drawRoundRect(r, 10f, 10f, p)
                    p.color = th.dirtDark
                    var gx = x + 20
                    while (gx < x + pw - 10) { cv.drawCircle(gx, y + 40 + ((gx * 7) % 30), 5f, p); gx += 46 }
                    p.color = th.grass; r.set(x - 3, y - 4, x + pw + 3, y + 12); cv.drawRoundRect(r, 8f, 8f, p)
                }
                PlatformKind.ROCK -> {
                    p.color = c(0xFF9AA3B5); r.set(x, y, x + pw, y + ph); cv.drawRoundRect(r, 12f, 12f, p)
                    p.color = c(0xFFC4CBD8); r.set(x + 7, y + 6, x + pw - 15, y + 16); cv.drawRoundRect(r, 5f, 5f, p)
                }
                PlatformKind.BRIDGE -> {
                    p.style = Paint.Style.STROKE; p.strokeWidth = 2f; p.color = c(0xFF7A4A22)
                    path.reset(); path.moveTo(x, y - 18); path.quadTo(x + pw / 2, y - 6, x + pw, y - 18); cv.drawPath(path, p)
                    p.style = Paint.Style.FILL
                    var bx = x; var k = 0
                    while (bx < x + pw) { p.color = if (k % 2 == 1) c(0xFFC68A4A) else c(0xFFB07636); cv.drawRect(bx, y, bx + 16, y + ph, p); bx += 18; k++ }
                }
                else -> {
                    val moving = pf.kind == PlatformKind.MOVING
                    p.color = th.dirt; tri(cv, x + 6, y + ph, x + pw / 2, y + ph + 26, x + pw - 6, y + ph)
                    p.color = if (moving) c(0xFFFFD25A) else th.grass; r.set(x, y, x + pw, y + ph); cv.drawRoundRect(r, 8f, 8f, p)
                    if (moving) {
                        p.color = c(0xFF13306B); p.textSize = 12f; p.textAlign = Paint.Align.CENTER; p.isFakeBoldText = true
                        cv.drawText(if (pf.move?.axis == Axis.Y) "↕" else "↔", x + pw / 2, y + 12, p)
                    }
                }
            }
        }
        for (d in map.decor) {
            val dx = d.x.toFloat(); val dy = d.y.toFloat(); val z = d.size.toFloat()
            if (d.kind == DecorKind.WATERFALL || !visible(dx - 40, 80f)) continue
            when (d.kind) {
                DecorKind.TREE -> {
                    p.color = th.trunk; cv.drawRect(dx - 4 * z, dy - 40 * z, dx + 4 * z, dy, p)
                    p.color = th.tree
                    when (map.island) {
                        2 -> tri(cv, dx, dy - 95 * z, dx + 26 * z, dy - 30 * z, dx - 26 * z, dy - 30 * z)
                        4 -> { cv.drawRect(dx - 14 * z, dy - 80 * z, dx + 14 * z, dy - 30 * z, p); tri(cv, dx - 18 * z, dy - 80 * z, dx, dy - 105 * z, dx + 18 * z, dy - 80 * z) }
                        else -> { cv.drawCircle(dx, dy - 55 * z, 24 * z, p); cv.drawCircle(dx + 16 * z, dy - 44 * z, 16 * z, p) }
                    }
                }
                DecorKind.BUSH -> {
                    p.color = th.tree
                    r.set(dx - 14 * z, dy - 8 - 14 * z, dx + 14 * z, dy - 8 + 14 * z); cv.drawArc(r, 180f, 180f, true, p)
                    r.set(dx + 16 - 10 * z, dy - 6 - 10 * z, dx + 16 + 10 * z, dy - 6 + 10 * z); cv.drawArc(r, 180f, 180f, true, p)
                    p.color = android.graphics.Color.WHITE; cv.drawCircle(dx + 4, dy - 14, 2.5f, p)
                }
                else -> { p.color = c(0xFFA9B0BF); r.set(dx - 16, dy - 15, dx + 16, dy + 3); cv.drawArc(r, 180f, 180f, true, p) }
            }
        }
        for (h in map.hazards) {
            val at = hazardAt(h, w.t)
            val x = at.x.toFloat(); val y = at.y.toFloat(); val hw = h.w.toFloat(); val hh = h.h.toFloat()
            if (!visible(x, hw)) continue
            if (h.kind == HazardKind.SPIKE) {
                p.color = th.hazard
                var sx = x
                while (sx < x + hw - 4) { tri(cv, sx, y + hh, sx + 6, y, sx + 12, y + hh); sx += 12 }
            } else {
                val cx = x + hw / 2; val cy = y + hh / 2
                cv.save(); cv.translate(cx, cy); cv.rotate((t * 4 * 180 / PI).toFloat())
                p.color = c(0xFFE5484D); path.reset()
                for (k in 0 until 16) {
                    val rr = if (k % 2 == 1) hw / 2 else hw / 2 + 6
                    val a = k / 16f * 2 * PI.toFloat()
                    if (k == 0) path.moveTo(cos(a) * rr, sin(a) * rr) else path.lineTo(cos(a) * rr, sin(a) * rr)
                }
                path.close(); cv.drawPath(path, p); cv.restore()
                p.color = android.graphics.Color.WHITE; cv.drawCircle(cx - 5, cy - 3, 4f, p); cv.drawCircle(cx + 5, cy - 3, 4f, p)
                p.color = c(0xFF13306B); cv.drawCircle(cx - 5, cy - 2, 2f, p); cv.drawCircle(cx + 5, cy - 2, 2f, p)
            }
        }
        for (cp in map.checkpoints) {
            val on = w.checkpoint.x >= cp.x
            val x = cp.x.toFloat(); val y = cp.y.toFloat()
            p.color = c(0xFFE9EEF7); cv.drawRect(x, y - 60, x + 4, y, p)
            p.color = if (on) c(0xFF35C26B) else c(0xFF8B95A8); tri(cv, x + 4, y - 60, x + 28, y - 52, x + 4, y - 44)
        }
        val f = map.flag
        val fxp = f.x.toFloat(); val fyp = f.y.toFloat()
        p.color = c(0xFFF4F6FB); cv.drawRect(fxp, fyp - 120, fxp + 6, fyp, p)
        p.color = c(0xFFFFC928); cv.drawCircle(fxp + 3, fyp - 122, 6f, p)
        p.color = th.flag; path.reset(); path.moveTo(fxp + 6, fyp - 116)
        for (k in 0..10) path.lineTo(fxp + 6 + k * 5, fyp - 116 + sin(t * 5 + k * 0.6f) * 3 + k * 1.6f)
        path.lineTo(fxp + 56, fyp - 84); path.lineTo(fxp + 6, fyp - 84); path.close(); cv.drawPath(path, p)
        p.isFakeBoldText = false
        if (w.collected < map.target) { p.textSize = 20f; p.textAlign = Paint.Align.CENTER; cv.drawText("🔒", fxp + 30, fyp - 130, p) }

        for (it in map.items) {
            val ix = it.x.toFloat()
            if (it.id in w.taken || !visible(ix - 30, 60f)) continue
            val y = it.y.toFloat() + sin(t * 3 + it.id) * 4
            p.color = android.graphics.Color.argb(115, 255, 255, 255); cv.drawCircle(ix, y, 20 + sin(t * 4 + it.id) * 2, p)
            if (it.emoji != null) {
                p.textSize = 26f; p.textAlign = Paint.Align.CENTER; p.color = android.graphics.Color.BLACK
                cv.drawText(it.emoji, ix, y + 9, p)
            } else shape(cv, it.shape, ix, y, 11f, SHAPE_FILL.getValue(it.shape).toInt())
            if (it.id in w.warned) {
                p.style = Paint.Style.STROKE; p.strokeWidth = 3f; p.color = c(0xFFE5484D)
                cv.drawLine(ix - 10, y - 10, ix + 10, y + 10, p); cv.drawLine(ix + 10, y - 10, ix - 10, y + 10, p)
                p.style = Paint.Style.FILL
            }
        }

        val moving = abs(pl.vx) > 20 && pl.onGround
        var sx = 1f; var sy = 1f; var rot = 0f; var bob = 0f
        if (moving) { bob = abs(sin(t * 14)) * 3; rot = sin(t * 14) * 0.07f }
        if (!pl.onGround) { if (pl.vy < 0) { sx = 0.9f; sy = 1.1f } else { sx = 1.04f; sy = 0.97f; rot = 0.12f * pl.facing } }
        if (anim.squash > 0) { sx = 1.15f; sy = 0.86f }
        if (anim.collect > 0) { sx *= 1.08f; sy *= 1.08f }
        if (w.status == Status.WON) { val k = (w.t - anim.winAt).toFloat(); bob = abs(sin(k * 8)) * 18; rot = sin(k * 8) * 0.15f }
        val blink = pl.inv > 0 && floor(t * 12).toInt() % 2 == 0
        if (!blink) {
            cv.save()
            cv.translate((pl.x + PLAYER_W / 2).toFloat(), (pl.y + PLAYER_H + 2).toFloat() - bob)
            cv.rotate((rot * 180 / PI).toFloat())
            cv.scale(sx * pl.facing, sy)
            if (anim.collect > 0) { p.color = android.graphics.Color.argb(128, 255, 230, 90); cv.drawCircle(0f, -30f, 36f, p) }
            if (hero != null) { r.set(-30f, -61f, 30f, 0f); cv.drawBitmap(hero, null, r, p) }
            else { p.color = c(0xFFFFC928); tri(cv, 0f, -56f, 26f, 0f, -26f, 0f) }
            cv.restore()
        }
        for (pt in parts) {
            p.alpha = (minOf(1f, pt.life * 2).coerceAtLeast(0f) * 255).toInt()
            if (pt.text != null) {
                val a = p.alpha; p.color = pt.color; p.alpha = a; p.textSize = 16f; p.isFakeBoldText = true; p.textAlign = Paint.Align.CENTER
                cv.drawText(pt.text, pt.x, pt.y, p); p.isFakeBoldText = false
            } else { val a = p.alpha; p.color = pt.color; p.alpha = a; cv.drawCircle(pt.x, pt.y, 4f, p) }
        }
        p.alpha = 255
        cv.restore()
        if (anim.hurtFlash > 0) { p.color = android.graphics.Color.argb((anim.hurtFlash * 0.6f * 255).toInt(), 229, 72, 77); cv.drawRect(0f, 0f, cw, ch, p) }
    }
}

private enum class Phase { PLAY, WON, OVER }

@Composable
fun ExploreScreen(level: Int, onWin: (ExploreStats) -> Unit, onExit: () -> Unit) {
    val store = LocalStore.current
    val p = store.progress
    val map = remember(level) { buildMap(level) }
    val def = getLevelDef(level)
    val ctx = LocalContext.current
    val hero = remember { BitmapFactory.decodeResource(ctx.resources, R.drawable.hero_triangle) }
    val renderer = remember { SceneRenderer(hero) }
    var world by remember { mutableStateOf(createWorld(map)) }
    val input = remember { Input() }
    // Ketukan lompat singkat disimpan sampai frame berikutnya agar tidak terlewat di HP yang lambat.
    val jumpTap = remember { booleanArrayOf(false) }
    val stepInput = remember { Input() }
    val parts = remember { mutableListOf<Particle>() }
    val anim = remember { Anim() }
    var frame by remember { mutableLongStateOf(0L) }
    var run by remember { mutableIntStateOf(0) }
    var paused by remember { mutableStateOf(false) }
    var phase by remember { mutableStateOf(Phase.PLAY) }
    var collected by remember { mutableIntStateOf(0) }
    var lives by remember { mutableIntStateOf(START_LIVES) }
    var sorted by remember { mutableStateOf(mapOf<Shape, Int>()) }
    var toast by remember { mutableStateOf<String?>(null) }
    val winCb by rememberUpdatedState(onWin)
    val focus = remember { FocusRequester() }

    fun restart() {
        world = createWorld(map); parts.clear(); collected = 0; lives = START_LIVES; sorted = emptyMap()
        phase = Phase.PLAY; paused = false; input.left = false; input.right = false; input.jump = false; run++
    }

    // Jeda otomatis saat aplikasi ditinggalkan; tombol kembali membuka menu jeda.
    val owner = LocalLifecycleOwner.current
    DisposableEffect(owner) {
        val obs = LifecycleEventObserver { _, e -> if (e == Lifecycle.Event.ON_PAUSE) paused = true }
        owner.lifecycle.addObserver(obs)
        onDispose { owner.lifecycle.removeObserver(obs) }
    }
    BackHandler(enabled = !paused && phase == Phase.PLAY) { paused = true }
    LaunchedEffect(toast) { if (toast != null) { delay(1800); toast = null } }
    LaunchedEffect(Unit) { runCatching { focus.requestFocus() } }

    // Game loop dengan delta time; berjalan hanya selama layar eksplorasi tampil dan tidak dijeda.
    LaunchedEffect(paused, phase == Phase.OVER, run) {
        if (paused || phase == Phase.OVER) return@LaunchedEffect
        var last = withFrameNanos { it }
        var done = false
        while (isActive && !done) {
            val now = withFrameNanos { it }
            val dt = minOf(0.05, (now - last) / 1e9)
            last = now
            val w = world
            anim.squash = maxOf(0f, anim.squash - dt.toFloat())
            anim.collect = maxOf(0f, anim.collect - dt.toFloat())
            anim.hurtFlash = maxOf(0f, anim.hurtFlash - dt.toFloat() * 2)
            val steps = if (dt > 1.0 / 45) 2 else 1
            val events = mutableListOf<GameEvent>()
            stepInput.left = input.left; stepInput.right = input.right; stepInput.jump = input.jump || jumpTap[0]
            jumpTap[0] = false
            repeat(steps) { events += stepWorld(w, stepInput, dt / steps) }
            if (w.status == Status.WON) w.t += dt
            val pl = w.player
            for (e in events) when (e) {
                GameEvent.JUMP -> Sound.play(Sfx.JUMP)
                GameEvent.LAND -> anim.squash = 0.1f
                GameEvent.COLLECT -> {
                    Sound.play(Sfx.COLLECT); anim.collect = 0.3f
                    val colors = intArrayOf(c(0xFFFFC928), c(0xFFFFFFFF), c(0xFFFF8A1F))
                    for (k in 0 until 10) parts += Particle((pl.x + PLAYER_W / 2).toFloat(), (pl.y + 10).toFloat(), cos(k.toFloat()) * 120, sin(k.toFloat()) * 120 - 60, 0.6f, colors[k % 3])
                    parts += Particle((pl.x + PLAYER_W / 2).toFloat(), (pl.y - 24).toFloat(), 0f, -50f, 0.9f, c(0xFF13306B), "+1")
                    collected = w.collected; sorted = w.sorted.toMap()
                }
                GameEvent.DECOY -> { Sound.play(Sfx.DECOY); toast = def.target?.let { "Itu bukan ${it.id}!" } ?: "Bukan itu!" }
                GameEvent.HURT -> { Sound.play(Sfx.HURT); anim.hurtFlash = 1f; lives = w.lives; if (w.lives > 0) toast = "Aduh! Coba lagi dari titik aman." }
                GameEvent.GAMEOVER -> phase = Phase.OVER
                GameEvent.CHECKPOINT -> toast = "Titik aman tersimpan!"
                GameEvent.NEED -> toast = "Kumpulkan ${map.target - w.collected} lagi untuk membuka bendera!"
                GameEvent.WIN -> {
                    Sound.play(Sfx.WIN); anim.winAt = w.t; phase = Phase.WON
                    val colors = intArrayOf(c(0xFFFFC928), c(0xFF2F80FF), c(0xFFFF5D73), c(0xFF35C26B))
                    for (k in 0 until 30) parts += Particle((pl.x + 17).toFloat(), pl.y.toFloat(), ((Math.random() - 0.5) * 300).toFloat(), (-Math.random() * 300).toFloat(), 1.4f, colors[k % 4])
                }
            }
            val it = parts.iterator()
            while (it.hasNext()) {
                val pt = it.next()
                pt.life -= dt.toFloat(); pt.x += pt.vx * dt.toFloat(); pt.y += pt.vy * dt.toFloat()
                if (pt.text == null) pt.vy += 400 * dt.toFloat()
                if (pt.life <= 0) it.remove()
            }
            frame++
            if (w.status == Status.WON && w.t - anim.winAt > 1.6) {
                done = true
                winCb(ExploreStats(w.collected, map.target, w.lives))
            }
        }
    }

    val sortKinds = if (map.island == 1) listOf(Shape.PERSEGI, Shape.PERSEGI_PANJANG) else SHAPE_KINDS
    Column(
        Modifier
            .fillMaxSize()
            .padding(top = topInset(), bottom = bottomInset(), start = 10.dp, end = 10.dp)
            .focusRequester(focus)
            .focusable()
            .onKeyEvent { e ->
                val down = e.type == KeyEventType.KeyDown
                when (e.key) {
                    Key.DirectionLeft, Key.A -> { input.left = down; true }
                    Key.DirectionRight, Key.D -> { input.right = down; true }
                    Key.Spacebar, Key.DirectionUp, Key.W -> { input.jump = down; true }
                    Key.P, Key.Escape -> { if (down) paused = !paused; true }
                    else -> false
                }
            },
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(
                Modifier.clip(RoundedCornerShape(50)).background(Color.White).padding(horizontal = 8.dp, vertical = 6.dp).semantics { contentDescription = "Nyawa $lives dari $START_LIVES" },
            ) { for (i in 0 until START_LIVES) Icon(Icons.Filled.Favorite, null, tint = if (i < lives) Pbd.Red else Color(0xFFCFD6E2), modifier = Modifier.size(20.dp)) }
            Row(
                Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).background(Pbd.Navy).padding(horizontal = 10.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(missionText(def).uppercase(), Modifier.weight(1f), style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color.White, lineHeight = 13.sp), textAlign = TextAlign.Center)
                Text("$collected/${map.target}", Modifier.padding(start = 6.dp).testTag("collect-count"), style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 18.sp, color = Pbd.Gold))
            }
            RoundIconButton(if (p.muted) Icons.AutoMirrored.Filled.VolumeOff else Icons.AutoMirrored.Filled.VolumeUp, if (p.muted) "Nyalakan suara" else "Matikan suara", size = 40.dp) { store.setMuted(!p.muted) }
            RoundIconButton(Icons.Filled.Pause, "Jeda", size = 40.dp, enabled = phase == Phase.PLAY) { paused = true }
        }
        if (def.kind == MissionKind.SORT) Row(
            Modifier.align(Alignment.CenterHorizontally).clip(RoundedCornerShape(50)).background(Color.White).padding(horizontal = 12.dp, vertical = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            sortKinds.forEach { k ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    ShapeIcon(k, Color(SHAPE_FILL.getValue(k)), 20.dp)
                    Text("${sorted[k] ?: 0}", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 15.sp, color = Pbd.Navy))
                }
            }
        }
        Box(Modifier.weight(1f).fillMaxWidth().shadow(6.dp, RoundedCornerShape(22.dp)).clip(RoundedCornerShape(22.dp))) {
            Canvas(Modifier.fillMaxSize().testTag("explore-canvas").semantics { contentDescription = "Area permainan Level $level. ${missionText(def)}" }) {
                frame // dibaca agar kanvas digambar ulang setiap frame
                drawIntoCanvas { renderer.draw(it.nativeCanvas, world, size.width, size.height, parts, anim) }
            }
            toast?.let {
                Text(it, Modifier.align(Alignment.TopCenter).padding(10.dp).clip(RoundedCornerShape(50)).background(Pbd.Navy.copy(alpha = 0.9f)).padding(horizontal = 14.dp, vertical = 8.dp),
                    style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White), textAlign = TextAlign.Center)
            }
            if (phase == Phase.WON) OutlinedTitle("BERHASIL MENJELAJAH!", Modifier.align(Alignment.Center), size = 26.sp)
            if (paused || phase == Phase.OVER) {
                Column(
                    Modifier.fillMaxSize().background(Pbd.Navy.copy(alpha = 0.72f)).padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
                ) {
                    OutlinedTitle(if (phase == Phase.OVER) "Nyawa habis!" else "Jeda", size = 30.sp)
                    Text(if (phase == Phase.OVER) "Jangan menyerah, ayo coba lagi!" else "Istirahat sebentar, petualang.", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = Color.White))
                    if (phase != Phase.OVER) StartButton("LANJUTKAN", Modifier.fillMaxWidth(), icon = Icons.Filled.PlayArrow) { paused = false; runCatching { focus.requestFocus() } }
                    SecondaryButton("ULANGI", Modifier.fillMaxWidth(), icon = Icons.Filled.Refresh) { restart() }
                    SecondaryButton("KEMBALI KE PETA", Modifier.fillMaxWidth(), icon = Icons.Filled.Map, onClick = onExit)
                }
            }
        }
        Row(Modifier.fillMaxWidth().padding(bottom = 2.dp), verticalAlignment = Alignment.CenterVertically) {
            HoldButton(Icons.AutoMirrored.Filled.ArrowBack, "Jalan ke kiri", 66.dp, Color.White, Pbd.Navy, "pad-left") { input.left = it }
            Spacer(Modifier.width(14.dp))
            HoldButton(Icons.AutoMirrored.Filled.ArrowForward, "Jalan ke kanan", 66.dp, Color.White, Pbd.Navy, "pad-right") { input.right = it }
            Spacer(Modifier.weight(1f))
            HoldButton(Icons.Filled.ArrowUpward, "Lompat", 80.dp, Pbd.Gold, Pbd.Navy, "pad-jump") { input.jump = it; if (it) jumpTap[0] = true }
        }
    }
}

/** Tombol tahan untuk kontrol sentuh; tiap tombol membaca jarinya sendiri sehingga bisa ditekan bersamaan. */
@Composable
private fun HoldButton(icon: ImageVector, label: String, size: Dp, bg: Color, tint: Color, tag: String, onHold: (Boolean) -> Unit) {
    var down by remember { mutableStateOf(false) }
    Box(
        Modifier
            .size(size)
            .shadow(if (down) 2.dp else 6.dp, CircleShape)
            .clip(CircleShape)
            .background(if (down) Brush.verticalGradient(listOf(bg.copy(alpha = 0.8f), bg)) else Brush.verticalGradient(listOf(bg, bg)))
            .border(3.dp, if (bg == Color.White) Color(0xFFD5E3F5) else Pbd.OrangeDeep, CircleShape)
            .semantics { contentDescription = label }
            .testTag(tag)
            .pointerInput(Unit) {
                awaitEachGesture {
                    awaitFirstDown(requireUnconsumed = false)
                    down = true; onHold(true)
                    do { val ev = awaitPointerEvent() } while (ev.changes.any { it.pressed })
                    down = false; onHold(false)
                }
            },
        contentAlignment = Alignment.Center,
    ) { Icon(icon, null, tint = tint, modifier = Modifier.size(size * 0.45f)) }
}
