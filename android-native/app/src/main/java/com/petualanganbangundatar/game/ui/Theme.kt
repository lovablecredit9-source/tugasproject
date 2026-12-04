package com.petualanganbangundatar.game.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.petualanganbangundatar.game.R

/** Palet dan huruf yang sama dengan website (styles.css). */
object Pbd {
    val Navy = Color(0xFF13306B)
    val NavyDeep = Color(0xFF0B1F4D)
    val Gold = Color(0xFFFFC928)
    val GoldDeep = Color(0xFFFFB300)
    val Orange = Color(0xFFFF8A1F)
    val OrangeDeep = Color(0xFFE5670A)
    val Primary = Color(0xFF1F6FE8)
    val Blue = Color(0xFF2F80FF)
    val Sky = Color(0xFF6CC4F5)
    val SkyLight = Color(0xFFD3F0FF)
    val SkyTop = Color(0xFF018EFD)
    val Card = Color(0xFFF4FAFF)
    val CardBlue = Color(0xFFDDF1FF)
    val Green = Color(0xFF35C26B)
    val Red = Color(0xFFE5484D)
    val Pink = Color(0xFFFF5D73)
    val Purple = Color(0xFF9B5CFF)
    val Gray = Color(0xFF5B6478)
    val Ink = Color(0xFF0E1A3A)
}

val Nunito = FontFamily(
    Font(R.font.nunito_bold, FontWeight.Bold),
    Font(R.font.nunito_extrabold, FontWeight.ExtraBold),
    Font(R.font.nunito_black, FontWeight.Black),
)

private val base = TextStyle(fontFamily = Nunito, color = Pbd.Ink)

@Composable
fun PbdTheme(content: @Composable () -> Unit) {
    val t = MaterialTheme.typography
    MaterialTheme(
        colorScheme = lightColorScheme(primary = Pbd.Primary, secondary = Pbd.Gold, background = Pbd.Sky, surface = Pbd.Card, onSurface = Pbd.Ink),
        typography = t.copy(
            bodyLarge = base.copy(fontWeight = FontWeight.Bold, fontSize = 16.sp),
            bodyMedium = base.copy(fontWeight = FontWeight.Bold, fontSize = 14.sp),
            bodySmall = base.copy(fontWeight = FontWeight.Bold, fontSize = 12.sp),
            titleLarge = base.copy(fontWeight = FontWeight.Black, fontSize = 22.sp),
            titleMedium = base.copy(fontWeight = FontWeight.Black, fontSize = 18.sp),
            labelLarge = base.copy(fontWeight = FontWeight.Black, fontSize = 15.sp),
            headlineMedium = base.copy(fontWeight = FontWeight.Black, fontSize = 26.sp),
        ),
        content = content,
    )
}
