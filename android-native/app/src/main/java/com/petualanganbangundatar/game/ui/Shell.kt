package com.petualanganbangundatar.game.ui

import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.core.tween
import androidx.compose.animation.slideInHorizontally
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Diamond
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material.icons.outlined.EmojiEvents
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Map
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.petualanganbangundatar.game.game.*

val LocalStore = staticCompositionLocalOf<ProgressStore> { error("ProgressStore belum tersedia") }
val LocalNotice = staticCompositionLocalOf<(String, String) -> Unit> { { _, _ -> } }

val HEADER_H = 80.dp
val NAV_H = 96.dp

@Composable
fun topInset(): Dp = WindowInsets.statusBars.asPaddingValues().calculateTopPadding() + HEADER_H

@Composable
fun bottomInset(): Dp = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding() + NAV_H

private data class Menu(val route: String, val label: String, val icon: ImageVector)

private val MENUS = listOf(
    Menu("beranda", "Beranda", Icons.Outlined.Home),
    Menu("peta", "Peta", Icons.Outlined.Map),
    Menu("prestasi", "Prestasi", Icons.Outlined.EmojiEvents),
    Menu("materi", "Materi", Icons.AutoMirrored.Outlined.MenuBook),
    Menu("profil", "Profil", Icons.Outlined.Person),
)

/** Pindah menu utama tanpa menumpuk riwayat (Beranda selalu jadi dasar tombol kembali). */
fun NavHostController.goTab(route: String) = navigate(route) {
    popUpTo("beranda") { inclusive = route == "beranda" }
    launchSingleTop = true
}

@Composable
fun GameApp(store: ProgressStore) {
    val nav = rememberNavController()
    var notice by remember { mutableStateOf<Pair<String, String>?>(null) }
    var settings by remember { mutableStateOf(false) }
    val entry by nav.currentBackStackEntryAsState()
    val route = entry?.destination?.route ?: "beranda"
    CompositionLocalProvider(LocalStore provides store, LocalNotice provides { t, b -> notice = t to b }) {
        Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Pbd.Sky, Pbd.SkyLight)))) {
            NavHost(
                nav, "beranda",
                enterTransition = { fadeIn(tween(220)) + slideInHorizontally(tween(260)) { it / 14 } },
                exitTransition = { fadeOut(tween(140)) },
                popEnterTransition = { fadeIn(tween(200)) },
                popExitTransition = { fadeOut(tween(140)) },
            ) {
                composable("beranda") { HomeScreen(onStart = { nav.navigate("main/$it") }, onBoard = { nav.goTab("materi") }) }
                composable("peta") { MapScreen(onBack = { nav.goTab("beranda") }, onLevel = { nav.navigate("main/$it") }) }
                composable("prestasi") { PrestasiScreen(onBack = { nav.goTab("beranda") }) }
                composable("materi") { MateriScreen(onBack = { nav.goTab("beranda") }) }
                composable("profil") { ProfilScreen(onBack = { nav.goTab("beranda") }) }
                composable("main/{level}", arguments = listOf(navArgument("level") { type = NavType.IntType })) { e ->
                    val level = e.arguments?.getInt("level") ?: 1
                    key(level) {
                        PlayScreen(
                            level = level,
                            onMap = { nav.goTab("peta") },
                            onNext = { n -> nav.navigate("main/$n") { popUpTo("main/{level}") { inclusive = true } } },
                        )
                    }
                }
            }
            GameHeader(onProfile = { nav.goTab("profil") }, onSettings = { settings = true }, modifier = Modifier.align(Alignment.TopCenter))
            BottomNav(route, onSelect = { nav.goTab(it) }, modifier = Modifier.align(Alignment.BottomCenter))
            if (store.progress.name.isEmpty()) ProfileSetup()
            if (settings) SettingsDialog(onClose = { settings = false }, onProfile = { settings = false; nav.goTab("profil") })
            notice?.let { (t, b) -> NoticeDialog(t, b) { notice = null } }
        }
    }
}

