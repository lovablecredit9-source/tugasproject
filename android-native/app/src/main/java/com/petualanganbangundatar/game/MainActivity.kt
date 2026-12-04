package com.petualanganbangundatar.game

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.petualanganbangundatar.game.game.ProgressStore
import com.petualanganbangundatar.game.ui.GameApp
import com.petualanganbangundatar.game.ui.PbdTheme

/** Aplikasi Android native: seluruh tampilan dibuat dengan Jetpack Compose (tanpa WebView). */
class MainActivity : ComponentActivity() {
    lateinit var store: ProgressStore
        private set

    override fun onCreate(savedInstanceState: Bundle?) {
        setTheme(android.R.style.Theme_Material_Light_NoActionBar)
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        store = ProgressStore(applicationContext)
        setContent { PbdTheme { GameApp(store) } }
    }
}
