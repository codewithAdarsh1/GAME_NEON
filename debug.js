// ===== REWIND RUNNER — Debug Overlay =====
const Debug = {
    enabled: false,
    fpsHistory: [],
    maxHistory: 120,
    lastFrameTime: 0,
    logBuffer: [],
    maxLogs: 12,

    toggle() { this.enabled = !this.enabled; },

    log(msg) {
        this.logBuffer.push({ msg, time: performance.now() });
        if (this.logBuffer.length > this.maxLogs) this.logBuffer.shift();
        console.log('[REWIND] ' + msg);
    },

    recordFrame(dt) {
        if (!this.enabled) return;
        const fps = dt > 0 ? 1 / dt : 60;
        this.fpsHistory.push(fps);
        if (this.fpsHistory.length > this.maxHistory) this.fpsHistory.shift();
    },

    draw(ctx, w, h, player, movers, levelOrbs, level, ox, oy) {
        if (!this.enabled) return;
        ctx.save();

        // === Hitbox Visualization ===
        ctx.globalAlpha = 0.4;

        // Player hitbox (green)
        ctx.strokeStyle = '#00ff00'; ctx.lineWidth = 1;
        ctx.strokeRect(player.x - ox, player.y - oy, player.w, player.h);
        // Shrunk hitbox (yellow)
        ctx.strokeStyle = '#ffff00'; ctx.lineWidth = 0.5;
        ctx.strokeRect(player.x - ox + 4, player.y - oy + 4, player.w - 8, player.h - 8);

        // Ghost hitboxes (red)
        ctx.strokeStyle = '#ff4444'; ctx.lineWidth = 1;
        for (const g of GhostSystem.activeGhosts) {
            if (g.done || !g.alive) continue;
            ctx.strokeRect(g.x - ox + 4, g.y - oy + 4, CONFIG.PW - 8, g.h - 8);
        }

        // Hazard hitboxes (magenta)
        if (level && level.hazards) {
            ctx.strokeStyle = '#ff00ff'; ctx.lineWidth = 1;
            for (const h of level.hazards) {
                ctx.strokeRect(h[0] - ox + 3, h[1] - oy + 3, h[2] - 6, h[3] - 6);
            }
        }

        // Mover hitboxes (blue)
        ctx.strokeStyle = '#4488ff'; ctx.lineWidth = 1;
        for (const m of movers) {
            ctx.strokeRect(m.x - ox, m.y - oy, m.w, m.h);
            // Draw velocity vector
            ctx.beginPath();
            ctx.moveTo(m.x - ox + m.w / 2, m.y - oy + m.h / 2);
            ctx.lineTo(m.x - ox + m.w / 2 + (m.x - m.px) * 5, m.y - oy + m.h / 2 + (m.y - m.py) * 5);
            ctx.stroke();
        }

        // Bounce pad hitboxes (orange)
        if (level && level.bounces) {
            ctx.strokeStyle = '#ff8800'; ctx.lineWidth = 1;
            for (const b of level.bounces) {
                ctx.strokeRect(b[0] - ox, b[1] - oy, b[2], b[3]);
            }
        }

        // Orb collection radius (gold circles)
        ctx.strokeStyle = '#ffcc00'; ctx.lineWidth = 0.5;
        for (const o of levelOrbs) {
            if (o.collected) continue;
            ctx.beginPath(); ctx.arc(o.x - ox, o.y - oy, 28, 0, Math.PI * 2); ctx.stroke();
        }

        ctx.globalAlpha = 1;

        // === FPS Graph (top-right) ===
        const gx = w - 140, gy = 10, gw = 130, gh = 40;
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(gx, gy, gw, gh);

        ctx.strokeStyle = '#00ff00'; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < this.fpsHistory.length; i++) {
            const fx = gx + (i / this.maxHistory) * gw;
            const fy = gy + gh - Math.min(1, this.fpsHistory[i] / 120) * gh;
            if (i === 0) ctx.moveTo(fx, fy); else ctx.lineTo(fx, fy);
        }
        ctx.stroke();

        // FPS number
        const avgFps = this.fpsHistory.length > 0
            ? Math.round(this.fpsHistory.reduce((a, b) => a + b) / this.fpsHistory.length)
            : 0;
        ctx.font = 'bold 11px Orbitron'; ctx.fillStyle = avgFps > 50 ? '#00ff00' : '#ff4444';
        ctx.textAlign = 'right';
        ctx.fillText(avgFps + ' FPS', w - 15, 60);

        // === Player State Panel (top-right) ===
        const px = w - 240, py = 65;
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(px, py, 230, 140);
        ctx.font = '10px Orbitron'; ctx.fillStyle = '#aaddff'; ctx.textAlign = 'left';
        const lines = [
            'POS: ' + Math.round(player.x) + ', ' + Math.round(player.y),
            'VEL: ' + Math.round(player.vx) + ', ' + Math.round(player.vy),
            'STATE: ' + player.state + (player.dashing ? ' [DASH]' : '') + (player.phasing ? ' [PHASE]' : '') + (player.pounding ? ' [POUND]' : ''),
            'GND: ' + player.grounded + '  WALL: ' + (player.wallL ? 'L' : '') + (player.wallR ? 'R' : ''),
            'COYOTE: ' + player.coyote.toFixed(3) + '  JBUF: ' + player.jbuf.toFixed(3),
            'INV: ' + player.inv.toFixed(2) + '  MOVER: ' + (player.onMover ? 'YES' : 'no'),
            'CHAR: ' + player.char().name + '  JUMPS: ' + player.triJump,
            'DASH_CD: ' + player.dashCd.toFixed(2) + '  PHASE_CD: ' + player.phaseCd.toFixed(2),
            'GHOSTS: ' + GhostSystem.count + ' saved / ' + GhostSystem.activeCount + ' active',
            'PARTICLES: ' + Particles.count()
        ];
        for (let i = 0; i < lines.length; i++) {
            ctx.fillText(lines[i], px + 8, py + 14 + i * 13);
        }

        // === Event Log (bottom-left) ===
        const now = performance.now();
        ctx.font = '10px Orbitron'; ctx.textAlign = 'left';
        const logY = h - 20;
        for (let i = this.logBuffer.length - 1; i >= 0; i--) {
            const l = this.logBuffer[i];
            const age = (now - l.time) / 1000;
            if (age > 5) { this.logBuffer.splice(i, 1); continue; }
            ctx.globalAlpha = Math.max(0, 1 - age / 5);
            ctx.fillStyle = '#88ddff';
            ctx.fillText('> ' + l.msg, 15, logY - (this.logBuffer.length - 1 - i) * 14);
        }
        ctx.globalAlpha = 1;

        // Debug label
        ctx.font = 'bold 10px Orbitron'; ctx.fillStyle = '#ff8800'; ctx.textAlign = 'left';
        ctx.fillText('[ F1 DEBUG ]', 15, h - 4);

        ctx.textAlign = 'left';
        ctx.restore();
    }
};
