package com.petualanganbangundatar.game.game

import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

/** Mesin platformer: gravitasi, tabrakan AABB, platform bergerak, nyawa, koleksi, bendera (port platformer.ts). */
object Phys {
    const val GRAVITY = 1800.0
    const val JUMP = 720.0
    const val SPEED = 235.0
    const val COYOTE = 0.1
    const val BUFFER = 0.14
    const val MAX_FALL = 900.0
}
const val PLAYER_W = 34.0
const val PLAYER_H = 42.0
const val START_LIVES = 3

class Input(var left: Boolean = false, var right: Boolean = false, var jump: Boolean = false)

enum class GameEvent { JUMP, LAND, COLLECT, DECOY, HURT, CHECKPOINT, NEED, WIN, GAMEOVER }
enum class Status { PLAY, WON, OVER }

data class Player(
    var x: Double, var y: Double, var vx: Double = 0.0, var vy: Double = 0.0, var onGround: Boolean = true,
    var facing: Int = 1, var coyote: Double = 0.0, var buffer: Double = 0.0, var inv: Double = 0.0,
    var jumpHeld: Boolean = false, var ride: Int = -1,
)

class World(
    val map: LevelMap,
    var t: Double = 0.0,
    var player: Player = spawnPlayer(map.spawn),
    var lives: Int = START_LIVES,
    var collected: Int = 0,
    val taken: MutableSet<Int> = mutableSetOf(),
    val warned: MutableSet<Int> = mutableSetOf(),
    val sorted: MutableMap<Shape, Int> = mutableMapOf(),
    var checkpoint: Pt = map.spawn,
    var status: Status = Status.PLAY,
    var needCooldown: Double = 0.0,
) {
    fun copy() = World(map, t, player.copy(), lives, collected, taken.toMutableSet(), warned.toMutableSet(), sorted.toMutableMap(), checkpoint, status, needCooldown)
}

fun createWorld(map: LevelMap) = World(map)
private fun spawnPlayer(at: Pt) = Player(at.x, at.y - PLAYER_H)

fun moverAt(x: Double, y: Double, m: Mover?, t: Double): Pt {
    if (m == null) return Pt(x, y)
    val o = sin(t * m.speed + m.phase) * m.range
    return if (m.axis == Axis.X) Pt(x + o, y) else Pt(x, y + o)
}
fun platformAt(p: Platform, t: Double) = moverAt(p.x, p.y, p.move, t)
fun hazardAt(h: Hazard, t: Double) = moverAt(h.x, h.y, h.move, t)

private fun solid(p: Platform) = p.kind == PlatformKind.GROUND || p.kind == PlatformKind.ROCK
private fun overlap(ax: Double, ay: Double, aw: Double, ah: Double, bx: Double, by: Double, bw: Double, bh: Double) =
    ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by

private fun hurt(w: World, events: MutableList<GameEvent>) {
    w.lives -= 1
    events += GameEvent.HURT
    if (w.lives <= 0) {
        w.status = Status.OVER
        events += GameEvent.GAMEOVER
        return
    }
    w.player = spawnPlayer(w.checkpoint).also { it.inv = 1.5 }
}

