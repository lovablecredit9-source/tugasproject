package com.petualanganbangundatar.game.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Diamond
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PhoneAndroid
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.petualanganbangundatar.game.game.*
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone

private val txt = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = Pbd.Ink, lineHeight = 21.sp)
private val strong = txt.copy(fontWeight = FontWeight.Black, color = Pbd.Navy)

@Composable
private fun ExtraHeader(title: String, subtitle: String?, onBack: () -> Unit) {
    Box(Modifier.fillMaxWidth()) { BackButton("Kembali ke Beranda", onBack) }
    Text("PETUALANGAN BANGUN DATAR", Modifier.fillMaxWidth(), style = txt.copy(fontSize = 12.sp, fontWeight = FontWeight.Black, color = Pbd.Navy, letterSpacing = 1.sp), textAlign = TextAlign.Center)
    OutlinedTitle(title, Modifier.fillMaxWidth(), size = 28.sp)
    if (subtitle != null) Text(subtitle, Modifier.fillMaxWidth(), style = strong, textAlign = TextAlign.Center)
}

@Composable
fun PrestasiScreen(onBack: () -> Unit) {
    val p = LocalStore.current.progress
    ScreenColumn {
        ExtraHeader("PRESTASI PETUALANGAN", "Setiap langkah kecil adalah pencapaian besar!", onBack)
        GameCard(Modifier.fillMaxWidth()) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Filled.EmojiEvents, null, tint = Pbd.Gold, modifier = Modifier.size(56.dp))
                Spacer(Modifier.width(12.dp))
                Text("${p.stars}", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 38.sp, color = Pbd.Navy))
                Spacer(Modifier.width(10.dp))
                Text("Bintang · ${p.diamonds} diamond · ${p.completed.size}/$TOTAL_LEVELS level", style = txt)
            }
        }
        badges(p).forEach { b ->
            GameCard(Modifier.fillMaxWidth()) {
                Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Icon(if (b.got) Icons.Filled.Star else Icons.Filled.Lock, null, tint = Pbd.Gold, modifier = Modifier.size(44.dp))
                    Text(b.name, style = strong.copy(fontSize = 20.sp))
                    Text(b.text, style = txt, textAlign = TextAlign.Center)
                    Text(if (b.got) "Sudah diraih!" else b.show, style = txt.copy(fontSize = 13.sp, color = Pbd.Gray))
                }
            }
        }
    }
}

@Composable
fun MateriScreen(onBack: () -> Unit) {
    val notice = LocalNotice.current
    val colors = listOf(Pbd.Blue, Pbd.Green, Pbd.Gold, Pbd.Pink)
    ScreenColumn {
        ExtraHeader("YUK, KENALI BENTUK!", "Bentuk ada di mana-mana. Temukan di sekitarmu!", onBack)
        SHAPES.forEachIndexed { i, s ->
            GameCard(Modifier.fillMaxWidth().testTag("materi-${s.shape.id}")) {
                Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    ShapeIcon(s.shape, colors[i], 84.dp)
                    Text(s.name, style = strong.copy(fontSize = 22.sp))
                    Text(s.fact, style = txt, textAlign = TextAlign.Center)
                    Text("Sisi: ${s.sides} · Sudut: ${s.corners}", style = txt.copy(color = Pbd.Primary, fontWeight = FontWeight.Black))
                    Text("Contoh: ${s.example}", style = txt.copy(fontSize = 13.sp, color = Pbd.Gray))
                    SecondaryButton("Pelajari", icon = Icons.AutoMirrored.Outlined.MenuBook) {
                        notice(s.name, "${s.example} adalah contoh ${s.name.lowercase()}. ${s.fact} ${s.name} punya ${s.sides} sisi dan ${s.corners} sudut.")
                    }
                }
            }
        }
    }
}

@Composable
fun ProfilScreen(onBack: () -> Unit) {
    ScreenColumn {
        ExtraHeader("PROFIL PETUALANG", null, onBack)
        PlayerProfile()
        GroupIdentity()
        AppInfo()
    }
}

@Composable
private fun StatChip(icon: ImageVector, value: String, label: String, tint: Color, modifier: Modifier) {
    Row(modifier.clip(RoundedCornerShape(14.dp)).background(Pbd.CardBlue).padding(horizontal = 12.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, tint = tint, modifier = Modifier.size(20.dp))
        Spacer(Modifier.width(6.dp))
        Text("$value $label", style = strong)
    }
}

@Composable
private fun Block(title: String, icon: ImageVector? = null, content: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Pbd.CardBlue).padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (icon != null) { Icon(icon, null, tint = Pbd.Navy, modifier = Modifier.size(18.dp)); Spacer(Modifier.width(6.dp)) }
            Text(title, style = strong)
        }
        content()
    }
}

private fun shortDate(iso: String): String = try {
    val inF = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US).apply { timeZone = TimeZone.getTimeZone("UTC") }
    SimpleDateFormat("d MMM", Locale("id", "ID")).format(inF.parse(iso.take(19))!!)
} catch (_: Exception) { iso.take(10) }