@Composable
fun GameHeader(onProfile: () -> Unit, onSettings: () -> Unit, modifier: Modifier = Modifier) {
    val p = LocalStore.current.progress
    val notice = LocalNotice.current
    val name = p.name.ifEmpty { "Petualang Baru" }
    Row(
        modifier.fillMaxWidth().statusBarsPadding().padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(
            Modifier
                .weight(1f, fill = false)
                .widthIn(max = 190.dp)
                .shadow(4.dp, RoundedCornerShape(18.dp))
                .clip(RoundedCornerShape(18.dp))
                .background(Brush.verticalGradient(listOf(Pbd.Navy, Pbd.NavyDeep)))
                .clickable(role = Role.Button) { onProfile() }
                .semantics { contentDescription = "Profil $name" }
                .padding(horizontal = 8.dp, vertical = 7.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Image(painterResource(avatarOf(p.avatar).res), "Avatar $name", Modifier.size(44.dp).clip(CircleShape).background(Color.White).border(2.dp, Color.White, CircleShape), contentScale = ContentScale.Crop)
            Spacer(Modifier.width(8.dp))
            Column(Modifier.widthIn(min = 60.dp, max = 120.dp)) {
                Text("Petualang", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Bold, fontSize = 10.sp, color = Color.White.copy(alpha = 0.8f)))
                Text(name, maxLines = 1, overflow = TextOverflow.Ellipsis, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color.White))
                GameProgressBar(xpInLevel(p), XP_PER_PLAYER_LEVEL, Modifier.fillMaxWidth().padding(vertical = 3.dp), height = 6.dp, track = Color.White.copy(alpha = 0.25f))
                Text("Level ${playerLevel(p)}", style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Bold, fontSize = 10.sp, color = Color.White.copy(alpha = 0.85f)))
            }
        }
        Spacer(Modifier.weight(0.01f).widthIn(min = 6.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            Currency(Icons.Filled.Star, Pbd.Gold, p.stars, "Informasi bintang") {
                notice("Bintang Petualangan", "Dapatkan 1–3 bintang setiap menyelesaikan level di Peta. Bintang tidak bisa dibeli.")
            }
            Currency(Icons.Filled.Diamond, Color(0xFF35D4F5), p.diamonds, "Informasi diamond") {
                notice("Diamond", "Dapatkan 1 diamond saat pertama kali meraih 3 bintang di sebuah level. Diamond tidak bisa dibeli.")
            }
            RoundIconButton(Icons.Filled.Settings, "Pengaturan", size = 38.dp, bg = Pbd.Navy, tint = Color.White, onClick = onSettings)
        }
    }
}

@Composable
private fun Currency(icon: ImageVector, tint: Color, value: Int, label: String, onInfo: () -> Unit) {
    Row(
        Modifier.clip(RoundedCornerShape(50)).background(Pbd.Navy).padding(start = 7.dp, end = 3.dp, top = 3.dp, bottom = 3.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, null, tint = tint, modifier = Modifier.size(18.dp))
        Text("$value", Modifier.padding(horizontal = 4.dp), style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 14.sp, color = Color.White))
        Box(
            Modifier.size(22.dp).clip(CircleShape).background(Pbd.Green).clickable(role = Role.Button) { onInfo() }.semantics { contentDescription = label },
            contentAlignment = Alignment.Center,
        ) { Icon(Icons.Filled.Add, null, tint = Color.White, modifier = Modifier.size(16.dp)) }
    }
}

@Composable
fun BottomNav(route: String, onSelect: (String) -> Unit, modifier: Modifier = Modifier) {
    val activeRoute = if (route.startsWith("main/")) "peta" else route
    Row(
        modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(horizontal = 10.dp, vertical = 8.dp)
            .shadow(10.dp, RoundedCornerShape(26.dp))
            .clip(RoundedCornerShape(26.dp))
            .background(Color.White.copy(alpha = 0.97f))
            .padding(6.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        MENUS.forEach { m ->
            val active = m.route == activeRoute
            Column(
                Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(18.dp))
                    .background(if (active) Color(0xFFCDE9FF) else Color.Transparent)
                    .clickable(role = Role.Tab) { Sound.play(Sfx.BUTTON); onSelect(m.route) }
                    .testTag("nav-${m.route}")
                    .padding(vertical = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Icon(m.icon, null, tint = if (active) Pbd.Primary else Pbd.Navy, modifier = Modifier.size(26.dp))
                Text(m.label, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, color = if (active) Pbd.Primary else Pbd.Navy))
            }
        }
    }
}

