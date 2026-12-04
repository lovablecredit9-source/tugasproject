package com.petualanganbangundatar.game.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.petualanganbangundatar.game.game.AVATARS
import com.petualanganbangundatar.game.game.Shape
import com.petualanganbangundatar.game.game.Sfx
import com.petualanganbangundatar.game.game.Sound

/** Tombol utama kuning-oranye bergaya 3D seperti .start-button di website. */
@Composable
fun StartButton(text: String, modifier: Modifier = Modifier, icon: ImageVector? = null, trailing: ImageVector? = null, enabled: Boolean = true, onClick: () -> Unit) {
    val src = remember { MutableInteractionSource() }
    val pressed by src.collectIsPressedAsState()
    Box(
        modifier
            .heightIn(min = 54.dp)
            .scale(if (pressed) 0.97f else 1f)
            .shadow(6.dp, RoundedCornerShape(28.dp))
            .clip(RoundedCornerShape(28.dp))
            .background(if (enabled) Pbd.OrangeDeep else Color(0xFFB8BFCC))
            .padding(bottom = 5.dp)
            .clip(RoundedCornerShape(28.dp))
            .background(if (enabled) Brush.verticalGradient(listOf(Color(0xFFFFDB4D), Pbd.Gold, Pbd.GoldDeep)) else Brush.verticalGradient(listOf(Color(0xFFE2E6EE), Color(0xFFCDD3DE))))
            .border(2.dp, Color.White.copy(alpha = 0.6f), RoundedCornerShape(28.dp))
            .clickable(src, null, enabled = enabled, role = Role.Button) { Sound.play(Sfx.BUTTON); onClick() }
            .padding(horizontal = 22.dp, vertical = 12.dp),
        contentAlignment = Alignment.Center,
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (icon != null) Icon(icon, null, tint = Pbd.Navy, modifier = Modifier.size(22.dp))
            Text(text, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 17.sp, color = Pbd.Navy, letterSpacing = 0.5.sp), textAlign = TextAlign.Center)
            if (trailing != null) Icon(trailing, null, tint = Pbd.Navy, modifier = Modifier.size(22.dp))
        }
    }
}

/** Tombol sekunder putih kebiruan. */
@Composable
fun SecondaryButton(text: String, modifier: Modifier = Modifier, icon: ImageVector? = null, enabled: Boolean = true, onClick: () -> Unit) {
    Row(
        modifier
            .heightIn(min = 48.dp)
            .shadow(3.dp, RoundedCornerShape(16.dp))
            .clip(RoundedCornerShape(16.dp))
            .background(if (enabled) Pbd.Card else Color(0xFFE3E7EE))
            .clickable(enabled = enabled, role = Role.Button) { Sound.play(Sfx.BUTTON); onClick() }
            .padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
    ) {
        if (icon != null) Icon(icon, null, tint = Pbd.Navy, modifier = Modifier.size(20.dp))
        Text(text, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, color = Pbd.Navy), textAlign = TextAlign.Center)
    }
}

/** Tombol ikon bundar (kembali, jeda, suara). */
@Composable
fun RoundIconButton(icon: ImageVector, label: String, modifier: Modifier = Modifier, size: Dp = 44.dp, bg: Color = Color.White, tint: Color = Pbd.Navy, enabled: Boolean = true, onClick: () -> Unit) {
    Box(
        modifier
            .size(size)
            .shadow(3.dp, CircleShape)
            .clip(CircleShape)
            .background(bg)
            .clickable(enabled = enabled, role = Role.Button) { Sound.play(Sfx.BUTTON); onClick() }
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) { Icon(icon, null, tint = tint, modifier = Modifier.size(size * 0.5f)) }
}

@Composable
fun BackButton(label: String = "Kembali", onClick: () -> Unit) = RoundIconButton(Icons.AutoMirrored.Filled.ArrowBack, label, onClick = onClick)

@Composable
fun GameProgressBar(value: Int, total: Int, modifier: Modifier = Modifier, height: Dp = 8.dp, track: Color = Color(0xFFD9E3F2), fill: Color = Pbd.Green) {
    val frac = if (total > 0) (value.toFloat() / total).coerceIn(0f, 1f) else 0f
    Box(modifier.height(height).clip(RoundedCornerShape(50)).background(track)) {
        Box(Modifier.fillMaxHeight().fillMaxWidth(frac).clip(RoundedCornerShape(50)).background(Brush.horizontalGradient(listOf(fill, fill.copy(alpha = 0.85f)))))
    }
}

