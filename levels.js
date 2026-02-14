// ===== REWIND RUNNER v8 — LEVELS (Deep Experience Redesign) =====
//
// NEW ELEMENT TYPES:
//   crumbles:    [x, y, w, h]  — platforms that collapse after standing on (all agents)
//   winds:       [x, y, w, h, dx, dy]  — push zones (SPRING hover resists, others pushed)
//   fireWalls:   [x, y, w, h]  — fire barriers (BLAZE immune, others take damage)
//   checkpoints: [x, y, w, h]  — mid-level respawn points
//
// Every level now has genuine agent-specific challenges and
// multiple routes rewarding different playstyles.

const LEVELS = [
    // ════════════════════════════════════════
    // LEVEL 1: FIRST STEPS (HARD MODE)
    // The Descent. Control your fall.
    // ════════════════════════════════════════
    {
        name: "FIRST STEPS", tip: "Don't just jump... FALL with style! 👇",
        spawn: [100, 100], goal: [1750, 550, 50, 70], // Goal is WAY down at y=550
        platforms: [
            // Starting High Ground
            [0, 150, 250, 50],
            // Step 1: The Drop (Gap + Height diff)
            [350, 250, 200, 50],
            // Step 2: The Under-Jump (Must drop down and dash under a wall)
            [650, 350, 200, 50],
            [650, 150, 20, 200], // Wall blocking high path
            // Step 3: Crumbling staircase down
            // (No ground, just crumbles)
            // Step 4: The Floor is Lava (Spikes everywhere below)
            [1300, 450, 150, 50],
            // Final Platform (Goal)
            [1600, 600, 300, 50]
        ],
        orbs: [
            [200, 100], [450, 200], [750, 300],
            [1000, 380], [1150, 420], [1400, 400],
            [1700, 500]
        ],
        bounces: [], // No bouncing back up!
        hazards: [
            // Ceiling spikes on the under-jump
            [650, 350, 200, 20],
            // Floor spikes punishing missed jumps
            [200, 640, 1200, 20],
        ],
        mimics: [
            // First ever mimic - looks like a free orb on the main path
            [1300, 380]
        ],
        movers: [
            // Moving hazard wall you have to time
            [900, 250, 40, 150, 0, 100, 1]
        ],
        crumbles: [
            [950, 400, 80, 16],
            [1100, 450, 80, 16]
        ],
        winds: [
            // Slight updraft to mess with fall timing
            [1400, 200, 200, 400, 0, -100]
        ],
        fireWalls: [],
        checkpoints: [[700, 310, 20, 40]],
        deathY: 700
    },

    // ════════════════════════════════════════
    // LEVEL 2: SKY TOWER (HARD MODE)
    // Downdraft wind pushes you down!
    // ════════════════════════════════════════
    {
        name: "SKY TOWER", tip: "Fight the wind! use Wall Jumps to survive! 🌬️",
        spawn: [250, 830], goal: [250, 48, 50, 70],
        platforms: [
            // Tower shell
            [0, 880, 600, 50], [30, 0, 20, 930], [550, 0, 20, 930], [0, 0, 600, 20],
            // Sparse platforms
            [80, 780, 120, 16], [400, 700, 120, 16],
            [150, 580, 100, 16], [350, 480, 100, 16],
            // Crumbling mid-section
            [200, 380, 200, 16],
            // Upper gauntlet
            [80, 280, 100, 16], [420, 200, 100, 16],
            [200, 120, 200, 16]
        ],
        orbs: [
            [140, 740], [460, 660], [200, 540], [400, 440],
            [300, 340], [130, 240], [470, 160], [300, 80]
        ],
        bounces: [
            [240, 865, 60, 15, 750]
        ],
        hazards: [
            [50, 890, 500, 15], // Spike floor!
            [140, 275, 40, 8], [420, 195, 40, 8] // Spikes on upper platforms
        ],
        movers: [[250, 450, 80, 12, 100, 0, 2]],
        crumbles: [[200, 380, 200, 16]],
        // DOWNDRAFT: Strong wind pushes DOWN (dy = 150)
        winds: [
            [50, 300, 500, 400, 0, 120]
        ],
        fireWalls: [],
        checkpoints: [[200, 370, 20, 40]],
        deathY: 960
    },

    // ════════════════════════════════════════
    // LEVEL 3: LEAP OF FAITH (HARD MODE)
    // The Divide: Take the High Road (Crumbling) or Low Road (Spikes)
    // ════════════════════════════════════════
    {
        name: "LEAP OF FAITH", tip: "High road? Low road? Choose wisely! ⚡",
        spawn: [80, 380], goal: [1950, 228, 50, 70],
        platforms: [
            // Start
            [0, 440, 250, 50], [0, 0, 20, 590], [2000, 0, 20, 590],
            // SPLIT POINT
            [300, 400, 100, 50],
            // --- HIGH ROAD (Precise jumping, Crumbling) ---
            [500, 300, 80, 16], [700, 250, 80, 16], [900, 200, 80, 16],
            [1100, 200, 200, 16], // Rest stop
            [1400, 150, 80, 16], [1600, 150, 80, 16],
            // --- LOW ROAD (Speed, Spikes, Wind) ---
            [500, 500, 200, 50], [800, 500, 100, 50], [1000, 500, 200, 50],
            [1300, 550, 400, 50], // Long dash platform
            // Converge
            [1850, 270, 200, 50],
        ],
        orbs: [
            // High Path
            [540, 260], [740, 210], [940, 160], [1150, 160], [1440, 110],
            // Low Path
            [600, 460], [850, 460], [1100, 460], [1400, 510],
            [1900, 220]
        ],
        bounces: [
            [1350, 540, 50, 15, 800] // Low road launch to goal
        ],
        hazards: [
            // High road hazards (floating spikes)
            [600, 350, 20, 20], [800, 300, 20, 20], [1000, 250, 20, 20],
            // Low road spikes (floor is lava)
            [700, 520, 100, 20], [900, 520, 100, 20],
            [1200, 520, 100, 20], [1700, 570, 150, 20]
        ],
        movers: [
            [1500, 350, 60, 150, 0, 100, 1.5] // Vertical blocker at end
        ],
        crumbles: [
            [600, 280, 60, 12], [800, 230, 60, 12], [1000, 180, 60, 12], // Bridge gaps
            [1500, 150, 60, 12]
        ],
        winds: [
            [500, 450, 800, 100, 200, 0] // Strong tailwind on Low Road (Speed boost!)
        ],
        fireWalls: [],
        checkpoints: [[1150, 190, 20, 40], [1100, 490, 20, 40]], // One for each path
        deathY: 600
    },

    // ════════════════════════════════════════
    // LEVEL 4: GHOST ALLEY — BLAZE DOMINANCE
    // Narrow corridor filled with ghost encounters.
    // Fire walls block non-BLAZE agents from shortcuts.
    // Ground pound creates area denial. Heat aura slows ghosts.
    // Upper route available but harder platforming.
    // ════════════════════════════════════════
    {
        name: "GHOST ALLEY", tip: "Fire clears a path! 🔥 Jump the pillars or take the high road!",
        spawn: [80, 400], goal: [1700, 360, 50, 70],
        platforms: [
            // Main corridor floor
            [0, 440, 1800, 50],
            // Ceiling (Higher now! y=200, plenty of head room)
            [0, 200, 1800, 20],
            [0, 0, 20, 490], [1780, 0, 20, 490],
            // Pillars (Shorter! Start at y=360, leaving 160px gap!!)
            [250, 360, 30, 80], [500, 350, 30, 90],
            [750, 360, 30, 80], [1000, 350, 30, 90],
            [1250, 360, 30, 80], [1500, 350, 30, 90],
            // UPPER ESCAPE ROUTE (Easier to reach)
            [100, 180, 100, 12], [350, 140, 100, 12],
            [600, 100, 100, 12], [850, 60, 100, 12],
            [1100, 100, 100, 12], [1350, 60, 100, 12],
            [1600, 140, 100, 12],
            // SECRET BLAZE SHORTCUT: through fire wall
            [870, 240, 260, 12],
        ],
        orbs: [
            // Corridor orbs (high risk near ghosts)
            [180, 410], [400, 410], [630, 410], [880, 410], [1130, 410], [1380, 410],
            // Upper route (safer but harder to reach)
            [150, 150], [400, 110], [650, 70], [900, 30],
            [1150, 70], [1400, 30], [1650, 110],
            // Secret orb behind fire wall
            [1000, 210],
        ],
        bounces: [[40, 425, 50, 15, 750]], // Stronger bounce to reach high ceiling
        hazards: [
            // Spikes between pillars make jumping tricky but fair
            [300, 428, 40, 12], [550, 428, 40, 12],
            [800, 428, 40, 12], [1050, 428, 40, 12],
            [1300, 428, 40, 12],
        ],
        movers: [],
        crumbles: [
            [450, 180, 80, 12],  // Crumble on upper route
            [950, 180, 80, 12],
        ],
        winds: [],
        fireWalls: [
            [840, 242, 30, 30],  // Fire wall blocking secret BLAZE shortcut
            [1130, 242, 30, 30], // Another fire wall
        ],
        checkpoints: [
            [500, 390, 20, 50],
            [1000, 390, 20, 50],
        ],
        deathY: 550
    },

    // ════════════════════════════════════════
    // LEVEL 5: WIND TUNNELS (HARD MODE)
    // Speed Demon reimagined. Ride the wind or fight it.
    // ════════════════════════════════════════
    {
        name: "WIND TUNNELS", tip: "Ride the Tailwind, Fight the Headwind! 💨",
        spawn: [50, 250], goal: [2300, 250, 50, 70],
        platforms: [
            [0, 300, 300, 50],
            // Tunnel 1: Tailwind (Speed!)
            [400, 300, 600, 20], [400, 150, 600, 20],
            // Tunnel 2: Headwind (Climb required)
            [1200, 400, 400, 20], [1200, 100, 400, 20],
            // Broken floating islands
            [1650, 350, 100, 16], [1850, 250, 100, 16], [2050, 150, 100, 16],
            // Goal
            [2200, 300, 200, 50]
        ],
        orbs: [
            [500, 220], [700, 220], [900, 220], // Tunnel 1
            [1300, 250], [1500, 250], // Tunnel 2
            [1900, 200], [2100, 100]
        ],
        bounces: [[1100, 600, 100, 20, 1000]], // Recovery bounce
        hazards: [
            [400, 280, 600, 10], // Floor spikes in tunnel 1 (Must stay airborn/wall run)
            [1200, 120, 400, 10] // Ceiling spikes in tunnel 2
        ],
        movers: [],
        crumbles: [[1650, 350, 100, 16], [1850, 250, 100, 16]],
        winds: [
            [400, 170, 600, 110, 500, 0], // Massive Tailwind (Super Speed)
            [1200, 120, 400, 280, -250, 0] // Strong Headwind
        ],
        fireWalls: [],
        checkpoints: [[1100, 450, 20, 40]],
        deathY: 700
    },

    // ════════════════════════════════════════
    // LEVEL 6: RIDE THE WAVE — Mixed (3 distinct routes)
    // Route A (Left): Wall climb → SPRING dominance
    // Route B (Center): Moving platforms → DASH precision
    // Route C (Right): Fire wall gauntlet → BLAZE only shortcut
    // All routes converge at the top.
    // ════════════════════════════════════════
    {
        name: "RIDE THE WAVE", tip: "3 routes to the top! Pick your path! 🌊",
        spawn: [80, 580], goal: [700, 48, 50, 70],
        platforms: [
            [0, 640, 1500, 50], [0, 0, 20, 690], [1480, 0, 20, 690], [0, 0, 1500, 20],
            // === ROUTE A: Left Wall Climb (SPRING) ===
            [50, 520, 80, 12], [50, 400, 80, 12],
            [50, 280, 80, 12], [50, 160, 120, 12],
            // === ROUTE B: Center Tower (Moving platforms — DASH) ===
            [550, 520, 120, 16],
            [620, 420, 80, 16],
            [580, 320, 100, 16],
            [620, 220, 80, 16],
            [580, 120, 120, 16],
            // === ROUTE C: Right side (Fire wall shortcut — BLAZE) ===
            [1100, 520, 120, 16], [1200, 420, 120, 16],
            [1100, 320, 120, 16], [1200, 220, 120, 16],
            [1100, 120, 200, 16],
            // Convergence platform at top
            [350, 100, 400, 16],
            // Crumbling bridges between routes
            [250, 540, 200, 12],
        ],
        orbs: [
            // Route A
            [90, 470], [90, 350], [90, 230], [110, 120],
            // Route B
            [610, 480], [660, 380], [630, 280], [660, 180], [630, 80],
            // Route C
            [1160, 480], [1260, 380], [1160, 280], [1260, 180], [1160, 80],
            // Convergence
            [500, 60], [700, 30],
        ],
        bounces: [
            [100, 625, 50, 15, 800], // SPRING super launch
            [650, 505, 40, 15, 500], // Center boost
        ],
        movers: [
            [350, 480, 80, 16, 100, 0, 1.5],   // Ferry to center
            [850, 360, 80, 16, 0, -120, 1.2],   // Vertical elevator
            [400, 200, 60, 12, 80, 0, 2],        // Top bridge mover
        ],
        hazards: [
            [200, 660, 100, 15], [700, 660, 200, 15], [1000, 660, 200, 15],
        ],
        crumbles: [
            [280, 540, 120, 12],  // Crumbling bridge (forces commitment)
        ],
        winds: [
            [50, 160, 100, 120, 0, -200],  // Updraft helps SPRING on Route A
        ],
        fireWalls: [
            [1190, 430, 30, 30],  // Fire wall on Route C
            [1190, 230, 30, 30],  // Another fire wall
        ],
        checkpoints: [[600, 280, 20, 40]],
        deathY: 720
    },

    // ════════════════════════════════════════
    // LEVEL 7: INFERNO TOWER — BLAZE + SPRING combined
    // Vertical tower with fire walls, wind zones, and ghost encounters.
    // BLAZE ground pounds through fire floors; SPRING flies past.
    // DASH and PHANTOM must find alternative paths.
    // ════════════════════════════════════════
    {
        name: "INFERNO TOWER", tip: "Rise through the fire! Every agent has a weakness! 🏰",
        spawn: [280, 830], goal: [280, 48, 50, 70],
        platforms: [
            [0, 880, 600, 50], [30, 0, 20, 930], [550, 0, 20, 930], [0, 0, 600, 20],
            // Tier 1: Easy start
            [80, 780, 120, 16], [400, 720, 120, 16],
            // Tier 2: Crumbling ledges + wind
            [200, 640, 200, 16],
            [80, 540, 100, 16], [420, 540, 100, 16],
            // Tier 3: Ghost zone (deaths cluster here)
            [150, 430, 300, 16],
            // Tier 4: Fire wall gauntlet
            [80, 330, 90, 16], [430, 330, 90, 16],
            // Alternative: go THROUGH fire (BLAZE only)
            [200, 330, 200, 16],
            // Tier 5: Wind zone finale
            [200, 230, 200, 16],
            [200, 140, 200, 16],
            [220, 80, 160, 16],
        ],
        orbs: [
            [140, 740], [460, 680], [280, 600],
            [130, 500], [470, 500], [280, 400],
            [120, 290], [470, 290], [280, 290],
            [280, 190], [280, 100], [280, 40]
        ],
        bounces: [
            [250, 865, 60, 15, 850],
            [220, 415, 50, 15, 600],
        ],
        hazards: [
            [50, 900, 100, 15], [450, 900, 100, 15],
            [180, 446, 240, 6],  // Spikes above ghost zone platform
        ],
        movers: [[280, 560, 50, 12, 100, 0, 2]],
        crumbles: [
            [120, 640, 60, 12],
            [420, 640, 60, 12],
        ],
        winds: [
            [50, 140, 500, 90, 0, -250],  // Strong updraft near top (helps SPRING hover)
        ],
        fireWalls: [
            [170, 335, 30, 25], // Fire wall tier 4 — BLAZE walks through
            [400, 335, 30, 25], // Another fire wall
        ],
        checkpoints: [
            [280, 390, 20, 40],
            [280, 190, 20, 40],
        ],
        deathY: 960
    },

    // ════════════════════════════════════════
    // LEVEL 8: PIXEL PERFECT — DASH showcase
    // Tiny platforms, huge gaps, moving targets.
    // Crumbling platforms everywhere. Wind zones push you off.
    // No room for error. Speed and air control are king.
    // ════════════════════════════════════════
    {
        name: "PIXEL PERFECT", tip: "Tiny platforms! Dash or die! No margin for error! 🎯",
        spawn: [80, 480], goal: [2000, 148, 50, 70],
        platforms: [
            [0, 540, 150, 50], [0, 0, 20, 600], [2100, 0, 20, 600],
            // Tiny islands (big gaps between each)
            [280, 480, 45, 12], [450, 430, 45, 12],
            [640, 380, 45, 12], [850, 340, 40, 12],
            [1050, 300, 40, 12], [1250, 260, 40, 12],
            [1460, 230, 40, 12], [1660, 210, 40, 12],
            // Final safe platform
            [1900, 200, 250, 16],
            // Wall channel (alternative route for wall-jumpers)
            [2000, 540, 80, 50], [2080, 350, 20, 250],
        ],
        orbs: [
            [120, 490], [300, 440], [470, 390], [660, 340],
            [870, 300], [1070, 260], [1270, 220], [1480, 190],
            [1680, 170], [1950, 160], [2020, 120],
            // Danger orbs floating in gaps (worth extra risk)
            [370, 460], [550, 410], [750, 360], [960, 320], [1160, 280],
        ],
        bounces: [],
        movers: [
            [540, 410, 40, 12, 40, 0, 3],    // Fast sub-platform
            [950, 330, 40, 12, 0, 25, 2.5],   // Vertical bobber
            [1360, 250, 40, 12, 35, -20, 2],  // Diagonal mover
        ],
        hazards: [
            [150, 560, 130, 15], [450, 560, 200, 15],
            [850, 560, 200, 15], [1250, 560, 250, 15],
            [1700, 560, 300, 15],
        ],
        crumbles: [
            [450, 430, 45, 12],   // This platform crumbles! Must be fast
            [1050, 300, 40, 12],  // Another crumble
        ],
        winds: [
            [600, 320, 100, 80, -150, 0],   // Crosswind push (ruins jump arc!)
            [1400, 180, 100, 80, 0, 150],   // Downdraft (pushes you down!)
        ],
        fireWalls: [],
        checkpoints: [[870, 300, 20, 40]],
        deathY: 620
    },

    // ════════════════════════════════════════
    // LEVEL 9: THE GAUNTLET — all agents tested
    // 3 clear routes: Low (ghost corridor), Mid (platforming), High (vertical)
    // Fire walls on low route, wind on high route, crumbles on mid route.
    // Every agent will struggle somewhere. Choose wisely.
    // ════════════════════════════════════════
    {
        name: "THE GAUNTLET", tip: "Three paths! Every agent has a weakness here! ⚔️",
        spawn: [80, 480], goal: [2200, 78, 50, 70],
        platforms: [
            [0, 540, 200, 50], [0, 0, 20, 600], [2350, 0, 20, 600], [0, 0, 2370, 20],

            // === LOW ROUTE: Ghost Corridor (BLAZE burns, PHANTOM phases) ===
            [200, 490, 800, 16], [1100, 490, 800, 16],
            [200, 400, 800, 12], [1100, 400, 800, 12], // Ceiling — tight!
            // Choke points with fire walls (BLAZE only!)
            [600, 412, 25, 78], [900, 412, 25, 78],
            [1400, 412, 25, 78], [1700, 412, 25, 78],

            // === MID ROUTE: Precision Platforming (DASH excels) ===
            [280, 360, 70, 16], [450, 300, 70, 16],
            [650, 340, 70, 16], [820, 280, 70, 16],
            [1020, 320, 70, 16], [1200, 260, 70, 16],
            [1400, 300, 70, 16], [1600, 240, 70, 16],

            // === HIGH ROUTE: Vertical Sky Path (SPRING flies) ===
            [250, 180, 50, 12], [480, 140, 50, 12],
            [710, 110, 50, 12], [940, 90, 50, 12],
            [1170, 70, 50, 12], [1400, 90, 50, 12],
            [1630, 110, 50, 12], [1860, 80, 50, 12],

            // Convergence
            [2000, 180, 120, 16], [2150, 120, 250, 16],
        ],
        orbs: [
            // Low (dense, high risk)
            [350, 450], [550, 450], [750, 450], [1200, 450], [1500, 450], [1800, 450],
            // Mid
            [320, 320], [490, 260], [690, 300], [860, 240], [1240, 220], [1640, 200],
            // High (hardest, most rewarding)
            [280, 140], [510, 100], [740, 70], [970, 50], [1200, 30], [1430, 50], [1660, 70], [1890, 40],
            // Convergence
            [2060, 140], [2250, 80],
        ],
        bounces: [
            [100, 525, 50, 15, 900], // Super launch to high route
            [700, 325, 40, 12, 500], // Mid-route boost
        ],
        movers: [
            [800, 300, 50, 12, 40, 0, 2],
            [1900, 250, 80, 16, 0, -60, 1.5], // Elevator to convergence
        ],
        hazards: [
            [200, 560, 200, 15], [600, 560, 250, 15],
            [1100, 560, 350, 15], [1600, 560, 300, 15],
        ],
        traps: [
            // Looks like a safe platform in the precision section, but it kills you
            [1400, 300, 70, 16], // REPLACES the safe platform at 1400,300 with a TRAP!
        ],
        mimics: [
            // Fake orb cluster near end
            [1900, 210], [1930, 200]
        ],
        invisible: [
            // Shortcut for Phantom (Ghost Sense)
            // Allows skipping the mid-section crumble path
            [820, 180, 100, 16],
            [1020, 180, 100, 16],
            [1220, 180, 100, 16]
        ],
        crumbles: [
            [450, 300, 70, 12],  // Mid-route crumble
            [1020, 320, 70, 12], // Another crumble
            [1400, 300, 70, 12], // Yet another!
        ],
        winds: [
            [200, 60, 1800, 80, 200, 0],  // High-route sustained tailwind
            [200, 370, 200, 30, 0, -100],  // Updraft helps reach mid route
        ],
        fireWalls: [
            [580, 420, 20, 70],  // Low-route fire walls
            [880, 420, 20, 70],  // BLAZE walks through
            [1380, 420, 20, 70],
            [1680, 420, 20, 70],
        ],
        checkpoints: [
            [750, 450, 20, 40],
            [1500, 200, 20, 40],
        ],
        deathY: 620
    },

    // ════════════════════════════════════════
    // LEVEL 10: PERFECTION — the ultimate challenge
    // 5 ZONES, each favoring a different agent.
    // Zone A: Speed (PHANTOM), Zone B: Gaps (DASH),
    // Zone C: Vertical (SPRING), Zone D: Ghosts+Fire (BLAZE),
    // Zone E: Convergence gauntlet (EVERYONE struggles)
    // Fire walls, wind, crumbles, ghosts, moving platforms — everything.
    // ════════════════════════════════════════
    {
        name: "PERFECTION", tip: "Zero ghosts = LEGEND. Every agent has ONE weakness here. 👑",
        spawn: [80, 480], goal: [2800, 58, 50, 70],
        platforms: [
            [0, 540, 200, 50], [0, 0, 20, 600], [2950, 0, 20, 600], [0, 0, 2970, 20],

            // === ZONE A: Speed Corridor (PHANTOM) ===
            [250, 500, 400, 16], [700, 470, 200, 16],
            [250, 430, 400, 10], // Low ceiling — run under
            [950, 450, 80, 16],

            // === ZONE B: Gap Gauntlet (DASH) ===
            [1100, 430, 50, 16], [1260, 380, 50, 16],
            [1420, 340, 40, 12], [1580, 300, 40, 12],
            [1700, 350, 80, 16], // Landing pad

            // === ZONE C: Vertical Tower (SPRING) ===
            [1750, 500, 30, 16], [1780, 500, 20, 300], // Wall
            [1750, 380, 80, 12], [1750, 260, 80, 12],
            [1750, 140, 80, 12], [1850, 80, 20, 500], // Right wall
            [1750, 60, 120, 12],

            // === ZONE D: Ghost + Fire Corridor (BLAZE) ===
            [1900, 280, 550, 16],
            [1900, 190, 550, 12], // Tight ceiling
            [2050, 202, 20, 78], [2200, 202, 20, 78], // Choke pillars
            [2350, 202, 20, 78],

            // === ZONE E: Final Convergence ===
            [2500, 200, 80, 16],
            [2650, 150, 80, 16],
            [2800, 100, 200, 16],
        ],
        orbs: [
            // Zone A
            [350, 460], [500, 460], [650, 460], [800, 430], [990, 410],
            // Zone B
            [1150, 390], [1310, 340], [1470, 300], [1630, 260], [1740, 310],
            // Zone C
            [1790, 340], [1790, 220], [1790, 100], [1800, 30],
            // Zone D
            [1980, 240], [2130, 240], [2280, 240], [2400, 240],
            // Zone E
            [2540, 160], [2690, 110], [2880, 60],
        ],
        bounces: [
            [100, 525, 50, 15, 800],
            [1760, 488, 40, 12, 750], // SPRING tower launch
        ],
        movers: [
            [950, 470, 60, 16, 50, 0, 2],       // Ferry to gap zone
            [2500, 250, 60, 12, 0, -40, 1.5],   // Elevator to finale
        ],
        hazards: [
            [200, 560, 80, 15],
            [650, 560, 300, 15],
            [1100, 560, 600, 15],    // Death pit under gaps
            [1900, 560, 600, 15],    // Under ghost corridor
            [2500, 560, 300, 15],    // Under finale
        ],
        traps: [
            [1000, 400, 80, 16], // Looks safe, but NOPE
            [2000, 280, 80, 16], // Trap in the fire corridor
        ],
        mimics: [
            [2700, 150], [2750, 130] // Fake reward at the end
        ],
        invisible: [
            // Hidden path to bypass Zone B (Gap Gauntlet)
            [1100, 150, 500, 16] // High road above gaps
        ],
        crumbles: [
            [1420, 340, 40, 12],  // Crumbling gap platform
            [1750, 260, 40, 12],  // Crumbling tower step
            [2650, 150, 40, 12],  // Crumbling finale platform
        ],
        winds: [
            [250, 430, 400, 70, 250, 0],    // Tailwind Zone A (helps PHANTOM)
            [1750, 60, 120, 100, 0, -200],   // Updraft Zone C (helps SPRING hover)
            [2500, 100, 200, 100, -200, 0],  // Headwind Zone E (challenge EVERYONE)
        ],
        fireWalls: [
            [2030, 200, 20, 80],  // ZONE D: Ghost corridor fire walls
            [2180, 200, 20, 80],  // BLAZE walks through
            [2330, 200, 20, 80],
        ],
        checkpoints: [
            [960, 410, 20, 40],
            [1740, 310, 20, 40],
            [2430, 240, 20, 40],
        ],
        deathY: 620
    }
];
