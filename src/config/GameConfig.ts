/**
 * Core game configuration constants
 */

export const GAME_CONFIG = {
    // Display settings
    width: 800,
    height: 600,
    tileSize: 32,

    // Physics
    gravity: 1000,
    playerMaxSpeed: 250,
    playerJumpForce: -600,
    playerDashSpeed: 400,
    playerDashDuration: 200,

    // Gameplay
    maxHealth: 3,
    maxLives: 3,
    invincibilityDuration: 2000,

    // Camera
    cameraLerpX: 0.1,
    cameraLerpY: 0.15,
    cameraDeadzone: { width: 100, height: 50 },

    // Power-up durations (ms)
    tariffBlasterDuration: 15000,
    buyAmericanBootsDuration: 30000,
    taxCutJetpackFuel: 100,

    // Tweet Storm timing
    tweetStormMinInterval: 45000,
    tweetStormMaxInterval: 90000,
    tweetStormDuration: 5000,

    // Scoring
    coinValue: 100,
    enemyKillValue: 200,
    bossKillValue: 1000,
    timeBonusMultiplier: 10,

    // Audio
    audioEnabled: true, // On by default
} as const;

export const COLORS = {
    primary: 0xe94560,
    secondary: 0x0f3460,
    accent: 0xf1c40f,
    danger: 0xe74c3c,
    success: 0x2ecc71,
    background: 0x1a1a2e,
    text: 0xffffff,
    textDark: 0x333333,
    gold: 0xffd700,
    silver: 0xc0c0c0,
} as const;

export const WORLD_CONFIG = {
    worlds: [
        {
            id: 1,
            name: "Trade Tower District",
            levels: 4, // 3 regular + 1 boss
            theme: 'urban',
            bgColor: 0x2c3e50,
        },
        {
            id: 2,
            name: "Capitol Complex",
            levels: 4,
            theme: 'political',
            bgColor: 0x1a1a2e,
        },
        {
            id: 3,
            name: "Mar-a-Paradise Resort",
            levels: 4,
            theme: 'resort',
            bgColor: 0x0f3460,
        },
    ],
    totalLevels: 10,
} as const;

export const CONTROLS = {
    left: ['LEFT', 'A'],
    right: ['RIGHT', 'D'],
    jump: ['SPACE', 'W', 'UP'],
    crouch: ['DOWN', 'S'],
    action: ['Z'],
    dash: ['X', 'SHIFT'],
    pause: ['ESC', 'P'],
    debug: ['BACKTICK'],
} as const;

export const ENTITY_TYPES = {
    // Enemies
    GOON: 'goon',
    FLYER: 'flyer',
    TANKER: 'tanker',
    TRADE_MOB: 'tradeMob',

    // Bosses
    TRADE_BOSS: 'tradeBoss',

    // Pickups
    COIN: 'coin',
    HEALTH: 'health',
    SUPPLY_TOKEN: 'supplyToken',
    WAGE_BADGE: 'wageBadge',
    NEGOTIATION_KEY: 'negotiationKey',

    // Power-ups
    TARIFF_BLASTER: 'tariffBlaster',
    BUY_AMERICAN_BOOTS: 'buyAmericanBoots',
    TAX_CUT_JETPACK: 'taxCutJetpack',

    // Hazards
    DEREGULATION_FOG: 'deregulationFog',
    DEBT_GHOST: 'debtGhost',

    // Level elements
    BORDER_WALL: 'borderWall',
    H1B_GATE: 'h1bGate',
    CHECKPOINT: 'checkpoint',
    LADDER: 'ladder',
    TUNNEL: 'tunnel',
} as const;

export const CODEX_ENTRIES = [
    {
        id: 'tariff_blaster',
        title: 'Tariff Blaster',
        description: 'Fires short-range "duty stamps" that temporarily slow trade mobs. Enemies affected drop Supply Tokens.',
        inspiration: 'Inspired by Section 301 tariff actions.',
    },
    {
        id: 'h1b_gate',
        title: 'H-1B Gate',
        description: 'Doors requiring Wage Tier Badges earned through time trial challenges.',
        inspiration: 'Inspired by wage-based selection proposals.',
    },
    {
        id: 'buy_american_boots',
        title: 'Buy American Boots',
        description: 'Increases traction on slippery platforms and boosts jump control for 30 seconds.',
        inspiration: 'Inspired by "Buy American, Hire American" branding.',
    },
    {
        id: 'tax_cut_jetpack',
        title: 'Tax Cut Jetpack',
        description: 'Provides short burst hover. Consumes Deficit Fuel. Overuse spawns Debt Ghosts.',
        inspiration: 'Inspired by fiscal policy debates.',
    },
    {
        id: 'deregulation_fog',
        title: 'Deregulation Fog',
        description: 'Reduces visibility, requiring careful platforming.',
        inspiration: 'Inspired by regulatory rollback discussions.',
    },
    {
        id: 'border_wall',
        title: 'Border Wall',
        description: 'Tall barriers requiring ladders, tunnels, or Negotiation Keys to bypass.',
        inspiration: 'Inspired by border security proposals.',
    },
    {
        id: 'tweet_storm',
        title: 'Tweet Storm',
        description: 'Random events spawning effects like wind gusts or enemy speed-ups.',
        inspiration: 'Inspired by social media communication styles.',
    },
    {
        id: 'trade_deal_boss',
        title: 'Trade Deal Boss',
        description: 'Boss with phases: tariff volley, negotiation fake-out, supply chain slam.',
        inspiration: 'Inspired by international trade negotiations.',
    },
] as const;

export const TWEET_STORM_EFFECTS = [
    { type: 'wind', text: '"PRESIDENTIAL WIND!" - Gusts push platforms!', duration: 5000 },
    { type: 'speedUp', text: '"TREMENDOUS SPEED!" - Enemies move faster!', duration: 5000 },
    { type: 'coinMultiplier', text: '"BEST ECONOMY!" - Double coins!', duration: 8000 },
    { type: 'slowMotion', text: '"TIME FOR A DEAL!" - Everything slows down!', duration: 4000 },
    { type: 'invertControls', text: '"FAKE DIRECTIONS!" - Controls inverted!', duration: 3000 },
] as const;
