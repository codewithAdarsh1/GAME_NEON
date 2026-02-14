// ===== REWIND RUNNER — Ghost System (Tactical) =====
const GhostSystem = {
    recording: [],
    savedRuns: [],
    activeGhosts: [],

    recordFrame(player) {
        this.recording.push({
            x: player.x, y: player.y,
            vx: player.vx, vy: player.vy,
            state: player.state,
            facingR: player.facingR,
            h: player.h
        });
    },

    onDeath() {
        if (this.recording.length > 10) {
            this.savedRuns.push(this.recording.slice());
            if (this.savedRuns.length > CONFIG.MAX_GHOSTS) {
                this.savedRuns.shift();
            }
        }
        this.recording = [];
    },

    spawnAll() {
        this.activeGhosts = this.savedRuns.map(rec => ({
            rec,
            frame: 0,
            done: false,
            alive: true,
            x: 0, y: 0, h: CONFIG.PH,
            state: 'idle',
            facingR: true,
            slowed: false,     // Is this ghost heat-aura slowed?
            slowAlpha: 0       // Visual slow effect
        }));
    },

    // Update ghosts — speedMul < 1 means BLAZE heat aura is active
    update(dt, playerX, playerY, heatRadius, heatSlow) {
        for (const g of this.activeGhosts) {
            if (g.done || !g.alive) continue;
            if (g.frame >= g.rec.length) { g.done = true; continue; }

            // Check if ghost is within BLAZE heat aura
            let framesToAdvance = 1;
            g.slowed = false;
            if (heatRadius > 0 && g.x !== undefined) {
                const dist = Math.hypot((g.x + CONFIG.PW / 2) - playerX, (g.y + (g.h || CONFIG.PH) / 2) - playerY);
                if (dist < heatRadius) {
                    g.slowed = true;
                    g.slowAlpha = Math.min(1, g.slowAlpha + dt * 5);
                    // Skip frames less often → ghost moves slower
                    // At 0.55 slow, only advance frame ~55% of the time
                    if (Math.random() > heatSlow) {
                        continue; // Skip this frame — ghost slowed!
                    }
                } else {
                    g.slowAlpha = Math.max(0, g.slowAlpha - dt * 3);
                }
            }

            const f = g.rec[g.frame];
            g.x = f.x; g.y = f.y;
            g.state = f.state;
            g.facingR = f.facingR;
            g.h = f.h || CONFIG.PH;
            g.frame++;

            if (Math.random() < 0.15) {
                Particles.trail(g.x + CONFIG.PW / 2, g.y + g.h / 2, 'rgba(200,200,255,0.5)', 1);
            }
        }
    },

    killGhost(ghost) {
        ghost.alive = false;
        ghost.done = true;
        Particles.spawn(
            ghost.x + CONFIG.PW / 2, ghost.y + ghost.h / 2,
            20, '#ff6600', 200, 0.5, 3
        );
    },

    resetLevel() {
        this.recording = [];
        this.savedRuns = [];
        this.activeGhosts = [];
    },

    resetRecording() { this.recording = []; },

    clearAll() {
        this.savedRuns = [];
        this.recording = [];
        this.activeGhosts = [];
    },

    // Check if any ghost is within `radius` of point (px, py)
    anyGhostNear(px, py, radius) {
        for (const g of this.activeGhosts) {
            if (g.done || !g.alive || g.x === undefined) continue;
            const dist = Math.hypot((g.x + CONFIG.PW / 2) - px, (g.y + (g.h || CONFIG.PH) / 2) - py);
            if (dist < radius) return true;
        }
        return false;
    },

    draw(ctx, ox, oy) {
        for (const g of this.activeGhosts) {
            if (g.done || !g.alive || g.x === undefined) continue;
            const gh = g.h || CONFIG.PH;

            ctx.globalAlpha = 0.35;

            // Slowed ghost turns reddish
            if (g.slowed && g.slowAlpha > 0) {
                ctx.globalAlpha = 0.4;
                ctx.shadowBlur = 14;
                ctx.shadowColor = 'rgba(255,100,0,0.5)';
                ctx.fillStyle = 'rgba(255,150,100,' + (0.3 + g.slowAlpha * 0.15) + ')';
            } else {
                ctx.shadowBlur = 10;
                ctx.shadowColor = 'rgba(180,200,255,0.4)';
                ctx.fillStyle = CONFIG.GHOST_COL;
            }

            if (g.state === 'slide') {
                ctx.fillRect(g.x - ox, g.y - oy + CONFIG.PH - CONFIG.SLIDE_H, CONFIG.PW + 10, CONFIG.SLIDE_H);
            } else {
                ctx.fillRect(g.x - ox, g.y - oy, CONFIG.PW, gh);
            }

            // Eyes
            if (g.state !== 'slide') {
                ctx.fillStyle = g.slowed ? 'rgba(255,100,50,0.5)' : CONFIG.GHOST_EYE;
                const ex = g.facingR ? CONFIG.PW - 9 : 3;
                ctx.fillRect(g.x - ox + ex, g.y - oy + 9, 4, 5);
                ctx.fillRect(g.x - ox + ex + 7, g.y - oy + 9, 4, 5);
            }

            ctx.globalAlpha = 1;
            ctx.shadowBlur = 0;
        }
    },

    get count() { return this.savedRuns.length; },
    get activeCount() { return this.activeGhosts.filter(g => g.alive && !g.done).length; }
};
