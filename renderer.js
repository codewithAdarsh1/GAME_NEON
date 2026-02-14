// ===== REWIND RUNNER — Renderer (Enhanced Level Elements) =====
const Renderer = {
    bgStars: [],
    flashAlpha: 0,
    flashColor: '#fff',
    vignetteAlpha: 0.35,

    initStars() {
        this.bgStars = [];
        for (let i = 0; i < 80; i++) {
            this.bgStars.push({
                x: Math.random() * 2500, y: Math.random() * 900,
                size: Math.random() * 2 + 0.5, bright: Math.random()
            });
        }
    },

    flash(color, intensity) {
        this.flashColor = color || '#fff';
        this.flashAlpha = Math.min(0.6, intensity || 0.4);
    },

    drawBackground(ctx, w, h, camX, camY) {
        // Deep void background
        ctx.fillStyle = CONFIG.BG;
        ctx.fillRect(0, 0, w, h);

        // Cyberpunk Grid (Perspective-like illusion)
        ctx.lineWidth = 1;
        const time = performance.now() / 1000;

        // Vertical lines (parallax scrolling)
        ctx.strokeStyle = 'rgba(60, 20, 100, 0.15)'; // Deep purple grid
        const gW = 100;
        const offX = (camX * 0.5) % gW;
        for (let x = -offX; x < w; x += gW) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }

        // Horizontal lines (rolling effect)
        const gH = 100;
        const offY = (camY * 0.5 + time * 20) % gH; // Moves upwards slowly
        for (let y = -offY; y < h; y += gH) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        // Retro Horizon Glow
        const grad = ctx.createLinearGradient(0, h, 0, h - 300);
        grad.addColorStop(0, 'rgba(255, 0, 100, 0.05)'); // Faint neon pink at bottom
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Stars (brighter, twinkling)
        for (const s of this.bgStars) {
            const sx = ((s.x - camX * 0.2) % w + w) % w;
            const sy = ((s.y - camY * 0.1) % h + h) % h;
            const twinkle = Math.abs(Math.sin(time + s.bright * 10));
            ctx.globalAlpha = 0.4 + 0.6 * twinkle;
            ctx.fillStyle = twinkle > 0.8 ? '#ffffff' : '#4488ff';
            ctx.fillRect(sx, sy, s.size, s.size);
        }
        ctx.globalAlpha = 1;
    },

    drawLevel(ctx, level, movers, levelOrbs, ox, oy, crumbles, winds, fireWalls, checkpoints, activeCheckpoint, player) {
        if (!level) return;

        // Static platforms
        for (const p of level.platforms) {
            ctx.shadowBlur = 6; ctx.shadowColor = CONFIG.PLAT_GLOW;
            ctx.fillStyle = CONFIG.PLAT_COL;
            ctx.fillRect(p[0] - ox, p[1] - oy, p[2], p[3]);
            ctx.fillStyle = CONFIG.PLAT_GLOW;
            ctx.fillRect(p[0] - ox, p[1] - oy, p[2], 2);
            ctx.shadowBlur = 0;
        }

        // Invisible Platforms (Ghost Sense reveals them)
        if (level.invisible) {
            for (const inv of level.invisible) {
                // Distance to player
                const dist = Math.hypot(player.centerX - (inv[0] + inv[2] / 2), player.centerY - (inv[1] + inv[3] / 2));
                const range = (player.char().role === 'STEALTH') ? 250 : 120; // Phantom sees further
                const alpha = Math.max(0, 1 - (dist / range));

                if (alpha > 0) {
                    ctx.globalAlpha = alpha;
                    ctx.strokeStyle = '#aa88ff'; ctx.lineWidth = 2;
                    ctx.strokeRect(inv[0] - ox, inv[1] - oy, inv[2], inv[3]);
                    ctx.fillStyle = 'rgba(170, 136, 255, 0.2)';
                    ctx.fillRect(inv[0] - ox, inv[1] - oy, inv[2], inv[3]);
                    ctx.globalAlpha = 1;
                }
            }
        }

        // Traps (Look like platforms but have subtle cracks)
        if (level.traps) {
            for (const t of level.traps) {
                // Identical to platform
                ctx.fillStyle = CONFIG.PLAT_COL;
                ctx.fillRect(t[0] - ox, t[1] - oy, t[2], t[3]);
                ctx.fillStyle = CONFIG.PLAT_GLOW;
                ctx.fillRect(t[0] - ox, t[1] - oy, t[2], 2);

                // Subtle visual cue: faint red cracks or pulse
                const pulse = Math.sin(performance.now() / 200);
                ctx.globalAlpha = 0.3;
                ctx.strokeStyle = '#ff0000'; ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(t[0] - ox + 5, t[1] - oy + 5);
                ctx.lineTo(t[0] - ox + t[2] / 2, t[1] - oy + t[3] - 5);
                ctx.lineTo(t[0] - ox + t[2] - 5, t[1] - oy + 5);
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
        }

        // Crumbling platforms
        if (crumbles) for (const c of crumbles) {
            if (c.collapsed) {
                // Draw ghost outline while respawning
                ctx.globalAlpha = 0.15;
                ctx.strokeStyle = CONFIG.CRUMBLE_GLOW;
                ctx.lineWidth = 1;
                ctx.setLineDash([4, 4]);
                ctx.strokeRect(c.x - ox, c.y - oy, c.w, c.h);
                ctx.setLineDash([]);
                ctx.globalAlpha = 1;
                continue;
            }
            const shakeX = c.shaking ? (Math.random() - 0.5) * 4 : 0;
            const shakeY = c.shaking ? (Math.random() - 0.5) * 2 : 0;
            const urgency = c.touchT / CONFIG.CRUMBLE_DELAY;
            ctx.shadowBlur = 4 + urgency * 8;
            ctx.shadowColor = urgency > 0.5 ? '#ff4400' : CONFIG.CRUMBLE_GLOW;
            ctx.fillStyle = CONFIG.CRUMBLE_COL;
            ctx.fillRect(c.x - ox + shakeX, c.y - oy + shakeY, c.w, c.h);
            // Crack lines
            ctx.strokeStyle = urgency > 0.5 ? '#ff6600' : CONFIG.CRUMBLE_GLOW;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(c.x - ox + c.w * 0.3 + shakeX, c.y - oy + shakeY);
            ctx.lineTo(c.x - ox + c.w * 0.5 + shakeX, c.y - oy + c.h + shakeY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(c.x - ox + c.w * 0.7 + shakeX, c.y - oy + shakeY);
            ctx.lineTo(c.x - ox + c.w * 0.6 + shakeX, c.y - oy + c.h + shakeY);
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        // Wind zones
        if (winds) for (const wz of winds) {
            const t = performance.now() / 1000;
            ctx.globalAlpha = 0.06 + Math.sin(t * 3) * 0.02;
            ctx.fillStyle = CONFIG.WIND_COL;
            ctx.fillRect(wz.x - ox, wz.y - oy, wz.w, wz.h);
            // Wind particles (animated arrows/lines)
            ctx.globalAlpha = 0.15;
            ctx.strokeStyle = 'rgba(100,200,255,0.4)';
            ctx.lineWidth = 1;
            const dir = wz.dx !== 0 ? (wz.dx > 0 ? 1 : -1) : 0;
            const dirY = wz.dy !== 0 ? (wz.dy > 0 ? 1 : -1) : 0;
            for (let i = 0; i < 6; i++) {
                const phase = (t * 2 + i * 0.5) % 3;
                const pct = phase / 3;
                if (dir !== 0) {
                    const lx = wz.x + pct * wz.w;
                    const ly = wz.y + (i / 6) * wz.h + wz.h * 0.08;
                    ctx.beginPath();
                    ctx.moveTo(lx - ox, ly - oy);
                    ctx.lineTo(lx - ox + dir * 20, ly - oy);
                    ctx.lineTo(lx - ox + dir * 15, ly - oy - 4);
                    ctx.stroke();
                }
                if (dirY !== 0) {
                    const lx = wz.x + (i / 6) * wz.w + wz.w * 0.08;
                    const ly = wz.y + pct * wz.h;
                    ctx.beginPath();
                    ctx.moveTo(lx - ox, ly - oy);
                    ctx.lineTo(lx - ox, ly - oy + dirY * 20);
                    ctx.lineTo(lx - ox - 4, ly - oy + dirY * 15);
                    ctx.stroke();
                }
            }
            ctx.globalAlpha = 1;
        }

        // Fire walls
        if (fireWalls) for (const fw of fireWalls) {
            const t = performance.now() / 100;
            const pulse = 0.7 + 0.3 * Math.sin(t);
            ctx.globalAlpha = pulse;
            ctx.shadowBlur = 14; ctx.shadowColor = CONFIG.FIRE_WALL_GLOW;
            ctx.fillStyle = CONFIG.FIRE_WALL_COL;
            ctx.fillRect(fw[0] - ox, fw[1] - oy, fw[2], fw[3]);
            // Flames on top
            for (let i = 0; i < Math.max(1, Math.floor(fw[2] / 16)); i++) {
                const fx = fw[0] + i * 16 + 8;
                const fh = 6 + Math.sin(t + i * 1.3) * 4;
                ctx.beginPath();
                ctx.moveTo(fx - ox - 5, fw[1] - oy);
                ctx.lineTo(fx - ox + 5, fw[1] - oy);
                ctx.lineTo(fx - ox + Math.sin(t * 1.7 + i) * 2, fw[1] - oy - fh);
                ctx.fill();
            }
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }

        // Checkpoints
        if (checkpoints) for (let i = 0; i < checkpoints.length; i++) {
            const cp = checkpoints[i];
            const isActive = activeCheckpoint === i;
            const t = performance.now() / 400;
            ctx.shadowBlur = isActive ? 12 : 4;
            ctx.shadowColor = isActive ? CONFIG.GOAL_COL : CONFIG.CHECKPOINT_COL;
            ctx.fillStyle = isActive ? CONFIG.GOAL_COL : CONFIG.CHECKPOINT_COL;
            ctx.globalAlpha = isActive ? 0.8 : 0.4 + Math.sin(t) * 0.1;
            // Flag pole
            ctx.fillRect(cp[0] - ox, cp[1] - oy, 3, cp[3]);
            // Flag
            ctx.beginPath();
            ctx.moveTo(cp[0] - ox + 3, cp[1] - oy);
            ctx.lineTo(cp[0] - ox + 18, cp[1] - oy + 8);
            ctx.lineTo(cp[0] - ox + 3, cp[1] - oy + 16);
            ctx.fill();
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }

        // Moving platforms
        for (const m of movers) {
            const pulse = 0.8 + 0.2 * Math.sin(performance.now() / 500);
            ctx.shadowBlur = 10 * pulse; ctx.shadowColor = CONFIG.MOVER_GLOW;
            ctx.fillStyle = CONFIG.MOVER_COL;
            ctx.fillRect(m.x - ox, m.y - oy, m.w, m.h);
            ctx.fillStyle = CONFIG.MOVER_GLOW;
            ctx.fillRect(m.x - ox, m.y - oy, m.w, 2);
            ctx.shadowBlur = 0;
        }

        // Bounce pads
        if (level.bounces) for (const b of level.bounces) {
            const compress = Math.sin(performance.now() / 200) * 1;
            ctx.shadowBlur = 10; ctx.shadowColor = CONFIG.BOUNCE_COL;
            ctx.fillStyle = CONFIG.BOUNCE_COL;
            ctx.fillRect(b[0] - ox, b[1] - oy + compress, b[2], b[3] - compress);
            ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.7;
            const cx = b[0] - ox + b[2] / 2;
            ctx.beginPath();
            ctx.moveTo(cx - 7, b[1] - oy - 2 + compress);
            ctx.lineTo(cx + 7, b[1] - oy - 2 + compress);
            ctx.lineTo(cx, b[1] - oy - 14 + compress);
            ctx.fill();
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }

        // Hazards
        if (level.hazards) for (const h of level.hazards) {
            const danger = 0.8 + 0.2 * Math.sin(performance.now() / 200);
            ctx.shadowBlur = 12 * danger; ctx.shadowColor = CONFIG.HAZARD_COL;
            ctx.fillStyle = CONFIG.HAZARD_COL;
            ctx.fillRect(h[0] - ox, h[1] - oy, h[2], h[3]);
            const cnt = Math.max(1, Math.floor(h[2] / 14));
            for (let i = 0; i < cnt; i++) {
                const sx = h[0] - ox + i * (h[2] / cnt) + h[2] / cnt / 2;
                ctx.beginPath();
                ctx.moveTo(sx - 6, h[1] - oy);
                ctx.lineTo(sx + 6, h[1] - oy);
                ctx.lineTo(sx, h[1] - oy - 10);
                ctx.fill();
            }
            ctx.shadowBlur = 0;
        }

        // Orbs & Mimics
        // Normal Orbs
        for (const o of levelOrbs) {
            if (o.collected) continue;
            const bobY = Math.sin(o.t) * 4;
            const sz = 7 + Math.sin(o.t * 1.3) * 2;
            ctx.shadowBlur = 15; ctx.shadowColor = CONFIG.ORB_COL;
            ctx.fillStyle = CONFIG.ORB_COL;
            ctx.beginPath(); ctx.arc(o.x - ox, o.y - oy + bobY, sz, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.arc(o.x - ox - 2, o.y - oy + bobY - 2, sz * 0.25, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 0.15 + Math.sin(o.t * 2) * 0.1;
            ctx.strokeStyle = CONFIG.ORB_COL; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(o.x - ox, o.y - oy + bobY, sz + 5 + Math.sin(o.t) * 3, 0, Math.PI * 2); ctx.stroke();
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }

        // Mimics (Fake Orbs)
        if (level.mimics) {
            for (const m of level.mimics) {
                if (m.triggered) {
                    // Exploded/Triggered visual
                    ctx.fillStyle = '#ff0000';
                    ctx.beginPath(); ctx.arc(m.x - ox, m.y - oy, 5, 0, Math.PI * 2); ctx.fill();
                    continue;
                }
                const t = performance.now() / 150; // Faster pulsing
                const bobY = Math.sin(t) * 4;
                const sz = 7 + Math.sin(t * 1.8) * 2; // Erratic pulse

                // Almost same color (deceptive)
                ctx.shadowBlur = 15; ctx.shadowColor = '#ffeebb'; // Slightly more orange/red hint?
                ctx.fillStyle = CONFIG.ORB_COL;
                ctx.beginPath(); ctx.arc(m.x - ox, m.y - oy + bobY, sz, 0, Math.PI * 2); ctx.fill();

                // Red center (Giveaway)
                ctx.fillStyle = '#ff4444';
                ctx.beginPath(); ctx.arc(m.x - ox, m.y - oy + bobY, 3, 0, Math.PI * 2); ctx.fill();
            }
        }

        // Goal
        if (level.goal) {
            const g = level.goal;
            const pT = performance.now() / 300;
            const pulse = 0.6 + 0.4 * Math.sin(pT);
            ctx.globalAlpha = pulse; ctx.shadowBlur = 25; ctx.shadowColor = CONFIG.GOAL_COL;
            ctx.fillStyle = CONFIG.GOAL_COL;
            ctx.fillRect(g[0] - ox, g[1] - oy, g[2], g[3]);
            ctx.globalAlpha = 0.15;
            ctx.fillStyle = '#fff';
            const band = Math.sin(pT * 2) * g[3] * 0.3;
            ctx.fillRect(g[0] - ox, g[1] - oy + g[3] / 2 + band - 3, g[2], 6);
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
            ctx.fillStyle = '#fff'; ctx.font = '22px Orbitron';
            ctx.fillText('⚑', g[0] - ox + 10, g[1] - oy + g[3] / 2 + 7);
        }
    },

    drawSpeedLines(ctx, w, h, player) {
        const speed = Math.abs(player.vx);
        const fastness = Math.min(1, (speed - 200) / 400);
        if (fastness <= 0) return;

        ctx.globalAlpha = fastness * 0.15;
        ctx.strokeStyle = player.char().color;
        ctx.lineWidth = 1;
        const cx = w / 2, cy = h / 2;
        const dir = player.facingR ? -1 : 1;

        for (let i = 0; i < Math.floor(8 * fastness); i++) {
            const y = Math.random() * h;
            const len = 40 + Math.random() * 80 * fastness;
            const x = cx + dir * (100 + Math.random() * (w / 2 - 100));
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + dir * len, y);
            ctx.stroke();
        }

        const fallSpeed = Math.min(1, (Math.abs(player.vy) - 300) / 300);
        if (fallSpeed > 0 && player.vy > 0) {
            ctx.globalAlpha = fallSpeed * 0.12;
            for (let i = 0; i < Math.floor(6 * fallSpeed); i++) {
                const x = Math.random() * w;
                const len = 30 + Math.random() * 60 * fallSpeed;
                ctx.beginPath();
                ctx.moveTo(x, Math.random() * h);
                ctx.lineTo(x, Math.random() * h + len);
                ctx.stroke();
            }
        }
        ctx.globalAlpha = 1;
    },

    drawVignette(ctx, w, h) {
        const gradient = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.7);
        gradient.addColorStop(0, 'rgba(0,0,0,0)');
        gradient.addColorStop(1, 'rgba(0,0,0,' + this.vignetteAlpha + ')');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
    },

    drawFlash(ctx, w, h, dt) {
        if (this.flashAlpha <= 0) return;
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillStyle = this.flashColor;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
        this.flashAlpha -= dt * 3;
    },

    drawTransition(ctx, w, h, alpha) {
        if (alpha > 0) {
            ctx.fillStyle = 'rgba(10,10,15,' + alpha + ')';
            ctx.fillRect(0, 0, w, h);
        }
    }
};

Renderer.initStars();
