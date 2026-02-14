// ===== REWIND RUNNER v8 — Game Orchestrator (Full Tactical) =====
(function () {
    'use strict';

    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
    resize();
    addEventListener('resize', resize);

    // ==================== GAME STATE ====================
    let gameState = 'menu';
    let curLvl = 0, lvlTime = 0, totalTime = 0;
    let deaths = 0, totalDeaths = 0;
    let score = 0, combo = 0, comboT = 0, maxCombo = 0;
    let totalOrbs = 0, collectedOrbs = 0;
    let levelOrbs = [], movers = [];
    let trAlpha = 0, trDir = 0, tipT = 0;
    let slowMo = 1, dt = 0, rawDt = 0, lastT = 0;
    let charSelectIdx = 0;
    let nearMissCooldown = 0;

    // New element state
    let crumbles = [];          // Crumbling platforms
    let winds = [];             // Wind zones
    let fireWalls = [];         // Fire walls (BLAZE immune)
    let checkpoints = [];       // Checkpoint positions
    let activeCheckpoint = -1;  // Index of last checkpoint reached
    let traps = [];             // Spikes disguised as platforms
    let mimics = [];            // Fake orbs
    let invisible = [];         // Platforms only visible when close

    // ==================== LEVEL LOADING ====================
    function loadLevel(idx) {
        if (idx >= LEVELS.length) { gameState = 'victory'; return; }
        curLvl = idx;
        const lv = LEVELS[idx];
        Player.reset(lv.spawn[0], lv.spawn[1]);
        GhostSystem.resetLevel();
        Particles.clear();
        Camera.reset();
        deaths = 0; lvlTime = 0; tipT = 5;
        combo = 0; comboT = 0; collectedOrbs = 0;
        nearMissCooldown = 0;
        activeCheckpoint = -1;

        levelOrbs = lv.orbs ? lv.orbs.map(o => ({
            x: o[0], y: o[1], collected: false, t: Math.random() * 6
        })) : [];
        totalOrbs = levelOrbs.length;

        movers = lv.movers ? lv.movers.map(m => ({
            ox: m[0], oy: m[1], w: m[2], h: m[3],
            dx: m[4], dy: m[5], spd: m[6],
            t: 0, x: m[0], y: m[1], px: m[0], py: m[1]
        })) : [];

        // Initialize crumbling platforms
        crumbles = lv.crumbles ? lv.crumbles.map(c => ({
            x: c[0], y: c[1], w: c[2], h: c[3],
            touchT: 0, collapsed: false, respawnT: 0, shaking: false
        })) : [];

        // Initialize wind zones
        winds = lv.winds ? lv.winds.map(w => ({
            x: w[0], y: w[1], w: w[2], h: w[3],
            dx: w[4] || 0, dy: w[5] || 0
        })) : [];

        // Fire walls (array of [x, y, w, h])
        fireWalls = lv.fireWalls || [];

        // Checkpoints (array of [x, y, w, h])
        checkpoints = lv.checkpoints || [];

        // Traps, Mimics, Invisible
        traps = lv.traps || [];
        mimics = lv.mimics ? lv.mimics.map(m => ({ x: m[0], y: m[1], triggered: false })) : [];
        invisible = lv.invisible || [];

        Camera.snapTo(lv.spawn[0], lv.spawn[1], canvas.width, canvas.height);
        trAlpha = 1; trDir = -1;
        Debug.log('Loaded level ' + (idx + 1) + ': ' + lv.name);
    }

    function getSpawnPoint() {
        const lv = LEVELS[curLvl];
        if (activeCheckpoint >= 0 && checkpoints[activeCheckpoint]) {
            const cp = checkpoints[activeCheckpoint];
            return [cp[0], cp[1] - CONFIG.PH - 5];
        }
        return [lv.spawn[0], lv.spawn[1]];
    }

    function addCombo(n) {
        combo += n;
        comboT = CONFIG.COMBO_DURATION;
        maxCombo = Math.max(maxCombo, combo);
        if (combo > 2) Audio.combo();
    }

    function resetMovers() {
        const lv = LEVELS[curLvl];
        movers = lv.movers ? lv.movers.map(m => ({
            ox: m[0], oy: m[1], w: m[2], h: m[3],
            dx: m[4], dy: m[5], spd: m[6],
            t: 0, x: m[0], y: m[1], px: m[0], py: m[1]
        })) : [];
    }

    // ==================== MAIN UPDATE ====================
    function update() {
        const lv = LEVELS[curLvl];
        const c = Player.char();
        if (!lv) return;

        // Update movers
        for (const m of movers) {
            m.px = m.x; m.py = m.y;
            m.t += dt * m.spd;
            m.x = m.ox + Math.sin(m.t) * m.dx;
            m.y = m.oy + Math.sin(m.t) * m.dy;
        }

        // Update crumbling platforms
        for (const cr of crumbles) {
            if (cr.collapsed) {
                cr.respawnT -= dt;
                if (cr.respawnT <= 0) {
                    cr.collapsed = false;
                    cr.touchT = 0;
                    cr.shaking = false;
                }
            } else {
                // Decay touch timer if player isn't on it
                if (!cr.shaking) cr.touchT = Math.max(0, cr.touchT - dt * 2);
                cr.shaking = false; // Reset each frame; collision sets it
            }
        }

        // Transitions
        if (trDir !== 0) {
            trAlpha += trDir * dt * 2.5;
            if (trAlpha <= 0) { trAlpha = 0; trDir = 0; }
            if (trAlpha >= 1 && trDir > 0) { loadLevel(curLvl + 1); return; }
        }

        if (tipT > 0) tipT -= dt;
        if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
        if (nearMissCooldown > 0) nearMissCooldown -= dt;
        slowMo += (1 - slowMo) * 4 * dt;

        // === DEATH STATE ===
        if (Player.dead) {
            Player.deathT -= dt;
            if (Player.deathT <= 0) {
                Player.dead = false;
                const sp = getSpawnPoint();
                Player.reset(sp[0], sp[1]);
                GhostSystem.spawnAll();
                resetMovers();
                // Don't reset orbs that were already collected before checkpoint
                // But do reset uncollected orbs to their original state
                Debug.log('Respawned (death #' + deaths + ')');
            }
            Particles.update(dt);
            Camera.update(Player.x, Player.y, rawDt, canvas.width, canvas.height);
            return;
        }

        lvlTime += dt; totalTime += dt;

        // === PASSIVE: PHANTOM Adrenaline ===
        if (c.passive === 'adrenaline') {
            const wasActive = Player.adrenalineActive;
            Player.adrenalineActive = GhostSystem.anyGhostNear(
                Player.centerX, Player.centerY, c.adrenalineRadius
            );
            if (Player.adrenalineActive && !wasActive) {
                Debug.log('⚡ Adrenaline ACTIVE! Speed +' + Math.round((c.adrenalineBoost - 1) * 100) + '%');
            }
        } else {
            Player.adrenalineActive = false;
        }

        // === PLAYER UPDATE ===
        // Note: Invisible platforms are passed as regular platforms to Player.update
        // We concatenate invisible platforms to lv.platforms for collision logic
        const allPlatforms = lv.platforms.concat(invisible || []);

        Player.update(dt, allPlatforms, movers, {
            onDash: () => addCombo(1),
            onAbility: () => addCombo(1),
            onCrumble: (cr) => {
                Camera.shake(3, 0.1);
                Audio.land(0.5);
                Particles.spawn(cr.x + cr.w / 2, cr.y + cr.h, 12, CONFIG.CRUMBLE_GLOW, 120, 0.3, 2);
                Debug.log('Platform crumbled!');
            }
        }, crumbles);

        GhostSystem.recordFrame(Player);

        // === TRAPS ===
        if (!Player.dead && !Player.isInvincible) {
            Collision.resolveTraps(Player, traps, {
                onTrap: (t) => {
                    if (Player.kill()) {
                        deaths++; totalDeaths++;
                        combo = 0; comboT = 0;
                        Renderer.flash(CONFIG.HAZARD_COL, 0.35);
                        Debug.log('☠ IT\'S A TRAP!');
                    }
                }
            });
        }

        // === MIMICS ===
        if (!Player.dead) {
            Collision.resolveMimics(Player, mimics, {
                onMimic: (m) => {
                    Camera.shake(8, 0.2);
                    Audio.death(); // Or a specific damage sound
                    Particles.spawn(m.x, m.y, 20, '#ff0000', 300, 0.5, 3);
                    Renderer.flash('#ff0000', 0.2);
                    // Knockback or Kill? Let's kill for now as they are hurdles
                    if (!Player.isInvincible) {
                        if (Player.kill()) {
                            deaths++; totalDeaths++;
                            combo = 0; comboT = 0;
                            Debug.log('☠ Mimic bit you!');
                        }
                    }
                }
            });
        }

        // === WIND ZONES ===
        for (const wz of winds) {
            const pBox = { x: Player.x, y: Player.y, w: Player.w, h: Player.h };
            const wBox = { x: wz.x, y: wz.y, w: wz.w, h: wz.h };
            if (Collision.aabb(pBox, wBox)) {
                let windResist = 1.0;
                // SPRING hover resists wind
                if (Player.hovering) windResist = 0.3;
                // Dashing resists wind
                if (Player.dashing) windResist = 0.2;
                // Phasing partially resists
                if (Player.phasing) windResist = 0.5;

                Player.vx += wz.dx * windResist * dt;
                Player.vy += wz.dy * windResist * dt;

                // Wind particles on player
                if (Math.random() < 0.3) {
                    Particles.trail(Player.centerX, Player.centerY, 'rgba(100,200,255,0.5)', 1);
                }
            }
        }

        // === FIRE WALL COLLISION ===
        const isInv = Player.isInvincible;
        for (const fw of fireWalls) {
            const pBox = { x: Player.x, y: Player.y, w: Player.w, h: Player.h };
            const fwRect = Collision.toRect(fw);

            if (Collision.aabb(pBox, fwRect)) {
                if (c.hasFireTrail || c.passive === 'heatAura') {
                    // BLAZE walks through fire walls! Visual feedback
                    if (Math.random() < 0.4) {
                        Particles.spawn(Player.centerX, Player.centerY, 2, '#ffaa00', 60, 0.2, 1);
                    }
                } else if (Player.phasing) {
                    // PHANTOM phases through fire walls
                    if (Math.random() < 0.3) {
                        Particles.trail(Player.centerX, Player.centerY, c.color, 1);
                    }
                } else if (!isInv) {
                    // Other agents take damage from fire walls!
                    if (Player.kill()) {
                        deaths++; totalDeaths++;
                        combo = 0; comboT = 0;
                        Renderer.flash(CONFIG.FIRE_WALL_COL, 0.35);
                        Debug.log('🔥 Burned by fire wall!');
                    }
                }
            }
        }

        // === CHECKPOINT UPDATES ===
        for (let i = 0; i < checkpoints.length; i++) {
            const cp = checkpoints[i];
            const cpRect = { x: cp[0] - 10, y: cp[1], w: cp[2] + 20, h: cp[3] };
            const pBox = { x: Player.x, y: Player.y, w: Player.w, h: Player.h };
            if (Collision.aabb(pBox, cpRect) && activeCheckpoint < i) {
                activeCheckpoint = i;
                Audio.orb();
                Particles.spawn(cp[0] + cp[2] / 2, cp[1] + cp[3] / 2, 15, CONFIG.CHECKPOINT_COL, 150, 0.4, 2);
                Camera.shake(3, 0.1);
                Debug.log('✓ Checkpoint ' + (i + 1) + ' reached!');
            }
        }

        // === BOUNCES ===
        if (lv.bounces) for (const b of lv.bounces) {
            if (Player.vy > 0 && Collision.aabb(
                { x: Player.x, y: Player.y, w: Player.w, h: Player.h },
                Collision.toRect(b)
            )) {
                Player.vy = -(b[4] || 700) * c.bounceMul;
                Player.grounded = false;
                Player.triJump = c.hasTripleJump ? 2 : 1;
                Player.canDash = true;
                Player.onMover = null;
                Player.hovering = false;
                Audio.bounce();
                Camera.shake(6, 0.18);
                Camera.hitstop(0.03);
                Player.squashX = 0.6; Player.squashY = 1.4;
                Particles.spawn(b[0] + b[2] / 2, b[1], 14, CONFIG.BOUNCE_COL, 180, 0.4, 3);
                addCombo(1);
            }
        }

        // === ORB COLLECTION ===
        for (const o of levelOrbs) {
            if (o.collected) continue;
            o.t += dt * 3;
            if (Math.hypot(Player.centerX - o.x, Player.centerY - o.y) < 28) {
                o.collected = true;
                collectedOrbs++;
                score += CONFIG.ORB_SCORE * (combo + 1);
                Audio.orb();
                Particles.spawn(o.x, o.y, 18, CONFIG.ORB_COL, 180, 0.5, 3);
                Camera.shake(3, 0.08);
                Renderer.flash(CONFIG.ORB_COL, 0.08);
                addCombo(2);
            }
        }

        // === GHOST UPDATE (with BLAZE heat aura) ===
        const heatRadius = (c.passive === 'heatAura') ? c.heatRadius : 0;
        const heatSlow = (c.passive === 'heatAura') ? c.heatSlow : 1;
        GhostSystem.update(dt, Player.centerX, Player.centerY, heatRadius, heatSlow);

        if (c.passive === 'heatAura') {
            Player.heatAuraActive = GhostSystem.activeGhosts.some(g => g.slowed);
        }

        for (const g of GhostSystem.activeGhosts) {
            if (g.done || !g.alive) continue;
            const gBox = { x: g.x, y: g.y, w: CONFIG.PW, h: g.h };
            const pBox = { x: Player.x, y: Player.y, w: Player.w, h: Player.h };

            // Fire dash kills ghosts
            if (Player.dashing && c.hasFireTrail && Collision.aabb(pBox, gBox)) {
                GhostSystem.killGhost(g);
                score += CONFIG.GHOST_KILL_SCORE;
                addCombo(3);
                Camera.shake(6, 0.2);
                Camera.hitstop(0.06);
                Audio.ghostKill();
                Renderer.flash(c.color, 0.12);
                Debug.log('🔥 Ghost killed (fire dash)! +' + CONFIG.GHOST_KILL_SCORE);
                continue;
            }

            // Ground pound kills ghosts
            if (Player.pounding && c.hasGroundPound) {
                const poundBox = { x: Player.x - 20, y: Player.y, w: Player.w + 40, h: Player.h + 15 };
                if (Collision.aabb(poundBox, gBox)) {
                    GhostSystem.killGhost(g);
                    score += CONFIG.GHOST_KILL_SCORE;
                    addCombo(3);
                    Camera.hitstop(0.07);
                    Audio.ghostKill();
                    Renderer.flash(c.color, 0.1);
                    Debug.log('💥 Ghost killed (ground pound)!');
                    continue;
                }
            }

            // Ghost kills player
            if (!Player.dead && !Player.dashing && !isInv && !Player.phasing) {
                const s = 4;
                if (Collision.aabb(
                    Collision.shrink(pBox, s),
                    Collision.shrink(gBox, s)
                )) {
                    if (Player.kill()) {
                        deaths++; totalDeaths++;
                        combo = 0; comboT = 0;
                        Renderer.flash(CONFIG.HAZARD_COL, 0.35);
                        Debug.log('☠ Killed by ghost! Deaths: ' + deaths);
                    }
                }
            }

            // Near-miss
            if (!Player.dead && !isInv && !Player.phasing && nearMissCooldown <= 0) {
                const dist = Math.hypot(Player.centerX - (g.x + CONFIG.PW / 2), Player.centerY - (g.y + g.h / 2));
                if (dist < 45 && dist > 18) {
                    slowMo = 0.4;
                    addCombo(1);
                    Audio.nearMiss();
                    nearMissCooldown = 0.3;
                }
            }
        }

        // === HAZARD COLLISION ===
        if (!isInv && lv.hazards) {
            const s = 3;
            for (const h of lv.hazards) {
                if (Collision.aabb(
                    Collision.shrink({ x: Player.x, y: Player.y, w: Player.w, h: Player.h }, s),
                    Collision.toRect(h)
                )) {
                    if (Player.kill()) {
                        deaths++; totalDeaths++;
                        combo = 0; comboT = 0;
                        Renderer.flash(CONFIG.HAZARD_COL, 0.35);
                        Debug.log('Killed by hazard!');
                    }
                    break;
                }
            }
        }

        // === DEATH PIT ===
        if (Player.y > lv.deathY) {
            if (Player.kill()) {
                deaths++; totalDeaths++;
                combo = 0; comboT = 0;
                Renderer.flash('#ffffff', 0.2);
                Debug.log('Fell into pit!');
            }
        }

        // === GOAL ===
        if (lv.goal && Collision.aabb(
            { x: Player.x, y: Player.y, w: Player.w, h: Player.h },
            Collision.toRect(lv.goal)
        )) {
            gameState = 'levelComplete';
            Audio.goal();
            score += Math.max(0, Math.floor((1000 - lvlTime * 10) * (combo + 1)));
            if (deaths === 0) score += CONFIG.PERFECT_BONUS;
            Particles.spawn(lv.goal[0] + lv.goal[2] / 2, lv.goal[1] + lv.goal[3] / 2, 40, CONFIG.GOAL_COL, 300, 0.7, 4);
            Particles.spawn(lv.goal[0] + lv.goal[2] / 2, lv.goal[1] + lv.goal[3] / 2, 20, '#ffffff', 200, 0.5, 2);
            Camera.shake(10, 0.35);
            Renderer.flash(CONFIG.GOAL_COL, 0.25);
            Debug.log('Level ' + (curLvl + 1) + ' complete! Score: ' + score);
        }

        Particles.update(dt);
        Camera.update(Player.centerX, Player.centerY, rawDt, canvas.width, canvas.height);
    }

    // ==================== MAIN RENDER ====================
    function render() {
        const ox = Camera.offsetX, oy = Camera.offsetY;
        const w = canvas.width, h = canvas.height;

        Renderer.drawBackground(ctx, w, h, Camera.x, Camera.y);
        Renderer.drawLevel(ctx, LEVELS[curLvl], movers, levelOrbs, ox, oy,
            crumbles, winds, fireWalls, checkpoints, activeCheckpoint, Player);
        GhostSystem.draw(ctx, ox, oy);
        Player.draw(ctx, ox, oy);
        Particles.draw(ctx, ox, oy);

        Renderer.drawSpeedLines(ctx, w, h, Player);
        Renderer.drawVignette(ctx, w, h);
        Renderer.drawTransition(ctx, w, h, trAlpha);

        UI.drawHUD(ctx, w, h, {
            level: LEVELS[curLvl], levelIdx: curLvl,
            charData: Player.char(), lvlTime, deaths, score, combo, comboT,
            collectedOrbs, totalOrbs,
            ghostCount: GhostSystem.count, player: Player,
            checkpoint: activeCheckpoint >= 0
        });
        UI.drawTip(ctx, w, h, LEVELS[curLvl]?.tip, tipT, Player.char().color);
        Renderer.drawTransition(ctx, w, h, trAlpha);
        Debug.draw(ctx, w, h, Player, movers, levelOrbs, LEVELS[curLvl], ox, oy);
    }

    // ==================== GAME LOOP ====================
    function gameLoop(time) {
        rawDt = Math.min((time - lastT) / 1000, 0.05);
        lastT = time;

        if (Camera.isFrozen) {
            Camera.hitstopTimer -= rawDt;
            if (gameState === 'playing') render();
            Input.endFrame();
            requestAnimationFrame(gameLoop);
            return;
        }

        dt = rawDt * slowMo;
        Debug.recordFrame(dt);

        const w = canvas.width, h = canvas.height;
        if (Input.debugPressed()) Debug.toggle();

        if (gameState === 'menu') {
            UI.drawMenu(ctx, w, h, rawDt);
            if (Input.enterPressed()) {
                Audio.init();
                gameState = 'charSelect';
                charSelectIdx = selectedChar || 0;
                UI.initMenuParticles(w, h);
            }
        }
        else if (gameState === 'charSelect') {
            UI.drawCharSelect(ctx, w, h, charSelectIdx);
            if (Input.pressed('ArrowLeft') || Input.pressed('KeyA')) {
                charSelectIdx = (charSelectIdx - 1 + CHARACTERS.length) % CHARACTERS.length;
                Audio.tone(Audio.vary(400, 30), 0.06, 'sine', 0.04);
            }
            if (Input.pressed('ArrowRight') || Input.pressed('KeyD')) {
                charSelectIdx = (charSelectIdx + 1) % CHARACTERS.length;
                Audio.tone(Audio.vary(500, 30), 0.06, 'sine', 0.04);
            }
            if (Input.enterPressed()) {
                selectedChar = charSelectIdx;
                gameState = 'playing';
                totalTime = 0; totalDeaths = 0; score = 0; maxCombo = 0;
                loadLevel(0);
                Audio.tone(600, 0.1, 'square', 0.06, 200);
                Debug.log('Game started with ' + Player.char().name + ' [' + Player.char().role + ']');
            }
        }
        else if (gameState === 'playing') {
            if (Input.resetPressed()) {
                GhostSystem.clearAll();
                lvlTime += 3;
                Audio.death();
                Renderer.flash('#ff4444', 0.15);
                Debug.log('Ghosts cleared (R key penalty: +3s)');
            }
            update();
            render();
        }
        else if (gameState === 'levelComplete') {
            Particles.update(rawDt);
            const ox = Camera.x, oy = Camera.y;
            Renderer.drawBackground(ctx, w, h, Camera.x, Camera.y);
            Renderer.drawLevel(ctx, LEVELS[curLvl], movers, levelOrbs, ox, oy,
                crumbles, winds, fireWalls, checkpoints, activeCheckpoint);
            GhostSystem.draw(ctx, ox, oy);
            Player.draw(ctx, ox, oy);
            Particles.draw(ctx, ox, oy);
            Renderer.drawVignette(ctx, w, h);
            Renderer.drawFlash(ctx, w, h, rawDt);
            UI.drawLevelComplete(ctx, w, h, {
                charName: Player.char().name, charColor: Player.char().color,
                time: lvlTime, ghosts: GhostSystem.count,
                orbs: collectedOrbs, totalOrbs, maxCombo, score,
                isLast: curLvl >= LEVELS.length - 1
            });
            if (Input.enterPressed() || Input.spacePressed()) {
                if (curLvl >= LEVELS.length - 1) gameState = 'victory';
                else { loadLevel(curLvl + 1); gameState = 'playing'; }
            }
        }
        else if (gameState === 'victory') {
            UI.drawVictory(ctx, w, h, rawDt, {
                charName: Player.char().name, charColor: Player.char().color,
                totalTime, totalDeaths, score
            });
            if (Input.enterPressed() || Input.spacePressed()) {
                gameState = 'menu';
                UI.initMenuParticles(w, h);
            }
        }

        Input.endFrame();
        requestAnimationFrame(gameLoop);
    }

    // ==================== BOOT ====================
    window.addEventListener('load', () => {
        document.getElementById('loading').style.opacity = '0';
        setTimeout(() => document.getElementById('loading').style.display = 'none', 500);
        UI.initMenuParticles(canvas.width, canvas.height);
        lastT = performance.now();
        Debug.log('REWIND RUNNER v8 — Tactical Engine Ready');
        requestAnimationFrame(gameLoop);
    });

})();
