// ===== REWIND RUNNER — Agent Data (Tactical Redesign) =====
//
// ═══════════════════════════════════════════════════
//   AGENT DESIGN FRAMEWORK — CORE PILLARS
// ═══════════════════════════════════════════════════
//
// ┌────────────────────────────────────────────────┐
// │  DASH — The Precision Runner (DUELIST)          │
// │  Role: Entry / Gap Closer                       │
// │  Primary: Air Dash (Shift)                      │
// │  Passive: MOMENTUM — speed ramps to 1.35x after │
// │           1.5s of uninterrupted running          │
// │           (rewards clean, deathless runs)        │
// │  ★ Excels: Long gaps, precision platforming      │
// │  ✗ Weak: Ghost-heavy areas (no kill/phase)       │
// │  Skill: Chaining jumps + dash for max distance   │
// └────────────────────────────────────────────────┘
//
// ┌────────────────────────────────────────────────┐
// │  BLAZE — The Area Denier (CONTROLLER)           │
// │  Role: Ghost Control / Area Denial               │
// │  Primary: Fire Dash (Shift) — kills ghosts       │
// │  Active: Ground Pound (↓ in air) — shockwave     │
// │  Passive: HEAT AURA — ghosts within 100px move   │
// │           at 55% speed (intimidation radius)     │
// │  ★ Excels: Ghost-dense levels, crowd control     │
// │  ✗ Weak: Vertical levels (no dbl jump, heavy)    │
// │  Skill: Using pound to clear choke points        │
// └────────────────────────────────────────────────┘
//
// ┌────────────────────────────────────────────────┐
// │  PHANTOM — The Ghost Walker (INITIATOR)         │
// │  Role: Speed / Information / Phase               │
// │  Primary: Dash (Shift)                           │
// │  Active: Phase (E) — untouchable for 1.8s        │
// │  Passive: ADRENALINE — +20% speed when ghosts    │
// │           are within 120px (danger = power)      │
// │  ★ Excels: Speed runs, ghost gauntlets           │
// │  ✗ Weak: Precision platforming (weak jump/bounce)│
// │  Skill: Using phase timing to rush ghost waves   │
// └────────────────────────────────────────────────┘
//
// ┌────────────────────────────────────────────────┐
// │  SPRING — The Sky Dancer (SENTINEL)             │
// │  Role: Vertical Access / Air Control             │
// │  Primary: NO DASH (intentional weakness!)        │
// │  Active: Hover (E in air) — slow-fall for 2s     │
// │          with full air control (redirectable)     │
// │  Passive: FEATHERWEIGHT — reduced gravity (0.8x) │
// │           + super bounces (1.5x)                 │
// │  ★ Excels: Vertical levels, bounce sections      │
// │  ✗ Weak: Narrow corridors, ghost encounters      │
// │  Skill: Triple jump + hover for insane air time  │
// └────────────────────────────────────────────────┘
//
// ═══════════════════════════════════════════════════
//   ROCK-PAPER-SCISSORS RELATIONSHIPS
// ═══════════════════════════════════════════════════
//   Ghost Corridors: BLAZE > PHANTOM > DASH > SPRING
//   Vertical Towers: SPRING > DASH > PHANTOM > BLAZE
//   Long Gap Jumps:  DASH > PHANTOM > SPRING > BLAZE
//   Speed Sections:  PHANTOM > DASH > SPRING > BLAZE
// ═══════════════════════════════════════════════════