/** Kotak dialog bergaya game. */
@Composable
fun GameDialog(onDismiss: () -> Unit, dismissible: Boolean = true, content: @Composable ColumnScope.() -> Unit) {
    Dialog(onDismissRequest = { if (dismissible) onDismiss() }, properties = DialogProperties(dismissOnBackPress = dismissible, dismissOnClickOutside = dismissible, usePlatformDefaultWidth = false)) {
        Column(
            Modifier
                .padding(18.dp)
                .widthIn(max = 460.dp)
                .fillMaxWidth()
                .shadow(16.dp, RoundedCornerShape(28.dp))
                .clip(RoundedCornerShape(28.dp))
                .background(Brush.verticalGradient(listOf(Color.White, Pbd.CardBlue)))
                .border(3.dp, Pbd.Gold, RoundedCornerShape(28.dp))
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp),
            content = content,
        )
    }
}

@Composable
fun DialogTitle(text: String) = Text(text, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 22.sp, color = Pbd.Navy), textAlign = TextAlign.Center)

@Composable
fun DialogBody(text: String) = Text(text, style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = Pbd.Gray, lineHeight = 21.sp), textAlign = TextAlign.Center)

@Composable
fun NoticeDialog(title: String, body: String, onClose: () -> Unit) = GameDialog(onClose) {
    DialogTitle(title)
    DialogBody(body)
    StartButton("MENGERTI", Modifier.fillMaxWidth(), onClick = onClose)
}

@Composable
fun NameField(value: String, onChange: (String) -> Unit, label: String, tag: String) {
    OutlinedTextField(
        value, { onChange(it.take(20)) },
        Modifier.fillMaxWidth().testTag(tag),
        label = { Text(label) },
        singleLine = true,
        placeholder = { Text("Contoh: nama panggilanmu") },
        textStyle = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = Pbd.Navy),
        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Words, imeAction = ImeAction.Done),
        shape = RoundedCornerShape(16.dp),
        colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Pbd.Primary, unfocusedBorderColor = Color(0xFFB9CDE8), focusedContainerColor = Color.White, unfocusedContainerColor = Color.White),
    )
}

@Composable
fun ProfileSetup() {
    val store = LocalStore.current
    var name by remember { mutableStateOf("") }
    var pick by remember { mutableStateOf("segitiga") }
    GameDialog(onDismiss = {}, dismissible = false) {
        Image(painterResource(avatarOf(pick).res), "Avatar terpilih: ${avatarOf(pick).label}", Modifier.size(84.dp).clip(CircleShape).background(Color.White).border(3.dp, Pbd.Gold, CircleShape), contentScale = ContentScale.Crop)
        DialogTitle("Halo, Petualang Baru!")
        DialogBody("Tulis nama panggilanmu untuk memulai petualangan.")
        NameField(name, { name = it }, "Nama panggilan", "setup-name")
        Text("Pilih avatar", Modifier.fillMaxWidth(), style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.Black, fontSize = 15.sp, color = Pbd.Navy))
        AvatarPicker(pick, { pick = it })
        StartButton("MULAI BERMAIN", Modifier.fillMaxWidth(), enabled = name.isNotBlank()) { store.createProfile(name, pick) }
    }
}

@Composable
private fun SettingRow(icon: ImageVector, label: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Color.White).padding(horizontal = 14.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, null, tint = Pbd.Primary)
        Spacer(Modifier.width(10.dp))
        Text(label, Modifier.weight(1f), style = TextStyle(fontFamily = Nunito, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = Pbd.Navy))
        Switch(checked, onChange, Modifier.semantics { contentDescription = label }, colors = SwitchDefaults.colors(checkedTrackColor = Pbd.Primary))
    }
}

@Composable
fun SettingsDialog(onClose: () -> Unit, onProfile: () -> Unit) {
    val store = LocalStore.current
    val p = store.progress
    GameDialog(onClose) {
        DialogTitle("Pengaturan")
        DialogBody("Petualanganmu, pilihanmu.")
        SettingRow(Icons.Filled.VolumeUp, "Suara permainan", !p.muted) { store.setMuted(!it) }
        SettingRow(Icons.Filled.AutoAwesome, "Animasi ringan", p.motion) { store.setMotion(it) }
        SecondaryButton("PROFIL & IDENTITAS KELOMPOK", Modifier.fillMaxWidth(), onClick = onProfile)
        StartButton("TUTUP", Modifier.fillMaxWidth(), onClick = onClose)
    }
}
