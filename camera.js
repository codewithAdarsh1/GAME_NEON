// ===== REWIND RUNNER — Camera System (Polished) =====
const Camera = {
    x: 0, y: 0,
    shakeX: 0, shakeY: 0,
    shakeDur: 0, shakeIntensity: 0,
    smoothing: 5,

    // Hitstop — freeze game for a few frames for impact
    hitstopTimer: 0,

    shake(intensity, duration) {
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
        this.shakeDur = Math.max(this.shakeDur, duration);
    },

    // Freeze the game for `seconds` for impact feel
    hitstop(seconds) {
        this.hitstopTimer = Math.max(this.hitstopTimer, seconds);
    },

    // Returns true if game should skip update (frozen)
    get isFrozen() { return this.hitstopTimer > 0; },

    update(targetX, targetY, rawDt, canvasW, canvasH) {
        // Tick hitstop (uses raw dt, not game dt)
        if (this.hitstopTimer > 0) {
            this.hitstopTimer -= rawDt;
            return; // Don't update camera during freeze
        }

        // Smooth follow with slight look-ahead
        const lookAheadX = targetX;
        const lookAheadY = targetY;
        this.x += (lookAheadX - canvasW / 2 - this.x) * this.smoothing * rawDt;
        this.y += (lookAheadY - canvasH / 2 - this.y) * this.smoothing * rawDt;

        // Screen shake with decay curve
        if (this.shakeDur > 0) {
            this.shakeDur -= rawDt;
            const t = this.shakeDur; // Use remaining time for more natural feel
            this.shakeX = (Math.random() - 0.5) * this.shakeIntensity * 2;
            this.shakeY = (Math.random() - 0.5) * this.shakeIntensity * 2;
            this.shakeIntensity *= 0.9; // Faster decay for snappier feel
        } else {
            this.shakeX = 0;
            this.shakeY = 0;
        }
    },

    // Offset for rendering (includes shake)
    get offsetX() { return this.x + this.shakeX; },
    get offsetY() { return this.y + this.shakeY; },

    // Snap to position (no lerp)
    snapTo(x, y, canvasW, canvasH) {
        this.x = x - canvasW / 2;
        this.y = y - canvasH / 2;
    },

    reset() {
        this.shakeX = 0; this.shakeY = 0;
        this.shakeDur = 0; this.shakeIntensity = 0;
        this.hitstopTimer = 0;
    }
};