const CHARACTERS = [
    {
        id: 'dash', name: 'DASH', subtitle: 'The Precision Runner',
        role: 'DUELIST',
        color: '#00ffff', glowColor: '#00ccdd', trailColor: '#00eeff',
        desc: 'Double Jump + Air Dash — Master of distance',
        skills: ['Double Jump', 'Air Dash', 'Wall Jump', '⚡ MOMENTUM passive'],
        passiveName: 'MOMENTUM',
        passiveDesc: 'Speed increases to 1.35x after 1.5s unbroken run',
        // Physics
        speedMul: 1.0, jumpMul: 1.0, gravMul: 1.0,
        hasDash: true, hasDoubleJump: true, hasTripleJump: false,
        hasPhase: false, hasFireTrail: false, hasGroundPound: false,
        hasHover: false,
        wallJumpMul: 1.0, bounceMul: 1.0,
        // Passive: Momentum
        passive: 'momentum',
        momentumTime: 1.5,    // Seconds of running before momentum kicks in
        momentumMax: 1.35,    // Max speed multiplier from momentum
        // Abilities
        abilityName: 'DASH', abilityCd: 0.3, abilityDur: 0.2,
        // Visuals
        eyeStyle: 'normal', bodyExtra: null
    },
    {
        id: 'blaze', name: 'BLAZE', subtitle: 'The Area Denier',
        role: 'CONTROLLER',
        color: '#ff6622', glowColor: '#dd4400', trailColor: '#ffaa00',
        desc: 'Fire Dash kills ghosts — Heat Aura slows them',
        skills: ['Fire Dash (kills!)', 'Ground Pound', '🔥 HEAT AURA passive', 'Heavier Fall'],
        passiveName: 'HEAT AURA',
        passiveDesc: 'Ghosts within 100px slow to 55% speed',
        speedMul: 0.92, jumpMul: 0.93, gravMul: 1.1,
        hasDash: true, hasDoubleJump: false, hasTripleJump: false,
        hasPhase: false, hasFireTrail: true, hasGroundPound: true,
        hasHover: false,
        wallJumpMul: 0.95, bounceMul: 1.15,
        // Passive: Heat Aura
        passive: 'heatAura',
        heatRadius: 100,      // Pixel radius of heat aura
        heatSlow: 0.55,       // Ghost speed multiplier inside aura
        // Abilities
        abilityName: 'FIRE DASH', abilityCd: 0.4, abilityDur: 0.28,
        eyeStyle: 'angry', bodyExtra: 'flame'
    },
    {
        id: 'phantom', name: 'PHANTOM', subtitle: 'The Ghost Walker',
        role: 'INITIATOR',
        color: '#bb44ff', glowColor: '#9922dd', trailColor: '#dd88ff',
        desc: 'Phase through ghosts — Danger fuels speed',
        skills: ['Ghost Phase (E)', 'Air Dash', '💜 ADRENALINE passive', 'Weak Bounce'],
        passiveName: 'ADRENALINE',
        passiveDesc: '+20% speed when ghosts are within 120px',
        speedMul: 1.15, jumpMul: 0.88, gravMul: 1.0,
        hasDash: true, hasDoubleJump: true, hasTripleJump: false,
        hasPhase: true, hasFireTrail: false, hasGroundPound: false,
        hasHover: false,
        wallJumpMul: 0.82, bounceMul: 0.75,
        // Passive: Adrenaline
        passive: 'adrenaline',
        adrenalineRadius: 120,  // Detection radius
        adrenalineBoost: 1.2,   // Speed multiplier when near ghosts
        // Abilities
        abilityName: 'PHASE', abilityCd: 2.5, abilityDur: 1.8,
        eyeStyle: 'glowing', bodyExtra: 'aura'
    },
    {
        id: 'spring', name: 'SPRING', subtitle: 'The Sky Dancer',
        role: 'SENTINEL',
        color: '#22ee44', glowColor: '#11bb33', trailColor: '#66ff88',
        desc: 'Triple Jump + Hover — King of the Sky',
        skills: ['Triple Jump!', 'Hover (E in air)', '🍃 FEATHERWEIGHT passive', 'No Dash!'],
        passiveName: 'FEATHERWEIGHT',
        passiveDesc: 'Reduced gravity + 1.5x bounce power',
        speedMul: 0.93, jumpMul: 1.12, gravMul: 0.8,
        hasDash: false, hasDoubleJump: true, hasTripleJump: true,
        hasPhase: false, hasFireTrail: false, hasGroundPound: false,
        hasHover: true,
        wallJumpMul: 1.25, bounceMul: 1.5,
        // Passive: Featherweight (applied via gravMul + bounceMul)
        passive: 'featherweight',
        hoverDur: 2.0,        // Seconds of hover
        hoverGrav: 0.15,      // Gravity multiplier during hover (near-zero)
        hoverCd: 0.5,         // Cooldown after hover ends (resets on landing)
        // Abilities
        abilityName: 'HOVER', abilityCd: 0.5, abilityDur: 2.0,
        eyeStyle: 'happy', bodyExtra: null
    }
];

let selectedChar = 0;
