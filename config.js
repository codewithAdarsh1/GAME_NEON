// ===== REWIND RUNNER — HARDCORE CONFIG =====
// Tuned for Challenge & Visual Impact
const CONFIG = {
    // Player dimensions (Slightly smaller hitbox for precision)
    PW: 24, PH: 36, SLIDE_H: 18,

    // Movement physics (FASTER, TIGHTER)
    SPEED: 320,        // Was 280
    ACCEL: 2400,
    DECEL: 2800,

    // Jump physics (HEAVIER, SNAPPIER)
    JUMP: -560,        // Was -530
    GRAVITY: 1400,     // Was 1200
    FALL_GRAV: 2200,   // Was 1900 (Fast fall!)
    MAX_FALL: 750,

    // Input buffering (UNFORGIVING TIMING)
    COYOTE: 0.12,      // Was 0.18
    JBUF: 0.12,        // Was 0.18

    // Dash (FASTER COOL DOWN for combos)
    DASH_SPD: 850,
    DASH_DUR: 0.18,
    DASH_CD: 0.3,

    // Wall movement
    WSLIDE: 120,       // Slide down walls faster
    WJX: 320,
    WJY: -480,

    // Limits
    MAX_GHOSTS: 150,   // More chaos
    INV_TIME: 1.0,     // Less mercy invincibility
    MAX_PARTICLES: 800, // MORE VISUALS!

    // Colors (DEEP CYBERPUNK AESTHETIC)
    BG: '#050510',             // Darker void
    PLAT_COL: '#111122',       // Dark aesthetic blocks
    PLAT_GLOW: '#4444aa',      // Intense blue glow
    HAZARD_COL: '#ff0055',     // Neon pink/red spikes
    GOAL_COL: '#00ffaa',       // Cyan goal
    ORB_COL: '#ffee00',        // Bright gold orbs
    BOUNCE_COL: '#ffaa00',     // Orange bounce
    MOVER_COL: '#2266ee',      // Electric blue movers
    MOVER_GLOW: '#6699ff',
    GHOST_COL: 'rgba(255,50,50,0.6)', // RED GHOSTS (Scarier)
    GHOST_EYE: 'rgba(255,255,255,0.9)',

    // New element colors
    CRUMBLE_COL: '#884422',
    CRUMBLE_GLOW: '#cc6633',
    WIND_COL: 'rgba(50,255,200,0.1)', // Mint wind
    FIRE_WALL_COL: '#ff2200',
    FIRE_WALL_GLOW: '#ff5500',
    CHECKPOINT_COL: '#00ccff',

    // Crumbling platform timing (FASTER COLLAPSE)
    CRUMBLE_DELAY: 0.25,   // Was 0.4 - Move fast or die!
    CRUMBLE_RESPAWN: 4.0,  // Stays gone longer

    // Wind zone force
    WIND_FORCE: 450,       // Stronger push

    // Ground pound
    POUND_SPEED: 900,
    POUND_SHAKE: 12,

    // Scoring
    ORB_SCORE: 150,
    GHOST_KILL_SCORE: 1000, // Reward aggression
    PERFECT_BONUS: 10000,
    COMBO_DURATION: 2.0
};
