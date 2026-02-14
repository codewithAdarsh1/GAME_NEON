// ===== REWIND RUNNER — Particle System =====
const Particles = {
    pool: [],
    MAX: 400,

    // Spawn a burst of particles
    spawn(x, y, count, color, speed, life, size) {
        for (let i = 0; i < count; i++) {
            if (this.pool.length >= this.MAX) break;
            const angle = Math.random() * Math.PI * 2;
            const spd = Math.random() * speed;
            this.pool.push({
                x: x, y: y,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd,
                life: life * (0.5 + Math.random() * 0.5),
                maxLife: life,
                color: color,
                size: size || 2
            });
        }
    },

    // Spawn a trail particle (stationary, fades out)
    trail(x, y, color, size) {
        if (this.pool.length >= this.MAX) return;
        this.pool.push({
            x: x - size / 2, y: y - size / 2,
            vx: 0, vy: 0,
            life: 0.4, maxLife: 0.4,
            color: color,
            size: size || 2,
            isTrail: true
        });
    },

    update(dt) {
        for (let i = this.pool.length - 1; i >= 0; i--) {
            const p = this.pool[i];
            p.life -= dt;
            if (p.life <= 0) {
                this.pool.splice(i, 1);
                continue;
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;

            // Friction/Gravity for burst particles
            if (!p.isTrail) {
                p.vx *= 0.95;
                p.vy *= 0.95;
            }
        }
    },

    draw(ctx, ox, oy) {
        for (const p of this.pool) {
            ctx.globalAlpha = p.life / p.maxLife;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - ox, p.y - oy, p.size, p.size);
        }
        ctx.globalAlpha = 1;
    },

    clear() {
        this.pool = [];
    }
};
