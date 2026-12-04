package com.petualanganbangundatar.game.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.outlined.Assignment
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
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
import com.petualanganbangundatar.game.game.MISSION_TARGET
import com.petualanganbangundatar.game.game.missionToday
import com.petualanganbangundatar.game.game.nextPlayableLevel

private val HomeSky = Color(0xFF018EFD)
private val HomeGround = Color(0xFF3F6A2E)

@Composable
fun HomeScreen(onStart: (Int) -> Unit, onBoard: () -> Unit) {
    val p = LocalStore.current.progress
    BoxWithConstraints(Modifier.fillMaxSize().background(HomeSky)) {
        // Ilustrasi Beranda resmi pada rasio aslinya (1024×1536), menempel di bawah; langit menyambung ke atas.
        val imgW = maxWidth
        val imgH = maxWidth * 1.5f
        // Gambar berdiri tepat di atas navigasi bawah agar karakter tidak tertutup; tanah menyambung di bawahnya.
        val lift = (bottomInset() - 28.dp).coerceAtLeast(0.dp)
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(lift + 4.dp).background(HomeGround))
        Box(Modifier.align(Alignment.BottomCenter).padding(bottom = lift).width(imgW).height(imgH)) {
            Image(
                painterResource(R.drawable.bg_home),
                "Karakter segitiga kuning dan tiga teman bangun datar, papan Kenali Bangun Datar, kastil dan air terjun",
                Modifier.fillMaxSize(),
                contentScale = ContentScale.FillBounds,
            )
            Box(Modifier.fillMaxWidth().height(imgH * 0.12f).background(Brush.verticalGradient(listOf(HomeSky, Color.Transparent))))
            Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(imgH * 0.04f).background(Brush.verticalGradient(listOf(Color.Transparent, HomeGround))))
            // Papan "Kenali Bangun Datar" pada gambar menjadi area sentuh transparan menuju Materi.
            Box(
                Modifier
                    .offset(x = imgW * 0.01f, y = imgH * 0.61f)
                    .size(imgW * 0.26f, imgH * 0.17f)
                    .clip(RoundedCornerShape(14.dp))
                    .clickable(role = Role.Button) { onBoard() }
                    .semantics { contentDescription = "Kenali Bangun Datar: buka Materi" }
                    .testTag("board-hotspot"),
            )
        }
        Column(
            Modifier.fillMaxWidth().padding(top = topInset(), start = 12.dp, end = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            MissionCard()
            Spacer(Modifier.height(18.dp))
            Image(
                painterResource(R.drawable.title_logo),
                contentDescription = "PETUALANGAN BANGUN DATAR",
                modifier = Modifier.fillMaxWidth(0.92f).widthIn(max = 420.dp).aspectRatio(720f / 352f).testTag("title-logo"),
                contentScale = ContentScale.Fit,
            )
            Spacer(Modifier.height(10.dp))
            Pill("Jelajahi Dunia, Temukan Bentuknya!", size = 15.sp)
            Spacer(Modifier.height(18.dp))
            StartButton("MULAI PETUALANGAN", Modifier.fillMaxWidth(0.86f).testTag("start-adventure"), icon = Icons.Filled.PlayArrow, trailing = Icons.AutoMirrored.Filled.KeyboardArrowRight) {
                onStart(nextPlayableLevel(p))
            }
        }
    }
}

@Composable
fun MissionCard() {
    val p = LocalStore.current.progress
    val notice = LocalNotice.current
    val done = missionToday(p)
    Row(
        Modifier
            .fillMaxWidth()
            .shadow(5.dp, RoundedCornerShape(20.dp))
            .clip(RoundedCornerShape(20.dp))
            .background(Color.White.copy(alpha = 0.96f))
            .clickable(role = Role.Button) {
                notice("Misi Hari Ini", "Selesaikan $MISSION_TARGET level dengan nilai sempurna (3 bintang) hari ini. Kemajuanmu: $done dari $MISSION_TARGET level.")
            }
            .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(Icons.Outlined.Assignment, null, tint = Pbd.Primary, modifier = Modifier.size(30.dp))
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            Text("Misi Hari Ini", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 16.sp, color = Pbd.Navy))
            Text("Selesaikan 3 level dengan nilai sempurna.", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Pbd.Gray))
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 6.dp)) {
                GameProgressBar(done, MISSION_TARGET, Modifier.weight(1f))
                Text("$done/$MISSION_TARGET", Modifier.padding(start = 8.dp), style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 12.sp, color = Pbd.Navy))
            }
        }
        Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, tint = Pbd.Navy)
    }
}
