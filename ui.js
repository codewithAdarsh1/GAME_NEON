// ===== REWIND RUNNER — UI System (Tactical) =====
const UI = {
    menuParticles: [],

    initMenuParticles(w, h) {
        this.menuParticles = [];
        for (let i = 0; i < 50; i++) this.menuParticles.push({
            x: Math.random() * w, y: Math.random() * h,
            vx: (Math.random() - 0.5) * 25, vy: -Math.random() * 35 - 8,
            s: Math.random() * 3 + 1,
            color: Math.random() > 0.7 ? '#ff00ff' : '#00ffff'
        });
    },

    updateMenuParticles(dt, w, h) {
        for (const p of this.menuParticles) {
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
            if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        }
    },

    drawMenuParticles(ctx) {
        for (const p of this.menuParticles) {
            ctx.globalAlpha = 0.25; ctx.fillStyle = p.color;
            ctx.shadowBlur = 8; ctx.shadowColor = p.color;
            ctx.fillRect(p.x, p.y, p.s, p.s);
        }
        ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    },

    drawGrid(ctx, w, h) {
        ctx.strokeStyle = 'rgba(0,255,255,0.04)'; ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    },

    fmtTime(t) {
        const m = Math.floor(t / 60), s = Math.floor(t % 60), ms = Math.floor((t % 1) * 100);
        return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + '.' + (ms < 10 ? '0' : '') + ms;
    },

    pulseAlpha() { return 0.4 + 0.6 * Math.sin(performance.now() / 400); },

    // ========== SCREENS ==========

    drawMenu(ctx, w, h, dt) {
        ctx.fillStyle = CONFIG.BG; ctx.fillRect(0, 0, w, h);
        this.updateMenuParticles(dt, w, h);
        this.drawMenuParticles(ctx);
        this.drawGrid(ctx, w, h);

        const cy = h / 2;
        ctx.textAlign = 'center';
        ctx.shadowBlur = 40; ctx.shadowColor = '#00ffff';
        ctx.font = 'bold 68px Orbitron'; ctx.fillStyle = '#00ffff';
        ctx.fillText('REWIND', w / 2, cy - 65);
        ctx.fillStyle = '#fff';
        ctx.fillText('RUNNER', w / 2, cy + 15);
        ctx.shadowBlur = 10; ctx.font = '16px Orbitron';
        ctx.fillStyle = '#ff00ff'; ctx.shadowColor = '#ff00ff';
        ctx.fillText('Every death becomes an obstacle.', w / 2, cy + 60);
        ctx.font = '13px Orbitron'; ctx.fillStyle = '#8af'; ctx.shadowColor = '#8af';
        ctx.fillText('4 Tactical Agents ✦ Unique Passives ✦ Strategic Maps', w / 2, cy + 85);
        ctx.globalAlpha = this.pulseAlpha();
        ctx.shadowBlur = 20; ctx.shadowColor = '#00ff00';
        ctx.font = 'bold 22px Orbitron'; ctx.fillStyle = '#00ff00';
        ctx.fillText('[ PRESS ENTER ]', w / 2, cy + 140);
        ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        ctx.font = '12px Orbitron'; ctx.fillStyle = '#445';
        ctx.fillText('WASD/Arrows — Move | SPACE — Jump | SHIFT — Dash | E — Ability', w / 2, h - 25);
        ctx.textAlign = 'left';
    },

    drawCharSelect(ctx, w, h, charIdx) {
        ctx.fillStyle = CONFIG.BG; ctx.fillRect(0, 0, w, h);
        this.drawGrid(ctx, w, h);
        ctx.textAlign = 'center';
        ctx.shadowBlur = 20; ctx.shadowColor = '#00ffff';
        ctx.font = 'bold 36px Orbitron'; ctx.fillStyle = '#fff';
        ctx.fillText('CHOOSE YOUR AGENT', w / 2, 55);
        ctx.shadowBlur = 0;

        const cw = 240, ch = 370, gap = 20;
        const total = CHARACTERS.length;
        const startX = (w - (total * cw + (total - 1) * gap)) / 2;

        for (let i = 0; i < total; i++) {
            const c = CHARACTERS[i];
            const x = startX + i * (cw + gap), y = 80;
            const sel = i === charIdx;

            // Card
            ctx.strokeStyle = sel ? c.color : '#333'; ctx.lineWidth = sel ? 3 : 1;
            ctx.shadowBlur = sel ? 15 : 0; ctx.shadowColor = c.color;
            ctx.strokeRect(x, y, cw, ch);
            ctx.fillStyle = sel ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.3)';
            ctx.fillRect(x, y, cw, ch);
            ctx.shadowBlur = 0;

            // Role badge
            ctx.font = '8px Orbitron'; ctx.fillStyle = sel ? c.color : '#666';
            ctx.fillText(c.role, x + cw / 2, y + 14);

            // Character preview
            const px = x + cw / 2 - 13, py = y + 22;
            ctx.shadowBlur = sel ? 18 : 8; ctx.shadowColor = c.color;
            ctx.fillStyle = c.color;
            ctx.fillRect(px, py, CONFIG.PW, CONFIG.PH);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#0a0a0f';
            ctx.fillRect(px + CONFIG.PW - 9, py + 9, 4, 5);
            ctx.fillRect(px + CONFIG.PW - 9 + 7, py + 9, 4, 5);

            if (c.bodyExtra === 'flame') {
                ctx.fillStyle = '#ff4400'; ctx.beginPath();
                ctx.moveTo(px + 4, py); ctx.lineTo(px + CONFIG.PW - 4, py);
                ctx.lineTo(px + CONFIG.PW / 2, py - 8); ctx.fill();
            }

            // Name + subtitle
            ctx.font = 'bold 15px Orbitron'; ctx.fillStyle = c.color;
            ctx.fillText(c.name, x + cw / 2, py + CONFIG.PH + 22);
            ctx.font = '10px Orbitron'; ctx.fillStyle = '#aaa';
            ctx.fillText(c.subtitle, x + cw / 2, py + CONFIG.PH + 38);

            // Stat bars
            const barY = py + CONFIG.PH + 48;
            this.drawStatBar(ctx, x + 20, barY, cw - 40, 'SPD', c.speedMul, c.color);
            this.drawStatBar(ctx, x + 20, barY + 18, cw - 40, 'JMP', c.jumpMul * (c.hasTripleJump ? 1.3 : c.hasDoubleJump ? 1.1 : 0.8), c.color);
            this.drawStatBar(ctx, x + 20, barY + 36, cw - 40, 'PWR', c.hasDash ? (c.hasFireTrail ? 1.4 : 1.0) : (c.hasPhase ? 1.2 : 0.7), c.color);

            // Passive ability highlight
            ctx.font = '9px Orbitron';
            ctx.fillStyle = sel ? c.color : '#777';
            ctx.shadowBlur = sel ? 5 : 0; ctx.shadowColor = c.color;
            ctx.fillText('⚡ ' + (c.passiveName || ''), x + cw / 2, barY + 58);
            ctx.shadowBlur = 0;
            ctx.font = '8px Orbitron'; ctx.fillStyle = '#888';
            ctx.fillText(c.passiveDesc || '', x + cw / 2, barY + 72);

            // Skills list
            ctx.font = '8px Orbitron'; ctx.fillStyle = '#777';
            for (let j = 0; j < c.skills.length; j++) {
                ctx.fillText(c.skills[j], x + cw / 2, barY + 90 + j * 13);
            }

            if (sel) {
                ctx.font = '10px Orbitron'; ctx.fillStyle = c.color;
                ctx.fillText('▼ SELECTED ▼', x + cw / 2, y + ch - 8);
            }
        }

        ctx.globalAlpha = this.pulseAlpha();
        ctx.font = 'bold 18px Orbitron'; ctx.fillStyle = CONFIG.GOAL_COL;
        ctx.shadowBlur = 10; ctx.shadowColor = CONFIG.GOAL_COL;
        ctx.fillText('← → SELECT  |  ENTER TO PLAY', w / 2, 80 + ch + 40);
        ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        ctx.textAlign = 'left';
    },

    drawStatBar(ctx, x, y, w, label, value, color) {
        value = Math.min(1.5, Math.max(0, value));
        ctx.font = '8px Orbitron'; ctx.textAlign = 'left';
        ctx.fillStyle = '#666'; ctx.fillText(label, x, y + 6);
        ctx.fillStyle = '#1a1a2e'; ctx.fillRect(x + 28, y, w - 28, 8);
        ctx.fillStyle = color; ctx.fillRect(x + 28, y, (w - 28) * (value / 1.5), 8);
        ctx.textAlign = 'center';
    },

    drawHUD(ctx, w, h, gameData) {
        const { level, levelIdx, charData, lvlTime, deaths, score, combo, comboT,
            collectedOrbs, totalOrbs, ghostCount, player } = gameData;
        if (!level) return;

        ctx.font = 'bold 15px Orbitron'; ctx.textAlign = 'left';
        ctx.shadowBlur = 8; ctx.shadowColor = charData.color;
        ctx.fillStyle = charData.color;
        ctx.fillText('LVL ' + (levelIdx + 1) + ' — ' + level.name, 20, 32);

        // Character name + role
        ctx.font = '12px Orbitron'; ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff';
        ctx.fillText(charData.name, 20, 52);
        ctx.font = '9px Orbitron'; ctx.fillStyle = '#666';
        ctx.fillText(charData.role, 80, 52);
        ctx.shadowBlur = 0;

        ctx.font = '12px Orbitron';
        ctx.fillStyle = '#888'; ctx.fillText(this.fmtTime(lvlTime), 20, 70);
        ctx.fillStyle = CONFIG.HAZARD_COL; ctx.fillText('💀 ' + deaths, 20, 88);
        ctx.fillStyle = CONFIG.ORB_COL; ctx.fillText('SCORE: ' + score, 20, 106);
        if (totalOrbs > 0) ctx.fillText('✦ ' + collectedOrbs + '/' + totalOrbs, 20, 124);
        ctx.fillStyle = '#556'; ctx.fillText('👻 ' + ghostCount, 20, 142);

        // === PASSIVE INDICATOR (top-right) ===
        this.drawPassiveIndicator(ctx, w, h, charData, player);

        // Combo (center, animated)
        if (combo > 1) {
            const scale = 1 + Math.sin(performance.now() / 150) * 0.05;
            ctx.textAlign = 'center'; ctx.font = 'bold ' + Math.floor(22 * scale) + 'px Orbitron';
            ctx.fillStyle = CONFIG.ORB_COL; ctx.shadowColor = CONFIG.ORB_COL; ctx.shadowBlur = 10;
            ctx.fillText(combo + 'x COMBO!', w / 2, 45);
            ctx.shadowBlur = 0; ctx.textAlign = 'left';
        }

        // Shield
        if (player.inv > 0) {
            ctx.fillStyle = '#ffff00'; ctx.shadowColor = '#ffff00'; ctx.shadowBlur = 6;
            ctx.fillText('★ SHIELD', w - 140, 80); ctx.shadowBlur = 0;
        }

        // Ability cooldown bar (bottom-center)
        this.drawAbilityBar(ctx, w, h, charData, player);

        // Controls hint
        ctx.textAlign = 'right'; ctx.font = '10px Orbitron'; ctx.fillStyle = 'rgba(150,150,180,0.3)';
        ctx.fillText('F1: Debug  R: Reset Ghosts', w - 20, h - 8);
        ctx.textAlign = 'left';
    },

    drawPassiveIndicator(ctx, w, h, charData, player) {
        const px = w - 200, py = 25;
        let active = false;
        let label = '';
        let desc = '';

        switch (charData.passive) {
            case 'momentum':
                active = player.momentumActive;
                label = '⚡ MOMENTUM';
                desc = active ? 'SPEED +' + Math.round((charData.momentumMax - 1) * 100) + '%' : 'Run to build...';
                break;
            case 'heatAura':
                active = player.heatAuraActive;
                label = '🔥 HEAT AURA';
                desc = active ? 'GHOSTS SLOWED!' : 'Nearby ghosts slow';
                break;
            case 'adrenaline':
                active = player.adrenalineActive;
                label = '💜 ADRENALINE';
                desc = active ? 'SPEED +' + Math.round((charData.adrenalineBoost - 1) * 100) + '%' : 'Near ghosts to boost';
                break;
            case 'featherweight':
                active = player.hovering;
                label = '🍃 HOVER';
                desc = active ? player.hoverT.toFixed(1) + 's remaining' : 'E in air to hover';
                break;
        }

        ctx.textAlign = 'right';
        ctx.font = '10px Orbitron';
        ctx.fillStyle = active ? charData.color : '#555';
        ctx.shadowBlur = active ? 8 : 0;
        ctx.shadowColor = charData.color;
        ctx.fillText(label, w - 20, py);
        ctx.font = '8px Orbitron';
        ctx.fillStyle = active ? '#ddd' : '#444';
        ctx.fillText(desc, w - 20, py + 14);

        // Active pulse indicator
        if (active) {
            const pulse = 0.3 + Math.sin(performance.now() / 200) * 0.2;
            ctx.globalAlpha = pulse;
            ctx.fillStyle = charData.color;
            ctx.fillRect(w - 205, py - 7, 3, 20);
            ctx.globalAlpha = 1;
        }

        ctx.shadowBlur = 0;
        ctx.textAlign = 'left';
    },

    drawAbilityBar(ctx, w, h, charData, player) {
        const barW = 140, barH = 6;
        const bx = w / 2 - barW / 2, by = h - 30;
        let pct = 1;
        let label = '';

        if (charData.hasPhase) {
            if (player.phasing) { pct = player.phaseT / charData.abilityDur; label = 'PHASING'; }
            else if (player.phaseCd > 0) { pct = 1 - player.phaseCd / charData.abilityCd; label = 'E: ' + player.phaseCd.toFixed(1) + 's'; }
            else { pct = 1; label = 'E: PHASE READY'; }
        } else if (charData.hasHover) {
            if (player.hovering) { pct = player.hoverT / charData.hoverDur; label = 'HOVERING'; }
            else if (player.hoverCd > 0) { pct = 1 - player.hoverCd / charData.hoverCd; label = 'E: ' + player.hoverCd.toFixed(1) + 's'; }
            else { pct = 1; label = player.grounded ? 'E: HOVER (jump first)' : 'E: HOVER READY'; }
        } else if (charData.hasGroundPound) {
            label = '↓ AIR: GROUND POUND'; pct = 1;
        } else if (charData.hasDash) {
            if (player.dashing) { pct = player.dashT / charData.abilityDur; label = 'DASHING'; }
            else if (player.dashCd > 0) { pct = 1 - player.dashCd / charData.abilityCd; label = 'SHIFT: ' + player.dashCd.toFixed(1) + 's'; }
            else { pct = 1; label = 'SHIFT: DASH READY'; }
        }

        ctx.fillStyle = '#1a1a2e'; ctx.fillRect(bx, by, barW, barH);
        const isReady = pct >= 1 && !player.phasing && !player.hovering && !player.dashing;
        ctx.fillStyle = player.phasing || player.hovering ? charData.color : (isReady ? CONFIG.GOAL_COL : '#555');
        ctx.fillRect(bx, by, barW * Math.min(1, pct), barH);
        ctx.font = '9px Orbitron'; ctx.textAlign = 'center'; ctx.fillStyle = '#aaa';
        ctx.fillText(label, w / 2, by - 4);
        ctx.textAlign = 'left';
    },

    drawTip(ctx, w, h, tip, tipT, charColor) {
        if (tipT <= 0 || !tip) return;
        ctx.globalAlpha = Math.min(1, tipT);
        ctx.textAlign = 'center'; ctx.font = '18px Orbitron';
        ctx.fillStyle = charColor; ctx.shadowBlur = 12; ctx.shadowColor = charColor;
        ctx.fillText(tip, w / 2, h - 55);
        ctx.textAlign = 'left'; ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    },

    drawLevelComplete(ctx, w, h, data) {
        ctx.fillStyle = 'rgba(10,10,15,0.88)'; ctx.fillRect(0, 0, w, h);
        const cy = h / 2;
        ctx.textAlign = 'center';
        ctx.shadowBlur = 25; ctx.shadowColor = CONFIG.GOAL_COL;
        ctx.font = 'bold 44px Orbitron'; ctx.fillStyle = CONFIG.GOAL_COL;
        ctx.fillText('LEVEL COMPLETE!', w / 2, cy - 55);
        ctx.shadowBlur = 8; ctx.font = '20px Orbitron'; ctx.fillStyle = '#fff';
        ctx.fillText('Agent: ' + data.charName + '  |  Time: ' + this.fmtTime(data.time), w / 2, cy);
        ctx.fillStyle = data.ghosts === 0 ? CONFIG.GOAL_COL : CONFIG.HAZARD_COL;
        ctx.fillText('Ghosts: ' + data.ghosts + (data.ghosts === 0 ? '  ★ PERFECT!' : ''), w / 2, cy + 30);
        ctx.fillStyle = CONFIG.ORB_COL;
        ctx.fillText('Orbs: ' + data.orbs + '/' + data.totalOrbs + '  |  Combo: ' + data.maxCombo + 'x', w / 2, cy + 55);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Orbitron'; ctx.shadowColor = CONFIG.ORB_COL; ctx.shadowBlur = 12;
        ctx.fillText('SCORE: ' + data.score, w / 2, cy + 90);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = this.pulseAlpha(); ctx.fillStyle = data.charColor;
        ctx.shadowColor = data.charColor; ctx.shadowBlur = 8; ctx.font = '18px Orbitron';
        ctx.fillText(data.isLast ? '[ ENTER — FINISH ]' : '[ ENTER — NEXT LEVEL ]', w / 2, cy + 140);
        ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.textAlign = 'left';
    },

    drawVictory(ctx, w, h, dt, data) {
        ctx.fillStyle = CONFIG.BG; ctx.fillRect(0, 0, w, h);
        this.updateMenuParticles(dt, w, h);
        for (const p of this.menuParticles) {
            ctx.globalAlpha = 0.35; ctx.fillStyle = Math.random() > 0.5 ? '#00ffff' : '#00ff00';
            ctx.shadowBlur = 8; ctx.shadowColor = ctx.fillStyle;
            ctx.fillRect(p.x, p.y, p.s, p.s);
        }
        ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        const cy = h / 2;
        ctx.textAlign = 'center';
        ctx.shadowBlur = 35; ctx.shadowColor = CONFIG.GOAL_COL;
        ctx.font = 'bold 52px Orbitron'; ctx.fillStyle = CONFIG.GOAL_COL;
        ctx.fillText('YOU ESCAPED', w / 2, cy - 50);
        ctx.font = 'bold 34px Orbitron'; ctx.fillStyle = '#fff';
        ctx.fillText('YOUR OWN HISTORY', w / 2, cy + 5);
        ctx.shadowBlur = 8; ctx.font = '20px Orbitron'; ctx.fillStyle = data.charColor;
        ctx.fillText('Agent: ' + data.charName + '  |  Time: ' + this.fmtTime(data.totalTime), w / 2, cy + 55);
        ctx.fillStyle = CONFIG.HAZARD_COL;
        ctx.fillText('Deaths: ' + data.totalDeaths, w / 2, cy + 80);
        ctx.fillStyle = CONFIG.ORB_COL; ctx.font = 'bold 26px Orbitron'; ctx.shadowColor = CONFIG.ORB_COL; ctx.shadowBlur = 12;
        ctx.fillText('FINAL SCORE: ' + data.score, w / 2, cy + 118);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = this.pulseAlpha(); ctx.font = '18px Orbitron'; ctx.fillStyle = '#fff';
        ctx.fillText('[ ENTER — PLAY AGAIN ]', w / 2, cy + 165);
        ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.textAlign = 'left';
    }
};
