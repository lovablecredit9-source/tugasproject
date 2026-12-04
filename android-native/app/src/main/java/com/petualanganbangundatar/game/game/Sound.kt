package com.petualanganbangundatar.game.game

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import java.util.concurrent.Executors
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.pow
import kotlin.math.sin

/** Efek suara disintesis langsung (tanpa file audio), sama dengan nada WebAudio di website. */
enum class Sfx { BUTTON, JUMP, COLLECT, RIGHT, WRONG, WIN, HURT, DECOY }

object Sound {
    @Volatile var muted = false
    private const val RATE = 22050
    private val pool = Executors.newSingleThreadExecutor()
    private val cache = HashMap<Sfx, AudioTrack>()

    private enum class Wave { TRI, SQUARE, SAW, SINE }
    private val notes = mapOf(
        Sfx.BUTTON to listOf(Triple(660.0, 0.06, Wave.TRI)),
        Sfx.JUMP to listOf(Triple(420.0, 0.05, Wave.SQUARE), Triple(640.0, 0.07, Wave.SQUARE)),
        Sfx.COLLECT to listOf(Triple(880.0, 0.06, Wave.TRI), Triple(1320.0, 0.09, Wave.TRI)),
        Sfx.RIGHT to listOf(Triple(660.0, 0.08, Wave.TRI), Triple(880.0, 0.08, Wave.TRI), Triple(1100.0, 0.12, Wave.TRI)),
        Sfx.WRONG to listOf(Triple(260.0, 0.12, Wave.SAW), Triple(200.0, 0.16, Wave.SAW)),
        Sfx.WIN to listOf(Triple(523.0, 0.1, Wave.TRI), Triple(659.0, 0.1, Wave.TRI), Triple(784.0, 0.1, Wave.TRI), Triple(1046.0, 0.22, Wave.TRI)),
        Sfx.HURT to listOf(Triple(300.0, 0.08, Wave.SQUARE), Triple(180.0, 0.14, Wave.SQUARE)),
        Sfx.DECOY to listOf(Triple(330.0, 0.08, Wave.SINE)),
    )

    private fun synth(sfx: Sfx): ShortArray {
        val list = notes.getValue(sfx)
        val total = list.sumOf { (it.second * 0.9 * RATE).toInt() } + (list.last().second * 0.1 * RATE).toInt() + RATE / 50
        val out = FloatArray(total)
        var start = 0
        for ((f, d, w) in list) {
            val n = ((d + 0.02) * RATE).toInt()
            for (i in 0 until n) {
                val tt = i.toDouble() / RATE
                val ph = (tt * f) % 1.0
                val v = when (w) {
                    Wave.TRI -> 4 * abs(ph - 0.5) - 1
                    Wave.SQUARE -> if (ph < 0.5) 1.0 else -1.0
                    Wave.SAW -> 2 * ph - 1
                    Wave.SINE -> sin(2 * PI * ph)
                }
                val env = 0.25 * (0.001 / 0.25).pow(minOf(1.0, tt / d))
                if (start + i < total) out[start + i] += (v * env).toFloat()
            }
            start += (d * 0.9 * RATE).toInt()
        }
        return ShortArray(total) { (out[it].coerceIn(-1f, 1f) * Short.MAX_VALUE).toInt().toShort() }
    }

    private fun track(sfx: Sfx): AudioTrack = cache.getOrPut(sfx) {
        val pcm = synth(sfx)
        AudioTrack.Builder()
            .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
            .setAudioFormat(AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(RATE).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
            .setBufferSizeInBytes(pcm.size * 2)
            .setTransferMode(AudioTrack.MODE_STATIC)
            .build().also { it.write(pcm, 0, pcm.size) }
    }

    fun play(sfx: Sfx) {
        if (muted) return
        pool.execute {
            try {
                val t = track(sfx)
                if (t.playState == AudioTrack.PLAYSTATE_PLAYING) t.stop()
                t.reloadStaticData()
                t.play()
            } catch (_: Throwable) {
                // Audio tidak tersedia di perangkat ini; permainan tetap berjalan.
            }
        }
    }
}