@Composable
private fun PlayerProfile() {
    val store = LocalStore.current
    val p = store.progress
    var editing by remember { mutableStateOf(false) }
    var confirm by remember { mutableStateOf(false) }
    val name = p.name.ifEmpty { "Petualang Baru" }
    val got = badges(p).filter { it.got }
    GameCard(Modifier.fillMaxWidth()) {
        Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Image(painterResource(avatarOf(p.avatar).res), "Avatar $name", Modifier.size(96.dp).clip(CircleShape).background(Color.White).border(4.dp, Color.White, CircleShape), contentScale = ContentScale.Crop)
            Text(name, Modifier.testTag("profile-name"), style = strong.copy(fontSize = 24.sp))
            Text("Petualang · Level ${playerLevel(p)}", style = txt)
            StartButton("EDIT PROFIL", Modifier.fillMaxWidth(0.8f).testTag("edit-profile"), icon = Icons.Outlined.Edit) { editing = true }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StatChip(Icons.Filled.Bolt, "${p.xp}", "XP", Pbd.Primary, Modifier.weight(1f))
                StatChip(Icons.Filled.Star, "${p.stars}", "Bintang", Pbd.Gold, Modifier.weight(1f))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StatChip(Icons.Filled.Diamond, "${p.diamonds}", "Diamond", Color(0xFF1FB6D9), Modifier.weight(1f))
                StatChip(Icons.Filled.EmojiEvents, "${p.completed.size}/$TOTAL_LEVELS", "Level", Pbd.Gold, Modifier.weight(1f))
            }
            Block("Level selesai") {
                Text(if (p.completed.isEmpty()) "Belum ada level yang diselesaikan." else p.completed.joinToString(", ") { "Level $it" }, style = txt)
            }
            Block("Riwayat permainan", Icons.Filled.History) {
                val recent = p.history.reversed().take(5)
                if (recent.isEmpty()) Text("Belum ada permainan. Ayo mulai dari Level 1!", style = txt)
                recent.forEach { h -> Text("Level ${h.level} · ${h.correct}/${h.total} benar · ${h.stars} bintang · ${shortDate(h.date)}", style = txt) }
            }
            Block("Prestasi") {
                Text(if (got.isEmpty()) "Belum ada lencana. Selesaikan level untuk meraihnya." else got.joinToString(", ") { it.name }, style = txt)
            }
            Text("Progres tersimpan di perangkat ini.", style = txt.copy(fontSize = 13.sp, color = Pbd.Gray))
            SecondaryButton("Mulai ulang profil") { confirm = true }
        }
    }
    if (editing) EditProfile { editing = false }
    if (confirm) GameDialog({ confirm = false }) {
        DialogTitle("Mulai ulang profil?")
        DialogBody("Nama, avatar, bintang, diamond, XP, dan semua level akan dihapus dari perangkat ini.")
        StartButton("YA, MULAI ULANG", Modifier.fillMaxWidth()) { store.reset(); confirm = false }
        SecondaryButton("BATAL", Modifier.fillMaxWidth()) { confirm = false }
    }
}

@Composable
private fun EditProfile(onClose: () -> Unit) {
    val store = LocalStore.current
    var name by remember { mutableStateOf(store.progress.name) }
    var pick by remember { mutableStateOf(store.progress.avatar) }
    GameDialog(onClose) {
        DialogTitle("Edit Profil")
        DialogBody("Ganti nama petualang dan pilih avatarmu.")
        NameField(name, { name = it }, "Nama petualang", "edit-name")
        Text("Pilihan avatar", Modifier.fillMaxWidth(), style = strong)
        AvatarPicker(pick, { pick = it })
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            SecondaryButton("BATAL", Modifier.weight(1f).testTag("edit-cancel"), onClick = onClose)
            StartButton("SIMPAN", Modifier.weight(1f).testTag("edit-save"), enabled = name.isNotBlank()) { store.updateProfile(name, pick); onClose() }
        }
    }
}

@Composable
private fun GroupIdentity() {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(24.dp))
            .background(Brush.verticalGradient(listOf(Pbd.Navy, Color(0xFF1C4C9C))))
            .border(3.dp, Color(0xFF5FE0F5), RoundedCornerShape(24.dp))
            .padding(18.dp)
            .testTag("group-card"),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Filled.Groups, null, tint = Pbd.Gold, modifier = Modifier.size(28.dp))
            Spacer(Modifier.width(8.dp))
            Text("IDENTITAS KELOMPOK", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 20.sp, color = Pbd.Gold, letterSpacing = 1.sp))
        }
        Text("Nama Kelompok: ${Group.NAME}", style = txt.copy(color = Color.White, fontWeight = FontWeight.Black))
        Group.MEMBERS.forEachIndexed { i, m ->
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Color.White.copy(alpha = 0.12f)).padding(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(Modifier.size(30.dp).clip(CircleShape).background(Color(0xFF5FE0F5)), contentAlignment = Alignment.Center) {
                    Text("${i + 1}", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 15.sp, color = Pbd.Navy))
                }
                Spacer(Modifier.width(8.dp))
                Icon(Icons.Outlined.Person, null, tint = Color.White, modifier = Modifier.size(24.dp))
                Spacer(Modifier.width(8.dp))
                Column {
                    Text(m.name, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 17.sp, color = Color.White))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Badge, null, tint = Color(0xFF5FE0F5), modifier = Modifier.size(16.dp))
                        Text(" NIM: ${m.nim}", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color(0xFFD3F4FF)))
                    }
                }
            }
        }
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Color.White).padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.AutoMirrored.Outlined.MenuBook, null, tint = Pbd.Primary); Spacer(Modifier.width(6.dp))
                Text("Mata Kuliah: ${Group.COURSE}", style = strong)
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Filled.School, null, tint = Pbd.Primary); Spacer(Modifier.width(6.dp))
                Text("Dosen Pengampu: ${Group.LECTURER}", style = strong)
            }
        }
    }
}

@Composable
private fun AppInfo() {
    GameCard(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Filled.PhoneAndroid, null, tint = Pbd.Primary, modifier = Modifier.size(36.dp))
            Spacer(Modifier.width(10.dp))
            Column {
                Text("APLIKASI ANDROID", style = strong)
                Text("Versi native 2.0 — berjalan tanpa internet. Progres tersimpan di HP ini.", style = txt.copy(fontSize = 13.sp, color = Pbd.Gray))
            }
        }
    }
}
