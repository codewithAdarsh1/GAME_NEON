// ===== REWIND RUNNER — Player System (Tactical Passives) =====
const Player = {
    // Core state
    x: 0, y: 0, vx: 0, vy: 0,
    w: CONFIG.PW, h: CONFIG.PH,
    grounded: false, wasG: false,
    wallL: false, wallR: false,
    coyote: 0, jbuf: 0,
    canDash: true, dashing: false, dashT: 0, dashCd: 0, dashDir: 1,
    sliding: false, facingR: true,
    dead: false, state: 'idle', deathT: 0,
    dblJump: true, triJump: 0,
    inv: 0, onMover: null,
    phasing: false, phaseT: 0, phaseCd: 0,
    pounding: false,
    spawnX: 0, spawnY: 0,

    // Polish state
    squashX: 1, squashY: 1,
    landingT: 0, idleBreath: 0,
    prevVy: 0, dashFlashT: 0, wallSlideT: 0,

    // === PASSIVE STATE ===
    momentumT: 0,          // DASH: how long running unbroken
    momentumActive: false,  // DASH: is momentum bonus active?
    heatAuraActive: false,  // BLAZE: is heat aura currently affecting ghosts?
    adrenalineActive: false,// PHANTOM: is adrenaline boost active?
    hovering: false,        // SPRING: currently hovering?
    hoverT: 0,              // SPRING: hover time remaining
    hoverCd: 0,             // SPRING: hover cooldown

    char() { return CHARACTERS[selectedChar]; },

    reset(sx, sy) {
        const c = this.char();
        Object.assign(this, {
            x: sx, y: sy, vx: 0, vy: 0,
            w: CONFIG.PW, h: CONFIG.PH,
            grounded: false, wasG: false,
            wallL: false, wallR: false,
            coyote: 0, jbuf: 0,
            canDash: true, dashing: false, dashT: 0, dashCd: 0,
            sliding: false, facingR: true,
            dead: false, state: 'idle', deathT: 0,
            dblJump: true,
            triJump: c.hasTripleJump ? 2 : 1,
            inv: CONFIG.INV_TIME, onMover: null,
            phasing: false, phaseT: 0, phaseCd: 0,
            pounding: false,
            spawnX: sx, spawnY: sy,
            squashX: 1, squashY: 1, landingT: 0,
            idleBreath: 0, prevVy: 0, dashFlashT: 0, wallSlideT: 0,
            momentumT: 0, momentumActive: false,
            heatAuraActive: false, adrenalineActive: false,
            hovering: false, hoverT: 0, hoverCd: 0
        });
    },

    // Get effective speed multiplier (including passives)
    getSpeedMul() {
        const c = this.char();
        let mul = c.speedMul;

        // DASH passive: Momentum
        if (c.passive === 'momentum' && this.momentumActive) {
            const ramp = Math.min(1, (this.momentumT - c.momentumTime) / 1.5);
            mul *= 1 + (c.momentumMax - 1) * ramp;
        }

        // PHANTOM passive: Adrenaline (applied in update based on ghost proximity)
        if (c.passive === 'adrenaline' && this.adrenalineActive) {
            mul *= c.adrenalineBoost;
        }

        return mul;
    },

    update(dt, levelPlatforms, movers, callbacks, crumbles) {
        const c = this.char();
        if (this.dead) return;

        if (this.inv > 0) this.inv -= dt;
        this.wasG = this.grounded;
        this.prevVy = this.vy;
        if (this.dashCd > 0) this.dashCd -= dt;
        if (this.phaseCd > 0) this.phaseCd -= dt;
        if (this.dashFlashT > 0) this.dashFlashT -= dt;
        if (this.hoverCd > 0) this.hoverCd -= dt;

        // Squash/stretch
        this.squashX += (1 - this.squashX) * 12 * dt;
        this.squashY += (1 - this.squashY) * 12 * dt;
        if (this.landingT > 0) this.landingT -= dt;
        if (this.state === 'idle') this.idleBreath += dt * 2.5;
        else this.idleBreath = 0;

        Collision.applyMoverDelta(this);

        // Phase timer
        if (this.phasing) {
            this.phaseT -= dt;
            if (this.phaseT <= 0) this.phasing = false;
            Particles.trail(this.x + this.w / 2, this.y + this.h / 2, c.trailColor, 1);
        }

        // === PASSIVE: DASH Momentum ===
        if (c.passive === 'momentum') {
            const mx = Input.moveX();
            if (Math.abs(this.vx) > 100 && this.grounded && mx !== 0) {
                this.momentumT += dt;
                if (this.momentumT >= c.momentumTime && !this.momentumActive) {
                    this.momentumActive = true;
                    Particles.spawn(this.x + this.w / 2, this.y + this.h, 6, '#00ffff', 100, 0.3, 2);
                    Debug.log('Momentum activated! Speed +' + Math.round((c.momentumMax - 1) * 100) + '%');
                }
                // Momentum trail
                if (this.momentumActive && Math.random() < 0.3) {
                    Particles.trail(this.x + this.w / 2, this.y + this.h, '#00eeff', 1);
                }
            } else if (!this.grounded && this.momentumActive) {
                // Keep momentum in air if already active
            } else {
                this.momentumT = 0;
                this.momentumActive = false;
            }
        }

        // === PASSIVE: PHANTOM Adrenaline ===
        // (Ghost proximity check happens in game.js and sets adrenalineActive)

        // === INPUT ===
        const mx = Input.moveX();
        if (mx !== 0) this.facingR = mx > 0;

        this.sliding = false;
        if (Input.slideHeld() && this.grounded && Math.abs(this.vx) > 40) {
            this.sliding = true; this.h = CONFIG.SLIDE_H;
        } else { this.h = CONFIG.PH; }

        // === MOVEMENT ===
        const speed = CONFIG.SPEED * this.getSpeedMul();

        if (this.dashing) {
            this.dashT -= dt;
            this.vx = this.dashDir * CONFIG.DASH_SPD;
            this.vy = 0;
            if (this.dashT <= 0) this.dashing = false;
            Particles.trail(this.x + this.w / 2, this.y + this.h / 2, c.trailColor, 2);
            if (c.hasFireTrail) {
                Particles.spawn(this.x + this.w / 2, this.y + this.h / 2, 2, '#ff4400', 80, 0.3, 2);
            }
        } else if (this.pounding) {
            this.vy = CONFIG.POUND_SPEED;
            this.vx = 0;
            Particles.trail(this.x + this.w / 2, this.y, c.color, 1);
        } else if (this.hovering) {
            // === SPRING HOVER ===
            this.hoverT -= dt;
            if (this.hoverT <= 0 || this.grounded) {
                this.hovering = false;
                this.hoverCd = c.hoverCd || 0.5;
            }
            // Reduced gravity + full air control
            const hoverGrav = CONFIG.GRAVITY * (c.hoverGrav || 0.15);
            this.vy += hoverGrav * dt;
            if (this.vy > 80) this.vy = 80; // Cap fall speed during hover
            // Full air control during hover
            const target = mx * speed;
            if (mx !== 0) this.vx += (target - this.vx) * Math.min(1, CONFIG.ACCEL * 1.5 * dt / speed);
            else this.vx *= Math.max(0, 1 - CONFIG.DECEL * 0.5 * dt / speed);
            // Hover particles
            if (Math.random() < 0.4) {
                Particles.spawn(this.x + this.w / 2, this.y + this.h + 2, 1, c.trailColor, 30, 0.3, 1);
            }
        } else {
            // Normal horizontal
            const target = mx * speed * (this.sliding ? 1.3 : 1);
            if (mx !== 0) this.vx += (target - this.vx) * Math.min(1, CONFIG.ACCEL * dt / speed);
            else this.vx *= Math.max(0, 1 - CONFIG.DECEL * dt / speed);
            if (Math.abs(this.vx) < 4 && mx === 0) this.vx = 0;

            const holdJump = Input.jumpHeld();
            const grav = ((this.vy > 0 || !holdJump) ? CONFIG.FALL_GRAV : CONFIG.GRAVITY) * c.gravMul;
            this.vy += grav * dt;
            if (this.vy > CONFIG.MAX_FALL) this.vy = CONFIG.MAX_FALL;

            // Wall slide
            if (!this.grounded && (this.wallL || this.wallR) && this.vy > 0) {
                this.vy = Math.min(this.vy, CONFIG.WSLIDE);
                Particles.trail(this.wallL ? this.x : this.x + this.w, this.y + this.h / 2, '#4488ff', 1);
                this.wallSlideT += dt;
                if (this.wallSlideT > 0.15) { Audio.wallSlide(); this.wallSlideT = 0; }
            } else { this.wallSlideT = 0; }
        }

        // === COYOTE TIME & JUMP BUFFER ===
        if (this.grounded) this.coyote = CONFIG.COYOTE;
        else this.coyote -= dt;
        if (Input.jumpPressed()) this.jbuf = CONFIG.JBUF;
        else this.jbuf -= dt;

        // === JUMP LOGIC ===
        const jumpForce = CONFIG.JUMP * c.jumpMul;
        if (this.jbuf > 0) {
            if (this.coyote > 0) {
                this.vy = jumpForce;
                this.coyote = 0; this.jbuf = 0; this.grounded = false;
                this.triJump = c.hasTripleJump ? 2 : 1;
                this.onMover = null;
                this.hovering = false;
                Audio.jump();
                Particles.spawn(this.x + this.w / 2, this.y + this.h, 8, c.color, 140, 0.3);
                Camera.shake(3, 0.1);
                this.squashX = 0.7; this.squashY = 1.3;
            } else if (this.wallL || this.wallR) {
                this.vy = CONFIG.WJY * c.wallJumpMul;
                this.vx = (this.wallL ? CONFIG.WJX : -CONFIG.WJX) * c.wallJumpMul;
                this.facingR = this.wallL;
                this.jbuf = 0; this.wallL = false; this.wallR = false;
                this.triJump = c.hasTripleJump ? 2 : 1;
                this.hovering = false;
                Audio.jump();
                Particles.spawn(this.x + this.w / 2, this.y + this.h / 2, 8, '#4488ff', 140, 0.3);
                Camera.shake(3, 0.1);
                this.squashX = 0.65; this.squashY = 1.35;
            } else if (this.triJump > 0 && c.hasDoubleJump) {
                this.vy = jumpForce * 0.82;
                this.jbuf = 0; this.triJump--;
                this.hovering = false;
                if (this.triJump === 0 && c.hasTripleJump) Audio.tripleJump();
                else Audio.dblJump();
                Particles.spawn(this.x + this.w / 2, this.y + this.h, 12, c.trailColor, 160, 0.4, 2);
                Camera.shake(3, 0.1);
                this.squashX = 0.6; this.squashY = 1.4;
            }
        }

        // === DASH ===
        if (c.hasDash && Input.dashPressed() && this.canDash && !this.dashing && this.dashCd <= 0 && !this.pounding) {
            this.dashing = true;
            this.dashT = c.abilityDur;
            this.dashCd = c.abilityCd;
            this.dashDir = this.facingR ? 1 : -1;
            this.canDash = false;
            this.hovering = false;
            Audio.dash();
            Particles.spawn(this.x + this.w / 2, this.y + this.h / 2, 12, c.color, 220, 0.35);
            Camera.shake(4, 0.12);
            Camera.hitstop(0.03);
            this.dashFlashT = 0.08;
            this.squashX = 1.5; this.squashY = 0.6;
            if (callbacks.onDash) callbacks.onDash();
        }

        // === GROUND POUND (BLAZE) ===
        if (c.hasGroundPound && !this.grounded && !this.pounding && Input.downPressed()) {
            this.pounding = true;
            this.vy = 100; this.vx = 0;
            this.hovering = false;
            Audio.fire();
            Camera.hitstop(0.04);
            this.squashX = 0.6; this.squashY = 1.5;
            if (callbacks.onAbility) callbacks.onAbility();
        }

        // === PHASE (PHANTOM) ===
        if (c.hasPhase && Input.abilityPressed() && this.phaseCd <= 0 && !this.phasing) {
            this.phasing = true;
            this.phaseT = c.abilityDur;
            this.phaseCd = c.abilityCd;
            Audio.phase();
            Particles.spawn(this.x + this.w / 2, this.y + this.h / 2, 18, c.color, 170, 0.5);
            Camera.shake(3, 0.1);
        }

        // === HOVER (SPRING) ===
        if (c.hasHover && Input.abilityPressed() && !this.grounded && !this.hovering && this.hoverCd <= 0) {
            this.hovering = true;
            this.hoverT = c.hoverDur || 2.0;
            this.vy = Math.min(this.vy, 50); // Kill downward momentum on hover start
            Audio.phase(); // Reuse phase sound for now
            Particles.spawn(this.x + this.w / 2, this.y + this.h, 10, c.trailColor, 100, 0.4, 2);
            Debug.log('Hover activated! (' + this.hoverT.toFixed(1) + 's)');
        }

        // Reset abilities on ground
        if (this.grounded) {
            this.canDash = true;
            this.triJump = c.hasTripleJump ? 2 : (c.hasDoubleJump ? 1 : 0);
            this.hovering = false;
            this.hoverCd = 0; // Reset hover cooldown on landing
        }

        // === COLLISION ===
        const self = this;
        const landCallback = {
            onLand() {
                const fallIntensity = Math.min(1, Math.abs(self.prevVy) / CONFIG.MAX_FALL);
                Audio.land(fallIntensity);
                self.squashX = 1 + fallIntensity * 0.5;
                self.squashY = 1 - fallIntensity * 0.35;
                self.landingT = 0.15;
                if (fallIntensity > 0.3) {
                    const count = Math.floor(4 + fallIntensity * 12);
                    Particles.spawn(self.x + self.w / 2, self.y + self.h, count, '#8899bb', 60 + fallIntensity * 100, 0.3, 2);
                    if (fallIntensity > 0.7) Camera.shake(2 + fallIntensity * 3, 0.1);
                }
            },
            onPoundLand() {
                self.pounding = false;
                Camera.shake(CONFIG.POUND_SHAKE, 0.3);
                Camera.hitstop(0.08);
                Particles.spawn(self.x + self.w / 2, self.y + self.h, 25, c.color, 250, 0.5, 3);
                for (let i = 0; i < 12; i++) {
                    const angle = (i / 12) * Math.PI * 2;
                    Particles.pool.push({
                        x: self.x + self.w / 2, y: self.y + self.h,
                        vx: Math.cos(angle) * 250, vy: Math.sin(angle) * 100 - 80,
                        life: 0.4, maxLife: 0.4, color: c.color, size: 3
                    });
                }
                Audio.pound();
                self.squashX = 1.8; self.squashY = 0.4;
            }
        };

        landCallback.onCrumble = callbacks.onCrumble;
        Collision.resolveStatic(this, levelPlatforms, dt, landCallback, crumbles);
        Collision.resolveMovers(this, movers, landCallback);

        // === ANIMATION STATE ===
        if (this.dashing) this.state = 'dash';
        else if (this.pounding) this.state = 'pound';
        else if (this.hovering) this.state = 'hover';
        else if (this.sliding) this.state = 'slide';
        else if (!this.grounded) {
            this.state = (this.wallL || this.wallR) ? 'wallslide' : (this.vy < 0 ? 'jump' : 'fall');
        } else this.state = Math.abs(this.vx) > 10 ? 'run' : 'idle';

        // Running particles
        if (this.state === 'run' && this.grounded && Math.random() < 0.25) {
            Particles.trail(this.x + this.w / 2, this.y + this.h, c.trailColor, 1);
        }
        // Momentum trail (stronger when fully ramped)
        if (this.momentumActive && this.state === 'run' && Math.random() < 0.5) {
            Particles.trail(this.x + (this.facingR ? 0 : this.w), this.y + this.h / 2, '#00eeff', 2);
        }
    },

    kill() {
        if (this.dead || this.inv > 0) return false;
        const c = this.char();
        this.dead = true;
        this.deathT = 0.5;
        this.hovering = false;
        this.momentumActive = false;
        this.momentumT = 0;
        Audio.death();
        Camera.shake(10, 0.35);
        Camera.hitstop(0.1);
        Particles.spawn(this.x + this.w / 2, this.y + this.h / 2, 30, CONFIG.HAZARD_COL, 350, 0.6, 3);
        Particles.spawn(this.x + this.w / 2, this.y + this.h / 2, 18, c.color, 220, 0.45, 2);
        for (let i = 0; i < 6; i++) {
            Particles.pool.push({
                x: this.x + Math.random() * this.w,
                y: this.y + Math.random() * this.h,
                vx: (Math.random() - 0.5) * 400,
                vy: -200 - Math.random() * 200,
                life: 0.8, maxLife: 0.8,
                color: c.color, size: 4 + Math.random() * 3
            });
        }
        GhostSystem.onDeath();
        return true;
    },

    // Drawing
    draw(ctx, ox, oy) {
        if (this.dead) return;
        const c = this.char();

        const sw = this.w * this.squashX;
        const sh = (this.sliding ? CONFIG.SLIDE_H : this.h) * this.squashY;
        const breathScale = this.state === 'idle' ? 1 + Math.sin(this.idleBreath) * 0.02 : 1;
        const finalW = sw * breathScale;
        const finalH = sh * breathScale;

        const drawX = this.x - ox - (finalW - this.w) / 2;
        const drawY = (this.sliding)
            ? this.y - oy + CONFIG.PH - CONFIG.SLIDE_H - (finalH - CONFIG.SLIDE_H)
            : this.y - oy - (finalH - this.h);

        // Global effects
        if (this.inv > 0 && Math.floor(this.inv * 10) % 2 === 0) ctx.globalAlpha = 0.35;
        if (this.phasing) { ctx.globalAlpha = 0.4; ctx.shadowBlur = 25; }
        else { ctx.shadowBlur = 18; }
        if (this.dashFlashT > 0) ctx.shadowBlur = 30;

        // Momentum glow
        if (this.momentumActive) {
            ctx.shadowBlur = 25; ctx.shadowColor = '#00ffff';
        } else if (this.adrenalineActive) {
            ctx.shadowBlur = 22; ctx.shadowColor = '#bb44ff';
        } else {
            ctx.shadowColor = c.color;
        }

        ctx.fillStyle = c.color;

        // === AGENT-SPECIFIC GEOMETRY ===

        // DASH: Streamlined Aerodynamic Shape (Parallelogram)
        if (c.role === 'SPEED') {
            const skew = (this.vx / 800) * 15; // Skew based on speed
            ctx.beginPath();
            ctx.moveTo(drawX + skew, drawY);
            ctx.lineTo(drawX + finalW + skew, drawY);
            ctx.lineTo(drawX + finalW - skew, drawY + finalH);
            ctx.lineTo(drawX - skew, drawY + finalH);
            ctx.closePath();
            ctx.fill();

            // Visor Eye
            ctx.fillStyle = '#ccffff'; ctx.shadowBlur = 5; ctx.shadowColor = '#00ffff';
            const ex = this.facingR ? finalW - 12 : 4;
            ctx.fillRect(drawX + ex + skew, drawY + 8, 8, 4);
        }

        // BLAZE: Jagged Flame Core
        else if (c.role === 'POWER') {
            const t = performance.now() / 100;
            ctx.beginPath();
            // Jagged top
            for (let i = 0; i <= finalW; i += 5) {
                const hOff = Math.random() * 6;
                if (i === 0) ctx.moveTo(drawX, drawY + hOff);
                else ctx.lineTo(drawX + i, drawY + hOff);
            }
            ctx.lineTo(drawX + finalW, drawY + finalH);
            ctx.lineTo(drawX, drawY + finalH);
            ctx.closePath();
            ctx.fill();

            // Inner Core (Yellow hot)
            ctx.fillStyle = '#ffaa00';
            ctx.beginPath();
            ctx.arc(drawX + finalW / 2, drawY + finalH / 2 + 5, 8 + Math.sin(t) * 2, 0, Math.PI * 2);
            ctx.fill();

            // Angry Eyes
            ctx.fillStyle = '#0a0a0f';
            const ex = this.facingR ? finalW - 10 : 2;
            ctx.beginPath();
            ctx.moveTo(drawX + ex, drawY + 10);
            ctx.lineTo(drawX + ex + 8, drawY + 12); // Slanted
            ctx.lineTo(drawX + ex + 8, drawY + 16);
            ctx.lineTo(drawX + ex, drawY + 16);
            ctx.fill();
        }

        // PHANTOM: Ghostly Wisp
        else if (c.role === 'STEALTH') {
            const t = performance.now() / 200;
            const floatY = Math.sin(t) * 3;
            // Rounded top, ragged bottom
            ctx.beginPath();
            ctx.arc(drawX + finalW / 2, drawY + 10 + floatY, finalW / 2, Math.PI, 0); // Top dome
            // Ragged bottom
            for (let i = finalW; i >= 0; i -= 5) {
                const wave = Math.sin(i * 0.5 + t * 5) * 4;
                ctx.lineTo(drawX + i, drawY + finalH + wave + floatY);
            }
            ctx.fill();

            // Hollow Eyes
            ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.8;
            const ex = this.facingR ? finalW - 10 : 4;
            ctx.beginPath(); ctx.arc(drawX + ex + 2, drawY + 12 + floatY, 3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(drawX + ex + 8, drawY + 12 + floatY, 3, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;

            // Pulse ring
            if (!this.phasing) {
                ctx.strokeStyle = c.color; ctx.lineWidth = 1; ctx.globalAlpha = 0.3;
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
        }

        // SPRING: Coil / Jumper
        else if (c.role === 'JUMP') {
            // Draw as stacked segments (coil)
            const segments = 4;
            const segH = finalH / segments;
            for (let i = 0; i < segments; i++) {
                // Compress logic: bottom segments squish more?
                // Just draw rounded rects
                ctx.beginPath();
                ctx.roundRect(drawX, drawY + i * segH + (i > 0 ? 2 : 0), finalW, segH - 2, 4);
                ctx.fill();
            }

            // Goggles
            ctx.fillStyle = '#333';
            const ex = this.facingR ? finalW - 12 : 4;
            ctx.fillRect(drawX + ex, drawY + 8, 10, 6);
            ctx.fillStyle = '#00ff00'; // Lens
            ctx.fillRect(drawX + ex + 2, drawY + 9, 3, 4);
            ctx.fillRect(drawX + ex + 6, drawY + 9, 3, 4);
        }

        // DEFAULT (Backup)
        else {
            if (this.sliding) {
                ctx.fillRect(drawX, drawY, finalW + 10, finalH);
            } else {
                ctx.fillRect(drawX, drawY, finalW, finalH);
                // Eyes
                ctx.fillStyle = '#0a0a0f'; ctx.shadowBlur = 0;
                const exScale = finalW / this.w;
                const ex = this.facingR ? finalW - 9 * exScale : 3 * exScale;
                const eyeY = drawY + 9 * (finalH / this.h);
                ctx.fillRect(drawX + ex, eyeY, 4, 5);
                ctx.fillRect(drawX + ex + 7, eyeY, 4, 5);
            }
        }

        ctx.shadowBlur = 0; ctx.globalAlpha = 1;

        // Dash afterimages
        if (this.dashing) {
            for (let i = 1; i <= 3; i++) {
                ctx.globalAlpha = 0.35 / i; ctx.fillStyle = c.color;
                // Re-draw generic shape for speed blur efficiency
                ctx.fillRect(drawX - this.dashDir * 14 * i, drawY, finalW, finalH);
            }
            ctx.globalAlpha = 1;
        }

        // Hover glow (SPRING)
        if (this.hovering) {
            ctx.globalAlpha = 0.2; ctx.fillStyle = c.trailColor;
            ctx.shadowBlur = 15; ctx.shadowColor = c.trailColor;
            ctx.fillRect(drawX - 3, drawY + finalH - 5, finalW + 6, 8);
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }

        // BLAZE flame
        if (c.bodyExtra === 'flame' && !this.sliding) {
            // Already handled by geometry, but add extra particles?
            // Existing particle logic handles it.
        }

        // BLAZE heat aura ring
        if (c.passive === 'heatAura' && !this.sliding) {
            const pulse = 0.05 + Math.sin(performance.now() / 400) * 0.03;
            ctx.globalAlpha = pulse;
            ctx.strokeStyle = '#ff4400'; ctx.lineWidth = 1;
            ctx.shadowBlur = 8; ctx.shadowColor = '#ff6600';
            ctx.beginPath();
            ctx.arc(drawX + finalW / 2, drawY + finalH / 2, c.heatRadius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }

        // PHANTOM aura
        if (c.bodyExtra === 'aura' && !this.sliding) {
            const pulse = 0.08 + Math.sin(performance.now() / 300) * 0.04;
            ctx.globalAlpha = pulse + (this.phasing ? 0.2 : 0) + (this.adrenalineActive ? 0.08 : 0);
            ctx.fillStyle = c.color;
            ctx.shadowBlur = 12; ctx.shadowColor = c.color;
            // Draw aura as rect
            ctx.fillRect(drawX - 4, drawY - 4, finalW + 8, finalH + 8);
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }

        // Momentum speed lines on player
        if (this.momentumActive) {
            ctx.globalAlpha = 0.2;
            ctx.strokeStyle = '#00eeff'; ctx.lineWidth = 1;
            for (let i = 0; i < 3; i++) {
                const ly = drawY + 8 + i * 10;
                const dir = this.facingR ? -1 : 1;
                ctx.beginPath();
                ctx.moveTo(drawX + (this.facingR ? 0 : finalW), ly);
                ctx.lineTo(drawX + (this.facingR ? 0 : finalW) + dir * (15 + Math.random() * 20), ly);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }
    },

    get centerX() { return this.x + this.w / 2; },
    get centerY() { return this.y + this.h / 2; },
    get isInvincible() { return this.inv > 0; }
};