/** Judul kartun tebal kuning dengan garis navy (seperti judul website). */
@Composable
fun OutlinedTitle(text: String, modifier: Modifier = Modifier, size: TextUnit = 34.sp, fill: Color = Pbd.Gold, stroke: Color = Pbd.Navy, align: TextAlign = TextAlign.Center) {
    val style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = size, lineHeight = size * 1.05f, textAlign = align, letterSpacing = 0.5.sp)
    Box(modifier) {
        Text(text, Modifier.clearAndSetSemantics {}, style = style.copy(color = stroke, drawStyle = Stroke(width = 14f, join = androidx.compose.ui.graphics.StrokeJoin.Round)))
        Text(text, style = style.copy(color = fill))
    }
}

/** Ikon bangun datar (persegi, persegi panjang, segitiga, lingkaran). */
@Composable
fun ShapeIcon(shape: Shape, color: Color, size: Dp, modifier: Modifier = Modifier, rotate: Float = 0f) {
    Canvas(modifier.size(size).rotate(rotate)) {
        val w = this.size.width
        val st = Stroke(width = w * 0.04f)
        when (shape) {
            Shape.PERSEGI -> {
                drawRoundRect(color, Offset(w * 0.14f, w * 0.14f), Size(w * 0.72f, w * 0.72f), CornerRadius(w * 0.05f))
                drawRoundRect(Color.White, Offset(w * 0.14f, w * 0.14f), Size(w * 0.72f, w * 0.72f), CornerRadius(w * 0.05f), style = st)
            }
            Shape.PERSEGI_PANJANG -> {
                drawRoundRect(color, Offset(w * 0.04f, w * 0.27f), Size(w * 0.92f, w * 0.46f), CornerRadius(w * 0.05f))
                drawRoundRect(Color.White, Offset(w * 0.04f, w * 0.27f), Size(w * 0.92f, w * 0.46f), CornerRadius(w * 0.05f), style = st)
            }
            Shape.SEGITIGA -> {
                val p = Path().apply { moveTo(w / 2, w * 0.1f); lineTo(w * 0.92f, w * 0.86f); lineTo(w * 0.08f, w * 0.86f); close() }
                drawPath(p, color)
                drawPath(p, Color.White, style = st)
            }
            Shape.LINGKARAN -> {
                drawCircle(color, w * 0.4f)
                drawCircle(Color.White, w * 0.4f, style = st)
            }
        }
    }
}

/** Kartu putih membulat. */
@Composable
fun GameCard(modifier: Modifier = Modifier, color: Color = Pbd.Card, padding: Dp = 16.dp, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier.shadow(4.dp, RoundedCornerShape(22.dp)).clip(RoundedCornerShape(22.dp)).background(color).padding(padding),
        content = content,
    )
}

/** Pilihan avatar dengan indikator terpilih (grid 3 kolom, tanpa daftar bergulir bersarang). */
@Composable
fun AvatarPicker(value: String, onChange: (String) -> Unit, modifier: Modifier = Modifier) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        AVATARS.chunked(3).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { a ->
                    val sel = a.id == value
                    Box(Modifier.weight(1f).aspectRatio(1f), contentAlignment = Alignment.Center) {
                        Image(
                            painterResource(a.res), a.label,
                            Modifier
                                .fillMaxSize(0.92f)
                                .clip(CircleShape)
                                .background(Color.White)
                                .border(if (sel) 4.dp else 2.dp, if (sel) Pbd.Primary else Color(0xFFCFE0F5), CircleShape)
                                .clickable(role = Role.RadioButton) { Sound.play(Sfx.BUTTON); onChange(a.id) }
                                .semantics { selected = sel },
                            contentScale = ContentScale.Crop,
                        )
                        if (sel) Box(Modifier.align(Alignment.TopEnd).size(24.dp).clip(CircleShape).background(Pbd.Primary), contentAlignment = Alignment.Center) {
                            Icon(Icons.Filled.Check, null, tint = Color.White, modifier = Modifier.size(16.dp))
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun Pill(text: String, modifier: Modifier = Modifier, bg: Color = Color.White, color: Color = Pbd.Navy, size: TextUnit = 14.sp) {
    Text(
        text,
        modifier.clip(RoundedCornerShape(50)).background(bg).padding(horizontal = 14.dp, vertical = 6.dp),
        style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = size, color = color),
        textAlign = TextAlign.Center,
    )
}