fun stepWorld(w: World, input: Input, rawDt: Double): List<GameEvent> {
    val events = mutableListOf<GameEvent>()
    if (w.status != Status.PLAY) return events
    val dt = min(rawDt, 1.0 / 30)
    val pl = w.player
    val t0 = w.t
    w.t += dt
    pl.inv = max(0.0, pl.inv - dt)
    w.needCooldown = max(0.0, w.needCooldown - dt)

    val ridden = if (pl.ride >= 0) w.map.platforms.getOrNull(pl.ride) else null
    if (ridden?.move != null) {
        val a = platformAt(ridden, t0)
        val b = platformAt(ridden, w.t)
        pl.x += b.x - a.x
        pl.y += b.y - a.y
    }

    val dir = (if (input.right) 1 else 0) - (if (input.left) 1 else 0)
    if (dir != 0) pl.facing = if (dir > 0) 1 else -1
    pl.vx += (dir * Phys.SPEED - pl.vx) * min(1.0, dt * 14)

    val pressed = input.jump && !pl.jumpHeld
    pl.jumpHeld = input.jump
    pl.buffer = if (pressed) Phys.BUFFER else max(0.0, pl.buffer - dt)
    pl.coyote = if (pl.onGround) Phys.COYOTE else max(0.0, pl.coyote - dt)
    if (pl.buffer > 0 && pl.coyote > 0) {
        pl.vy = -Phys.JUMP
        pl.buffer = 0.0
        pl.coyote = 0.0
        pl.onGround = false
        events += GameEvent.JUMP
    }
    if (!input.jump && pl.vy < -320) pl.vy = -320.0
    pl.vy = min(Phys.MAX_FALL, pl.vy + Phys.GRAVITY * dt)

    pl.x += pl.vx * dt
    for (p in w.map.platforms) {
        if (!solid(p) || !overlap(pl.x, pl.y, PLAYER_W, PLAYER_H, p.x, p.y, p.w, p.h)) continue
        if (pl.vx > 0 || pl.x + PLAYER_W / 2 < p.x + p.w / 2) pl.x = p.x - PLAYER_W else pl.x = p.x + p.w
        pl.vx = 0.0
    }
    pl.x = max(0.0, min(w.map.length - PLAYER_W, pl.x))

    val prevBottom = pl.y + PLAYER_H
    val prevTop = pl.y
    pl.y += pl.vy * dt
    val wasGround = pl.onGround
    pl.onGround = false
    pl.ride = -1
    w.map.platforms.forEachIndexed { i, p ->
        val at = platformAt(p, w.t)
        if (pl.x + PLAYER_W <= at.x + 2 || pl.x >= at.x + p.w - 2) return@forEachIndexed
        val tol = if (p.move?.axis == Axis.Y) 10 else 2
        if (pl.vy >= 0 && prevBottom <= at.y + tol && pl.y + PLAYER_H >= at.y) {
            pl.y = at.y - PLAYER_H
            pl.vy = 0.0
            pl.onGround = true
            if (p.move != null) pl.ride = i
        } else if (solid(p) && pl.vy < 0 && prevTop >= at.y + p.h && pl.y < at.y + p.h) {
            pl.y = at.y + p.h
            pl.vy = 0.0
        }
    }
    if (pl.onGround && !wasGround) events += GameEvent.LAND

    if (pl.y > WORLD_H + 60) {
        hurt(w, events)
        return events
    }
    if (pl.inv <= 0) {
        for (h in w.map.hazards) {
            val at = hazardAt(h, w.t)
            if (overlap(pl.x + 5, pl.y + 6, PLAYER_W - 10, PLAYER_H - 8, at.x + 3, at.y + 3, h.w - 6, h.h - 3)) {
                hurt(w, events)
                return events
            }
        }
    }
    for (it in w.map.items) {
        if (it.id in w.taken || !overlap(pl.x, pl.y, PLAYER_W, PLAYER_H, it.x - 20, it.y - 20, 40.0, 40.0)) continue
        if (it.good) {
            w.taken += it.id
            w.collected += 1
            w.sorted[it.shape] = (w.sorted[it.shape] ?: 0) + 1
            events += GameEvent.COLLECT
        } else if (it.id !in w.warned) {
            w.warned += it.id
            events += GameEvent.DECOY
        }
    }
    for (c in w.map.checkpoints) {
        if (pl.x > c.x && w.checkpoint.x < c.x) {
            w.checkpoint = c
            events += GameEvent.CHECKPOINT
        }
    }
    val f = w.map.flag
    if (overlap(pl.x, pl.y, PLAYER_W, PLAYER_H, f.x - 10, f.y - 110, 30.0, 110.0)) {
        if (w.collected >= w.map.target) {
            w.status = Status.WON
            events += GameEvent.WIN
        } else if (w.needCooldown <= 0) {
            w.needCooldown = 2.0
            events += GameEvent.NEED
        }
    }
    return events
}
