package com.petualanganbangundatar.game.game

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import org.json.JSONArray
import org.json.JSONObject

/** Satu-satunya tempat progres disimpan (SharedPreferences, satu kunci JSON) agar semua layar konsisten. */
object ProgressCodec {
    fun encode(p: Progress): String = JSONObject().apply {
        put("name", p.name); put("avatar", p.avatar); put("currentLevel", p.currentLevel)
        put("completed", JSONArray(p.completed)); put("explored", JSONArray(p.explored))
        put("bestStars", JSONObject(p.bestStars.mapKeys { it.key.toString() }))
        put("bestCorrect", JSONObject(p.bestCorrect.mapKeys { it.key.toString() }))
        put("muted", p.muted); put("motion", p.motion)
        put("stars", p.stars); put("diamonds", p.diamonds); put("xp", p.xp)
        put("history", JSONArray(p.history.map { h ->
            JSONObject().put("level", h.level).put("correct", h.correct).put("total", h.total).put("stars", h.stars).put("date", h.date)
        }))
    }.toString()

    fun decode(raw: String?): Progress {
        if (raw.isNullOrBlank()) return newProgress()
        return try {
            val o = JSONObject(raw)
            fun ints(k: String) = o.optJSONArray(k)?.let { a -> List(a.length()) { a.getInt(it) } }.orEmpty()
            fun map(k: String): Map<Int, Int> = o.optJSONObject(k)?.let { m -> m.keys().asSequence().associate { it.toInt() to m.getInt(it) } }.orEmpty()
            val hist = o.optJSONArray("history")?.let { a ->
                List(a.length()) { i -> a.getJSONObject(i).let { HistoryEntry(it.getInt("level"), it.getInt("correct"), it.getInt("total"), it.getInt("stars"), it.getString("date")) } }
            }.orEmpty()
            Progress(
                name = o.optString("name", ""), avatar = o.optString("avatar", "segitiga").let { if (it in AVATAR_IDS) it else "segitiga" },
                currentLevel = o.optInt("currentLevel", 1), completed = ints("completed").filter { it in 1..TOTAL_LEVELS }.distinct().sorted(),
                bestStars = map("bestStars"), bestCorrect = map("bestCorrect"), explored = ints("explored"),
                muted = o.optBoolean("muted", false), motion = o.optBoolean("motion", true),
                stars = maxOf(0, o.optInt("stars", 0)), diamonds = maxOf(0, o.optInt("diamonds", 0)), xp = maxOf(0, o.optInt("xp", 0)), history = hist,
            )
        } catch (_: Exception) {
            newProgress()
        }
    }
}

class ProgressStore(context: Context) {
    private val prefs = context.getSharedPreferences("pbd-progress", Context.MODE_PRIVATE)
    var progress by mutableStateOf(ProgressCodec.decode(prefs.getString(KEY, null)))
        private set

    private fun commit(p: Progress) {
        progress = p
        Sound.muted = p.muted
        prefs.edit().putString(KEY, ProgressCodec.encode(p)).apply()
    }

    init { Sound.muted = progress.muted }

    fun createProfile(name: String, avatar: String) = commit(withProfile(progress, name, avatar, AVATAR_IDS))
    fun updateProfile(name: String, avatar: String) = commit(withProfile(progress, name, avatar, AVATAR_IDS))
    fun finishLevel(level: Int, correct: Int, total: Int): LevelReward = applyResult(progress, level, correct, total).also { commit(it.progress) }
    fun markExplored(level: Int) = commit(markExplored(progress, level))
    fun setMuted(m: Boolean) = commit(progress.copy(muted = m))
    fun setMotion(on: Boolean) = commit(progress.copy(motion = on))
    fun reset() = commit(newProgress().copy(muted = progress.muted, motion = progress.motion))

    companion object { const val KEY = "pbd-progress-v1" }
}
