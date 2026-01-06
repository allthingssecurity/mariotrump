# MarioTrump - Satirical Platformer Parody

> **DISCLAIMER**: This is a parody/satire game. No affiliation with Nintendo or any political campaign. All mechanics are fictionalized representations for comedic purposes.

A 2D side-scrolling platformer built with Phaser.js, TypeScript, and Vite. Inspired by classic platformers but with satirical policy-themed mechanics.

## 🎮 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The game will open at `http://localhost:3000`

## 🕹️ Controls

| Action | Keyboard | Alternative |
|--------|----------|-------------|
| Move Left | ← Arrow | A |
| Move Right | → Arrow | D |
| Jump | Space | W / ↑ Arrow |
| Crouch | ↓ Arrow | S |
| Action (Fire) | Z | - |
| Dash | X | Shift |
| Pause | Esc | P |
| Debug Mode | ` (backtick) | - |

Mobile: On-screen touch buttons are available.

## 🌍 Game Worlds

### World 1: Trade Tower District (Levels 1-1 to 1-4)
Urban-themed levels with tall buildings and vertical challenges.

### World 2: Capitol Complex (Levels 2-1 to 2-4)
Political architecture with stairs and domes.

### World 3: Mar-a-Paradise Resort (Levels 3-1 to 3-4)
Resort theme with slippery ice platforms.

## 🎯 Game Mechanics

### Collectibles
- **Approval Points (Coins)** - Collect for score
- **Press Cycles (Health)** - 3 hits before losing a life
- **Supply Tokens** - Dropped by slowed Trade Mobs
- **Wage Badges** - Required for H-1B Gates
- **Negotiation Keys** - Bypass Border Walls

### Power-Ups

| Power-Up | Effect | Duration |
|----------|--------|----------|
| Tariff Blaster | Fire duty stamps that slow Trade Mobs | 15 sec |
| Buy American Boots | Better traction + jump boost | 30 sec |
| Tax Cut Jetpack | Hover ability, uses Deficit Fuel | Uses fuel |

### Hazards
- **Deregulation Fog** - Reduces visibility
- **Debt Ghosts** - Chase if jetpack fuel depleted
- **Border Walls** - Tall barriers requiring bypass

### Tweet Storm Events
Random events every 45-90 seconds:
- Wind gusts pushing platforms
- Enemy speed increases
- Double coin multiplier
- Slow motion
- Inverted controls

### Boss Fights
Each world ends with a Trade Deal Boss featuring three phases:
1. **Tariff Volley** - Spread projectile attacks
2. **Negotiation Fakeout** - Teleporting and homing missiles
3. **Supply Chain Slam** - Rapid fire + shockwave attacks

## 📖 Policy Codex

Access via Pause Menu → Codex. All mechanics include "Inspired by..." notes:

1. **Tariff Blaster** - Inspired by Section 301 tariff actions
2. **H-1B Gate** - Inspired by wage-based selection proposals
3. **Buy American Boots** - Inspired by "Buy American, Hire American" branding
4. **Tax Cut Jetpack** - Inspired by fiscal policy debates
5. **Deregulation Fog** - Inspired by regulatory rollback discussions
6. **Border Wall** - Inspired by border security proposals
7. **Tweet Storm** - Inspired by social media communication styles
8. **Trade Deal Boss** - Inspired by international trade negotiations

## 📚 References (Public Sources)

The game mechanics are loosely inspired by publicly reported policy initiatives. No factual claims are made beyond satirical representation.

- **USTR Section 301**: [ustr.gov/issue-areas/enforcement/section-301-investigations](https://ustr.gov/issue-areas/enforcement/section-301-investigations)
- **USCIS Buy American, Hire American**: [archived content on executive orders]
- **H-1B Reform Discussions**: Public reporting on wage-based selection rule proposals
- **Trade Negotiations**: General news coverage of international trade deals

## 🔧 Project Structure

```
phaser/
├── src/
│   ├── main.ts              # Entry point
│   ├── config/
│   │   └── GameConfig.ts    # Game constants
│   ├── scenes/
│   │   ├── BootScene.ts     # Initial setup
│   │   ├── PreloadScene.ts  # Asset loading
│   │   ├── MenuScene.ts     # Main menu
│   │   ├── GameScene.ts     # Main gameplay
│   │   ├── UIScene.ts       # HUD overlay
│   │   ├── PauseScene.ts    # Pause menu
│   │   ├── CodexScene.ts    # Policy codex
│   │   ├── GameOverScene.ts # Death screen
│   │   └── VictoryScene.ts  # Win screen
│   ├── entities/
│   │   ├── Player.ts        # Player character
│   │   ├── Enemy.ts         # Enemy types
│   │   ├── Pickup.ts        # Collectibles
│   │   └── Boss.ts          # Boss fights
│   ├── systems/
│   │   └── TweetStormManager.ts
│   └── utils/
│       ├── SpriteGenerator.ts  # Procedural sprites
│       └── LevelGenerator.ts   # Procedural levels
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎨 Design Notes

### Physics System
- Fixed timestep at 60 FPS using Phaser's arcade physics
- AABB collision with swept movement via tile bias
- Coyote time (100ms) for forgiving jumps
- Jump buffering (150ms) for responsive controls

### Camera System
- Smooth following with dead zone
- Lerping for X/Y axis (0.1 / 0.15)
- Pan for boss fights
- Flash/shake effects for feedback

### Tilemap System
- Grid-based with 32x32 tiles
- Procedurally generated layouts
- Collision by tile exclusion
- Entity spawning from level data

### Sprite Generation
- All sprites generated procedurally using Phaser Graphics
- No external assets required
- Caricature uses generic features (suit, tie, hair shape)
- Color palette based on theme per world

### Event System
- Tweet storms on random interval (45-90s)
- 5 effect types with UI ticker
- Registry-based state for cross-scene communication

## 🔮 Next Iterations

### Planned Features
1. **Controller Support** - Gamepad input mapping
2. **More Enemy Types** - Lobbyist, Pundit, Analyst
3. **Level Editor** - JSON-based with visual editor
4. **Leaderboards** - Local storage high scores
5. **Achievements** - Unlock badges for challenges
6. **Time Trial Mode** - Speedrun with ghost replays

### Technical Improvements
1. Object pooling for projectiles/particles
2. Better parallax with multiple depth layers
3. Animated sprites with frame-based animation
4. Audio manager with oscillator music tracks
5. Save/load system improvements

## 📝 Legal Notice

This project is intended as political satire and parody protected under fair use principles. It does not represent endorsement of any political position or candidate. All game mechanics are fictional exaggerations for comedic effect.

- **NO** copyrighted Nintendo assets, sprites, music, or level designs
- **NO** real person deepfakes or photorealistic depictions
- **NO** defamatory claims or factual assertions
- Generic cartoon caricature only

## 🙏 Credits

- Built with [Phaser 3](https://phaser.io/) - HTML5 Game Framework
- Bundled with [Vite](https://vitejs.dev/) - Next Generation Frontend Tooling
- Font: Press Start 2P from Google Fonts

---

*Made for educational and satirical purposes. Have fun!*
