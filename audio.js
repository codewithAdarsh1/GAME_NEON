// ===== REWIND RUNNER — Audio System (Polished) =====
const Audio = {
    ctx: null,

    init() {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    },

    // Core tone with random pitch variation for organic feel
    tone(freq, dur, type = 'square', vol = 0.1, sweep = 0) {
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            if (sweep) osc.frequency.exponentialRampToValueAtTime(
                Math.max(20, freq + sweep), this.ctx.currentTime + dur
            );
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + dur);
        } catch (e) { }
    },

    // Pitch variation helper — makes repeated sounds feel alive
    vary(base, range) { return base + (Math.random() - 0.5) * range; },

    // === SFX Library ===
    jump() {
        this.tone(this.vary(300, 30), 0.1, 'square', 0.08, 400);
        this.tone(this.vary(600, 40), 0.05, 'sine', 0.03, 200); // Harmonic layer
    },
    dblJump() {
        this.tone(this.vary(450, 40), 0.1, 'square', 0.07, 300);
        this.tone(this.vary(900, 50), 0.06, 'sine', 0.03, 150); // Higher harmonic
    },
    tripleJump() {
        this.tone(this.vary(550, 40), 0.12, 'square', 0.07, 400);
        this.tone(this.vary(1100, 60), 0.08, 'sine', 0.04, 200);
    },
    dash() {
        this.tone(this.vary(200, 20), 0.15, 'sawtooth', 0.06, 600);
        this.tone(this.vary(400, 30), 0.08, 'sine', 0.03, 300); // Whoosh harmonic
    },
    death() {
        this.tone(150, 0.35, 'sawtooth', 0.12, -120);
        setTimeout(() => this.tone(80, 0.25, 'square', 0.08, -30), 80);
        setTimeout(() => this.tone(50, 0.15, 'sine', 0.06), 180);
    },
    goal() {
        // Triumphant ascending arpeggio
        this.tone(523, 0.12, 'square', 0.08);
        setTimeout(() => this.tone(659, 0.12, 'square', 0.08), 80);
        setTimeout(() => this.tone(784, 0.12, 'square', 0.08), 160);
        setTimeout(() => this.tone(1047, 0.2, 'sine', 0.06), 240);
    },
    // Land scales with fall speed for weight feel
    land(intensity) {
        intensity = Math.min(1, intensity || 0.3);
        this.tone(this.vary(60 + intensity * 60, 15), 0.06 + intensity * 0.04, 'square', 0.03 + intensity * 0.03);
        if (intensity > 0.5) {
            this.tone(this.vary(40, 10), 0.08, 'sine', 0.02); // Sub bass thud
        }
    },
    orb() {
        const pitch = 800 + Math.random() * 400;
        this.tone(pitch, 0.12, 'sine', 0.08, 200);
        this.tone(pitch * 1.5, 0.06, 'sine', 0.03, 100); // Sparkle harmonic
    },
    bounce() {
        this.tone(this.vary(200, 30), 0.22, 'square', 0.08, 800);
        this.tone(this.vary(400, 40), 0.1, 'sine', 0.04, 400);
    },
    phase() {
        this.tone(600, 0.35, 'sine', 0.06, -200);
        this.tone(300, 0.4, 'sine', 0.03, -100); // Sub layer
        this.tone(1200, 0.15, 'sine', 0.02, -400); // High shimmer
    },
    fire() {
        this.tone(this.vary(100, 20), 0.22, 'sawtooth', 0.08, 300);
        this.tone(this.vary(200, 30), 0.15, 'square', 0.04, 150);
    },
    pound() {
        this.tone(40, 0.35, 'square', 0.12, 30);
        this.tone(80, 0.2, 'sawtooth', 0.06, 60);
        setTimeout(() => this.tone(this.vary(30, 10), 0.15, 'sine', 0.08), 50);
    },
    combo() {
        this.tone(this.vary(700, 50), 0.08, 'sine', 0.06, 200);
    },
    ghostKill() {
        this.tone(this.vary(500, 40), 0.15, 'square', 0.06, 300);
        this.tone(this.vary(250, 30), 0.1, 'sawtooth', 0.04, 150);
    },
    nearMiss() {
        this.tone(this.vary(1200, 100), 0.05, 'sine', 0.03, -400);
    },
    wallSlide() {
        this.tone(this.vary(60, 10), 0.03, 'sawtooth', 0.015);
    }
};
