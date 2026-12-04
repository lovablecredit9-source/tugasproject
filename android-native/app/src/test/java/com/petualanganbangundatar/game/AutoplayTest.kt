package com.petualanganbangundatar.game

import com.petualanganbangundatar.game.game.*
import org.junit.Assert.assertEquals
import org.junit.Test
import kotlin.math.hypot

/** Bot sederhana membuktikan ke-30 level bisa diselesaikan dengan fisika native yang sama dengan pemain. */
class AutoplayTest {
    private val actions = listOf(
        Input(right = true), Input(right = true, jump = true), Input(), Input(jump = true), Input(left = true), Input(left = true, jump = true),
    )
    private val dt = 1.0 / 60
    private val idle = Input()

    private fun goal(w: World): Pt {
        val next = w.map.items.filter { it.good && it.id !in w.taken }.minByOrNull { kotlin.math.abs(it.x - w.player.x) }
        return if (next != null) Pt(next.x, next.y) else Pt(w.map.flag.x, w.map.flag.y - 40)
    }

    private fun evaluate(w: World, a: Input, hold: Int): Double {
        val sim = w.copy()
        val g = goal(sim)
        val before = sim.collected
        var best = Double.MAX_VALUE
        for (i in 0 until 80) {
            val ev = stepWorld(sim, if (i < hold) a else idle, dt)
            if (GameEvent.HURT in ev) return -1e9
            if (sim.status == Status.WON) return 1e9
            if (sim.collected > before) return 1e6 - i
            best = minOf(best, hypot(sim.player.x + PLAYER_W / 2 - g.x, sim.player.y + PLAYER_H / 2 - g.y))
        }
        return if (sim.player.onGround) -best else -best - 400
    }

    private fun autoplay(level: Int): World {
        val w = createWorld(buildMap(level))
        var tick = 0
        while (tick < 60 * 240 && w.status == Status.PLAY) {
            var bestA = actions[0]; var bestHold = 20; var bestScore = Double.NEGATIVE_INFINITY
            for (a in actions) for (hold in listOf(8, 20, 40)) {
                val s = evaluate(w, a, hold)
                if (s > bestScore) { bestScore = s; bestA = a; bestHold = hold }
            }
            for (i in 0 until 6) { stepWorld(w, if (i < bestHold) bestA else idle, dt); tick++ }
        }
        return w
    }

    @Test fun allThirtyLevelsAreSolvable() {
        for (n in 1..TOTAL_LEVELS) {
            val w = autoplay(n)
            assertEquals("Level $n", Status.WON, w.status)
            assertEquals("Level $n", w.map.target, w.collected)
        }
    }
}
