// ===== REWIND RUNNER — Collision System (Enhanced) =====
const Collision = {
    aabb(a, b) {
        return a.x < b.x + b.w && a.x + a.w > b.x &&
            a.y < b.y + b.h && a.y + a.h > b.y;
    },

    toRect(arr) {
        return { x: arr[0], y: arr[1], w: arr[2], h: arr[3] };
    },

    shrink(rect, margin) {
        return {
            x: rect.x + margin, y: rect.y + margin,
            w: rect.w - margin * 2, h: rect.h - margin * 2
        };
    },

    // Resolve player against static + crumbling platforms
    resolveStatic(player, platforms, dt, callbacks, crumbles) {
        const pw = player.w, ph = player.h;

        // Build active platform list (static + non-collapsed crumbles)
        const activePlats = platforms.slice();
        if (crumbles) {
            for (const c of crumbles) {
                if (!c.collapsed) activePlats.push([c.x, c.y, c.w, c.h]);
            }
        }

        // === Horizontal pass ===
        player.x += player.vx * dt;
        player.wallL = false;
        player.wallR = false;

        for (const p of activePlats) {
            const r = this.toRect(p);
            if (this.aabb({ x: player.x, y: player.y, w: pw, h: ph }, r)) {
                if (player.vx > 0) { player.x = r.x - pw; player.wallR = true; }
                else if (player.vx < 0) { player.x = r.x + r.w; player.wallL = true; }
                player.vx = 0;
            }
        }

        // === Vertical pass ===
        player.y += player.vy * dt;
        player.grounded = false;
        player.onMover = null;

        for (const p of activePlats) {
            const r = this.toRect(p);
            if (this.aabb({ x: player.x, y: player.y, w: pw, h: ph }, r)) {
                if (player.vy > 0) {
                    player.y = r.y - ph;
                    player.grounded = true;
                    if (!player.wasG && callbacks.onLand) callbacks.onLand();
                    if (player.pounding && callbacks.onPoundLand) callbacks.onPoundLand();
                } else if (player.vy < 0) {
                    player.y = r.y + r.h;
                }
                player.vy = 0;
            }
        }

        // Check crumbling platforms — start timer when landed on
        if (crumbles && player.grounded) {
            for (const c of crumbles) {
                if (c.collapsed) continue;
                const footBox = {
                    x: player.x + 2, y: player.y + ph - 4,
                    w: pw - 4, h: 8
                };
                const cRect = { x: c.x, y: c.y, w: c.w, h: c.h };
                if (this.aabb(footBox, cRect)) {
                    c.touchT += dt;
                    c.shaking = true;
                    if (c.touchT >= CONFIG.CRUMBLE_DELAY) {
                        c.collapsed = true;
                        c.respawnT = CONFIG.CRUMBLE_RESPAWN;
                        if (callbacks.onCrumble) callbacks.onCrumble(c);
                    }
                }
            }
        }
    },

    resolveMovers(player, movers, callbacks) {
        if (!movers.length) return;
        for (const m of movers) {
            const footBox = {
                x: player.x + 2, y: player.y + player.h - 4,
                w: player.w - 4, h: 8
            };
            const moverBox = { x: m.x, y: m.y, w: m.w, h: m.h };

            if (this.aabb(footBox, moverBox) && player.vy >= 0) {
                player.y = m.y - player.h;
                player.grounded = true;
                player.vy = 0;
                player.onMover = m;
                if (!player.wasG && callbacks.onLand) callbacks.onLand();
                if (player.pounding && callbacks.onPoundLand) callbacks.onPoundLand();
            }

            const bodyBox = { x: player.x, y: player.y, w: player.w, h: player.h };
            if (player.onMover !== m && this.aabb(bodyBox, moverBox)) {
                const pcx = player.x + player.w / 2;
                const mcx = m.x + m.w / 2;
                if (pcx < mcx) { player.x = m.x - player.w; player.wallR = true; }
                else { player.x = m.x + m.w; player.wallL = true; }
            }
        }
    },

    applyMoverDelta(player) {
        if (player.onMover) {
            const m = player.onMover;
            player.x += m.x - m.px;
            player.y += m.y - m.py;
        }
    },

    // New: Trap Resolution (Instant Kill)
    resolveTraps(player, traps, callbacks) {
        if (!traps) return;
        const pBox = { x: player.x, y: player.y, w: player.w, h: player.h };
        for (const t of traps) {
            const tRect = this.toRect(t);
            // Sinking slighty into trap triggers it
            if (this.aabb(this.shrink(pBox, 4), tRect)) {
                if (callbacks.onTrap) callbacks.onTrap(t);
            }
        }
    },

    // New: Mimic Resolution (Damage/Knockback using hazard logic)
    resolveMimics(player, mimics, callbacks) {
        if (!mimics) return;
        const cx = player.x + player.w / 2;
        const cy = player.y + player.h / 2;
        for (const m of mimics) {
            if (m.triggered) continue;
            // Mimic radius ~15
            const dist = Math.hypot(cx - m.x, cy - m.y);
            if (dist < 25) {
                m.triggered = true;
                if (callbacks.onMimic) callbacks.onMimic(m);
            }
        }
    }
};
