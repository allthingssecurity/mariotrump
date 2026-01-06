/**
 * GameScene - Main gameplay scene
 */

import Phaser from 'phaser';
import { GAME_CONFIG, COLORS } from '../config/GameConfig';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Pickup } from '../entities/Pickup';
import { Boss } from '../entities/Boss';
import { LevelGenerator } from '../utils/LevelGenerator';
import { TweetStormManager } from '../systems/TweetStormManager';
import { AudioManager } from '../systems/AudioManager';

export class GameScene extends Phaser.Scene {
    // Core entities
    public player!: Player;

    // Groups
    public enemies!: Phaser.Physics.Arcade.Group;
    public pickups!: Phaser.Physics.Arcade.Group;
    public projectiles!: Phaser.Physics.Arcade.Group;
    public enemyProjectiles!: Phaser.Physics.Arcade.Group;
    public hazards!: Phaser.Physics.Arcade.Group;
    public checkpoints!: Phaser.Physics.Arcade.StaticGroup;
    public gates!: Phaser.Physics.Arcade.StaticGroup;
    public ladders!: Phaser.Physics.Arcade.StaticGroup;

    // Tilemap
    public map!: Phaser.Tilemaps.Tilemap;
    public groundLayer!: Phaser.Tilemaps.TilemapLayer | null;
    public platformLayer!: Phaser.Tilemaps.TilemapLayer | null;
    public decorationLayer!: Phaser.Tilemaps.TilemapLayer | null;

    // Systems
    public tweetStormManager!: TweetStormManager;
    public audioManager!: AudioManager;

    // State
    public isPaused: boolean = false;
    public isLevelComplete: boolean = false;
    public currentBoss: Boss | null = null;
    private levelTime: number = 0;
    private debugMode: boolean = false;
    private debugGraphics!: Phaser.GameObjects.Graphics;

    // Backgrounds
    private backgrounds: Phaser.GameObjects.Image[] = [];
    private parallaxLayers: Phaser.GameObjects.TileSprite[] = [];

    // Effects
    private fogOverlay!: Phaser.GameObjects.Graphics;
    private deregulationFogActive: boolean = false;
    private lastGateInteractionTime: number = 0;
    private lastQuoteTime: number = 0;

    constructor() {
        super({ key: 'GameScene' });
    }

    create(): void {
        // Reset state
        this.isPaused = false;
        this.isLevelComplete = false;
        this.currentBoss = null;

        // Get current level info
        const currentWorld = this.registry.get('currentWorld') as number || 1;
        const currentLevel = this.registry.get('currentLevel') as number || 1;

        // Generate/load level
        this.createLevel(currentWorld, currentLevel);

        // Setup camera
        this.setupCamera();

        // Create parallax backgrounds
        this.createBackgrounds(currentWorld);

        // Initialize groups
        this.initializeGroups();

        // Create player
        this.createPlayer();

        // Spawn enemies and pickups from level data
        this.spawnEntities();

        // Setup collisions
        this.setupCollisions();

        // Setup input
        this.setupInput();

        // Initialize tweet storm system
        this.tweetStormManager = new TweetStormManager(this);

        // Initialize audio manager
        this.audioManager = new AudioManager(this);

        // Debug graphics
        this.debugGraphics = this.add.graphics();

        // Create fog overlay for deregulation fog
        this.createFogOverlay();

        // Start level timer
        this.levelTime = 0;

        // Check for checkpoint restore
        this.checkCheckpointRestore();

        // Emit scene ready event
        this.events.emit('sceneReady');
    }

    private createLevel(world: number, level: number): void {
        // Generate level using procedural generator
        const generator = new LevelGenerator(this);
        const levelData = generator.generateLevel(world, level);

        // Create tilemap from generated data
        this.map = this.make.tilemap({
            data: levelData.tiles,
            tileWidth: GAME_CONFIG.tileSize,
            tileHeight: GAME_CONFIG.tileSize,
        });

        // Add tilesets
        const groundTileset = this.map.addTilesetImage('tiles', 'tile_ground', 32, 32, 0, 0);

        if (groundTileset) {
            // Create layers
            this.groundLayer = this.map.createLayer(0, groundTileset, 0, 0);

            if (this.groundLayer) {
                // Set collision for solid tiles
                this.groundLayer.setCollisionByExclusion([-1, 0]);

                // Store entity positions
                this.registry.set('levelEntities', levelData.entities);
                this.registry.set('levelWidth', levelData.width);
                this.registry.set('levelHeight', levelData.height);
            }
        }

        // Set world bounds
        this.physics.world.setBounds(0, 0, levelData.width * 32, levelData.height * 32);
    }

    private setupCamera(): void {
        const levelWidth = (this.registry.get('levelWidth') as number || 50) * 32;
        const levelHeight = (this.registry.get('levelHeight') as number || 20) * 32;

        this.cameras.main.setBounds(0, 0, levelWidth, levelHeight);
        this.cameras.main.setBackgroundColor(COLORS.background);

        // Camera deadzone for smoother following
        this.cameras.main.setDeadzone(
            GAME_CONFIG.cameraDeadzone.width,
            GAME_CONFIG.cameraDeadzone.height
        );
    }

    private createBackgrounds(world: number): void {

        const bgKey = world === 1 ? 'bg_city' : world === 2 ? 'bg_capitol' : 'bg_resort';

        // Static background
        const bg = this.add.image(0, 0, bgKey)
            .setOrigin(0, 0)
            .setScrollFactor(0)
            .setDepth(-100);
        this.backgrounds.push(bg);

        // Parallax layers
        for (let i = 1; i <= 3; i++) {
            const layer = this.add.tileSprite(
                0,
                this.scale.height - 150,
                this.scale.width,
                150,
                `parallax_${i}`
            )
                .setOrigin(0, 0)
                .setScrollFactor(0)
                .setDepth(-90 + i)
                .setAlpha(0.5 + i * 0.1);

            this.parallaxLayers.push(layer);
        }
    }

    private initializeGroups(): void {
        this.enemies = this.physics.add.group({
            classType: Enemy,
            runChildUpdate: true,
        });

        this.pickups = this.physics.add.group({
            classType: Pickup,
            runChildUpdate: true,
        });

        this.projectiles = this.physics.add.group({
            classType: Phaser.Physics.Arcade.Image,
            maxSize: 20,
        });

        this.enemyProjectiles = this.physics.add.group({
            classType: Phaser.Physics.Arcade.Image,
            maxSize: 30,
        });

        this.hazards = this.physics.add.group();

        this.checkpoints = this.physics.add.staticGroup();
        this.gates = this.physics.add.staticGroup();
        this.ladders = this.physics.add.staticGroup();
    }

    private createPlayer(): void {
        const startX = 100;
        const startY = 400;

        this.player = new Player(this, startX, startY);
        this.add.existing(this.player);
        this.physics.add.existing(this.player);

        // Camera follow
        this.cameras.main.startFollow(this.player, true,
            GAME_CONFIG.cameraLerpX,
            GAME_CONFIG.cameraLerpY
        );
    }

    private spawnEntities(): void {
        const entities = this.registry.get('levelEntities') as any[] || [];

        entities.forEach(entity => {
            switch (entity.type) {
                case 'coin':
                    this.spawnCoin(entity.x, entity.y);
                    break;
                case 'health':
                    this.spawnHealth(entity.x, entity.y);
                    break;
                case 'enemy_goon':
                    this.spawnEnemy(entity.x, entity.y, 'goon');
                    break;
                case 'enemy_flyer':
                    this.spawnEnemy(entity.x, entity.y, 'flyer');
                    break;
                case 'enemy_tanker':
                    this.spawnEnemy(entity.x, entity.y, 'tanker');
                    break;
                case 'enemy_trade_mob':
                    this.spawnEnemy(entity.x, entity.y, 'tradeMob');
                    break;
                case 'powerup_tariff':
                    this.spawnPowerUp(entity.x, entity.y, 'tariffBlaster');
                    break;
                case 'powerup_boots':
                    this.spawnPowerUp(entity.x, entity.y, 'buyAmericanBoots');
                    break;
                case 'powerup_jetpack':
                    this.spawnPowerUp(entity.x, entity.y, 'taxCutJetpack');
                    break;
                case 'checkpoint':
                    this.spawnCheckpoint(entity.x, entity.y);
                    break;
                case 'h1b_gate':
                    this.spawnH1BGate(entity.x, entity.y);
                    break;
                case 'border_wall':
                    this.spawnBorderWall(entity.x, entity.y);
                    break;
                case 'ladder':
                    this.spawnLadder(entity.x, entity.y);
                    break;
                case 'boss':
                    this.spawnBoss(entity.x, entity.y);
                    break;
                case 'deregulation_fog':
                    this.activateDeregulationFog();
                    break;
                case 'goal':
                    this.spawnGoal(entity.x, entity.y);
                    break;
            }
        });
    }

    public spawnCoin(x: number, y: number): Pickup {
        const coin = new Pickup(this, x, y, 'pickup_coin', 'coin');
        this.pickups.add(coin);
        this.add.existing(coin);

        // Ensure gravity is disabled for static level coins
        if (coin.body) {
            (coin.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
            (coin.body as Phaser.Physics.Arcade.Body).setImmovable(true);
        }

        return coin;
    }

    private spawnHealth(x: number, y: number): void {
        const health = new Pickup(this, x, y, 'pickup_health', 'health');
        this.pickups.add(health);
        this.add.existing(health);

        if (health.body) {
            (health.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
            (health.body as Phaser.Physics.Arcade.Body).setImmovable(true);
        }
    }

    private spawnPowerUp(x: number, y: number, type: string): void {
        const key = type === 'tariffBlaster' ? 'powerup_tariff_blaster' :
            type === 'buyAmericanBoots' ? 'powerup_buy_american' :
                'powerup_tax_jetpack';
        const powerUp = new Pickup(this, x, y, key, type);
        this.pickups.add(powerUp);
        this.add.existing(powerUp);

        if (powerUp.body) {
            (powerUp.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
            (powerUp.body as Phaser.Physics.Arcade.Body).setImmovable(true);
        }
    }

    private spawnEnemy(x: number, y: number, type: string): void {
        const textureMap: Record<string, string> = {
            'goon': 'enemy_goon',
            'flyer': 'enemy_flyer',
            'tanker': 'enemy_tanker',
            'tradeMob': 'enemy_trade_mob',
        };

        const enemy = new Enemy(this, x, y, textureMap[type] || 'enemy_goon', type);
        this.enemies.add(enemy);
        this.add.existing(enemy);
    }

    private spawnCheckpoint(x: number, y: number): void {
        const checkpoint = this.physics.add.staticImage(x, y, 'checkpoint');
        checkpoint.setData('activated', false);
        this.checkpoints.add(checkpoint);

        // Floating animation
        this.tweens.add({
            targets: checkpoint,
            y: y - 5,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    }

    private spawnH1BGate(x: number, y: number): void {
        const gate = this.physics.add.staticImage(x, y, 'h1b_gate');
        gate.setData('type', 'h1b_gate');
        gate.setData('requiredBadges', 1);
        this.gates.add(gate);
    }

    private spawnBorderWall(x: number, y: number): void {
        const wall = this.physics.add.staticImage(x, y, 'tile_border_wall');
        wall.setData('type', 'border_wall');
        this.gates.add(wall);
    }

    private spawnLadder(x: number, y: number): void {
        const ladder = this.physics.add.staticImage(x, y, 'ladder');
        ladder.setData('type', 'ladder');
        this.ladders.add(ladder);
    }

    private spawnBoss(x: number, y: number): void {
        this.currentBoss = new Boss(this, x, y, 'boss_trade');
        this.enemies.add(this.currentBoss);
        this.add.existing(this.currentBoss);

        // Notify player
        this.events.emit('showNotification', 'BOSS APPROACHING!');
    }

    private spawnGoal(x: number, y: number): void {
        const goal = this.physics.add.staticImage(x, y, 'checkpoint_active');
        goal.setData('type', 'goal');

        // Goal pulsing effect
        this.tweens.add({
            targets: goal,
            alpha: { from: 1, to: 0.6 },
            scaleX: { from: 1, to: 1.1 },
            scaleY: { from: 1, to: 1.1 },
            duration: 500,
            yoyo: true,
            repeat: -1,
        });

        // Collision with goal
        this.physics.add.overlap(this.player, goal, () => {
            if (!this.isLevelComplete) {
                this.completeLevel();
            }
        });
    }

    private setupCollisions(): void {
        // Player vs ground
        if (this.groundLayer) {
            this.physics.add.collider(this.player, this.groundLayer);
            this.physics.add.collider(this.enemies, this.groundLayer);
        }

        // Player vs enemies
        this.physics.add.overlap(this.player, this.enemies,
            (player, enemy) => this.handlePlayerEnemyCollision(player as Player, enemy as Enemy)
        );

        // Player vs pickups
        this.physics.add.overlap(this.player, this.pickups,
            (player, pickup) => this.handlePickupCollection(player as Player, pickup as Pickup)
        );

        // Player projectiles vs enemies
        this.physics.add.overlap(this.projectiles, this.enemies,
            (projectile, enemy) => this.handleProjectileHit(projectile as Phaser.Physics.Arcade.Image, enemy as Enemy)
        );

        // Enemy projectiles vs player
        this.physics.add.overlap(this.player, this.enemyProjectiles,
            (player, projectile) => this.handlePlayerHit(player as Player, projectile as Phaser.Physics.Arcade.Image)
        );

        // Player vs checkpoints
        this.physics.add.overlap(this.player, this.checkpoints,
            (_player, checkpoint) => this.activateCheckpoint(checkpoint as Phaser.Physics.Arcade.Sprite)
        );

        // Player vs gates
        this.physics.add.collider(this.player, this.gates,
            (_player, gate) => this.handleGateInteraction(gate as Phaser.Physics.Arcade.Image)
        );

        // Player vs ladders
        this.physics.add.overlap(this.player, this.ladders,
            (player, _ladder) => this.handleLadderInteraction(player as Player)
        );
    }

    private handlePlayerEnemyCollision(player: Player, enemy: Enemy): void {
        if (player.isInvincible) return;

        // Check if player is stomping (above enemy and moving down)
        const playerBottom = player.body!.bottom;
        const enemyTop = (enemy.body as Phaser.Physics.Arcade.Body).top;
        const playerVelY = (player.body as Phaser.Physics.Arcade.Body).velocity.y;

        if (playerBottom <= enemyTop + 10 && playerVelY > 0) {
            // Stomp enemy
            enemy.takeDamage(1);
            player.bounce();
            this.addScore(GAME_CONFIG.enemyKillValue);
            this.audioManager.playSound('kill');
            this.showFloatingText(enemy.x, enemy.y, `+${GAME_CONFIG.enemyKillValue}`);
        } else {
            // Player takes damage
            player.takeDamage();
            this.audioManager.playSound('hit');
        }
    }

    private handlePickupCollection(_player: Player, pickup: Pickup): void {
        const type = pickup.getData('type');
        pickup.collect();
        this.audioManager.playSound('coin');

        if (type === 'coin') {
            const now = this.time.now;
            // Debounce quotes to prevent overlapping text blur
            if (now - this.lastQuoteTime > 300) {
                const quotes = [
                    "HUGE!", "TREMENDOUS!", "BILLIONS!", "STONKS!",
                    "MAGA!", "WINNING!", "SO RICH!", "BEST ECONOMY!",
                    "YUUUGE!", "MONEY!", "AMERICA FIRST!", "JOBS!"
                ];
                const quote = Phaser.Utils.Array.GetRandom(quotes);
                // Add slight random offset to prevent stacking
                const offsetX = Phaser.Math.Between(-20, 20);
                const offsetY = Phaser.Math.Between(-20, 0);
                this.showFloatingText(pickup.x + offsetX, pickup.y + offsetY, quote);
                this.lastQuoteTime = now;
            }
        } else {
            this.showFloatingText(pickup.x, pickup.y, `+${GAME_CONFIG.coinValue}`);
        }

        if (type === 'tariffBlaster') {
            this.showExecutiveOrder("TARIFFS ENACTED!", "SHOOT TO TAX IMPORTS!");
        }
    }

    private handleProjectileHit(projectile: Phaser.Physics.Arcade.Image, enemy: Enemy): void {
        // Tariff blaster slows trade mobs
        if (enemy.enemyType === 'tradeMob' && projectile.getData('type') === 'tariff') {
            enemy.applySlowEffect(2000);

            // Drop supply token
            const token = new Pickup(this, enemy.x, enemy.y, 'pickup_supply_token', 'supplyToken');
            this.pickups.add(token);
            this.add.existing(token);

            if (token.body) {
                (token.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
                (token.body as Phaser.Physics.Arcade.Body).setImmovable(true);
            }
        }

        enemy.takeDamage(1);
        projectile.destroy();
        this.audioManager.playSound('hit');
    }

    private handlePlayerHit(player: Player, projectile: Phaser.Physics.Arcade.Image): void {
        if (!player.isInvincible) {
            player.takeDamage();
            projectile.destroy();

            // Show political setback
            const setbacks = ["FAKE NEWS!", "SUBPOENA!", "SC RULING!", "BAD POLLS!", "LEAK!"];
            const text = Phaser.Utils.Array.GetRandom(setbacks);
            this.showFloatingText(player.x, player.y - 40, text);
        }
    }

    // ... (keep activateCheckpoint)

    private activateCheckpoint(checkpoint: Phaser.Physics.Arcade.Sprite): void {
        if (checkpoint.getData('activated')) return;

        checkpoint.setData('activated', true);
        checkpoint.setTexture('checkpoint_active');

        // Restore health
        this.registry.set('health', GAME_CONFIG.maxHealth);

        // Save checkpoint data
        this.registry.set('checkpointData', {
            x: checkpoint.x,
            y: checkpoint.y,
            world: this.registry.get('currentWorld'),
            level: this.registry.get('currentLevel'),
            score: this.registry.get('score'),
            health: GAME_CONFIG.maxHealth, // Save with full health
            coins: this.registry.get('coins'),
        });

        // Visual feedback
        this.cameras.main.flash(100, 255, 255, 255);

        // Show notification
        this.events.emit('showNotification', 'CHECKPOINT! HEALTH RESTORED!');
        this.audioManager.playSound('powerup');
        this.showFloatingText(checkpoint.x, checkpoint.y, 'HEALTH RESTORED!');
    }

    private handleGateInteraction(gate: Phaser.Physics.Arcade.Image): void {
        const now = this.time.now;
        if (now - this.lastGateInteractionTime < 1000) return;

        const gateType = gate.getData('type');

        if (gateType === 'h1b_gate') {
            const requiredBadges = gate.getData('requiredBadges') || 1;
            const playerBadges = this.registry.get('wageBadges') as number || 0;

            if (playerBadges >= requiredBadges) {
                // Open gate
                gate.setTexture('h1b_gate_open');
                gate.body!.enable = false;
                this.events.emit('showNotification', 'GATE OPENED!');
            } else {
                this.lastGateInteractionTime = now;
                this.showExecutiveOrder("H-1B RESTRICTION!", `NEED ${requiredBadges} WAGE BADGE!`);
            }
        } else if (gateType === 'border_wall') {
            const hasKey = this.registry.get('negotiationKeys') as number || 0;

            if (hasKey > 0) {
                gate.destroy();
                this.registry.set('negotiationKeys', hasKey - 1);
                this.events.emit('showNotification', 'WALL BYPASSED!');
            } else {
                this.lastGateInteractionTime = now;
                this.showExecutiveOrder("BORDER WALL!", "NEED NEGOTIATION KEY!");
            }
        }
    }

    private showExecutiveOrder(title: string, subtitle: string): void {
        const { width, height } = this.scale;

        const container = this.add.container(width / 2, height / 2).setScrollFactor(0).setDepth(2000);

        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.9);
        bg.fillRoundedRect(-300, -100, 600, 200, 16);
        bg.lineStyle(4, 0xe94560);
        bg.strokeRoundedRect(-300, -100, 600, 200, 16);

        const titleText = this.add.text(0, -40, title, {
            fontSize: '32px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
            align: 'center'
        }).setOrigin(0.5);

        const subText = this.add.text(0, 40, subtitle, {
            fontSize: '16px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
            align: 'center'
        }).setOrigin(0.5);

        container.add([bg, titleText, subText]);
        container.setScale(0);

        this.tweens.add({
            targets: container,
            scaleX: 1,
            scaleY: 1,
            duration: 300,
            ease: 'Back.out',
            onComplete: () => {
                this.time.delayedCall(2000, () => {
                    this.tweens.add({
                        targets: container,
                        scaleX: 0,
                        scaleY: 0,
                        duration: 300,
                        ease: 'Back.in',
                        onComplete: () => container.destroy()
                    });
                });
            }
        });
    }

    private handleLadderInteraction(player: Player): void {
        player.onLadder = true;
    }

    private checkCheckpointRestore(): void {
        const checkpointData = this.registry.get('checkpointData');

        if (checkpointData) {
            const currentWorld = this.registry.get('currentWorld');
            const currentLevel = this.registry.get('currentLevel');

            if (checkpointData.world === currentWorld && checkpointData.level === currentLevel) {
                // Restore to checkpoint
                this.player.setPosition(checkpointData.x, checkpointData.y);
                this.registry.set('score', checkpointData.score);
                this.registry.set('health', checkpointData.health);
                this.registry.set('coins', checkpointData.coins);
            }
        }

    }

    private createFogOverlay(): void {
        this.fogOverlay = this.add.graphics();
        this.fogOverlay.setScrollFactor(0);
        this.fogOverlay.setDepth(100);
        this.fogOverlay.setAlpha(0);
    }

    public activateDeregulationFog(): void {
        this.deregulationFogActive = true;

        // Create fog effect that follows camera
        this.tweens.add({
            targets: this.fogOverlay,
            alpha: 0.7,
            duration: 2000,
        });
    }

    public deactivateDeregulationFog(): void {
        this.deregulationFogActive = false;

        this.tweens.add({
            targets: this.fogOverlay,
            alpha: 0,
            duration: 1000,
        });
    }

    private setupInput(): void {
        // Pause
        this.input.keyboard?.on('keydown-ESC', () => {
            this.pauseGame();
        });

        this.input.keyboard?.on('keydown-P', () => {
            this.pauseGame();
        });

        // Debug mode
        this.input.keyboard?.on('keydown-BACKTICK', () => {
            this.toggleDebugMode();
        });
    }

    private pauseGame(): void {
        this.scene.pause();
        this.scene.launch('PauseScene');
    }

    private toggleDebugMode(): void {
        this.debugMode = !this.debugMode;
        window.debugMode = this.debugMode;
        this.physics.world.drawDebug = this.debugMode;

        if (this.debugMode) {
            this.physics.world.debugGraphic?.setAlpha(1);
        } else {
            this.debugGraphics.clear();
            this.physics.world.debugGraphic?.setAlpha(0);
        }
    }

    public addScore(points: number): void {
        const currentScore = this.registry.get('score') as number || 0;
        this.registry.set('score', currentScore + points);
    }

    private completeLevel(): void {
        console.log('Level Complete triggered');
        this.isLevelComplete = true;

        // Calculate time bonus
        const timeBonus = Math.max(0, (300 - this.levelTime) * GAME_CONFIG.timeBonusMultiplier);
        this.addScore(timeBonus);

        // Mark level as complete
        const currentWorld = this.registry.get('currentWorld') as number;
        const currentLevel = this.registry.get('currentLevel') as number;
        const completedLevels = this.registry.get('completedLevels') as string[] || [];
        const levelKey = `${currentWorld}-${currentLevel}`;

        if (!completedLevels.includes(levelKey)) {
            completedLevels.push(levelKey);
            this.registry.set('completedLevels', completedLevels);
        }

        // Save game
        this.saveGame();

        // Check for next level
        const isBossLevel = currentLevel === 4;

        if (isBossLevel) {
            // World complete
            if (currentWorld === 3) {
                // Game complete!
                this.scene.stop('UIScene');
                this.scene.start('VictoryScene');
            } else {
                // Next world
                this.showLevelCompleteMessage("WORLD COMPLETE!", () => {
                    this.registry.set('currentWorld', currentWorld + 1);
                    this.registry.set('currentLevel', 1);
                    this.registry.set('checkpointData', null);
                    this.showWorldTransition(currentWorld + 1);
                });
            }
        } else {
            // Next level
            const policy = this.getPolicyForLevel(currentWorld, currentLevel);
            this.showLevelCompleteMessage("POLICY ENACTED!", () => {
                this.registry.set('currentLevel', currentLevel + 1);
                this.registry.set('checkpointData', null);
                this.scene.restart();
            }, policy);
        }
    }

    private showLevelCompleteMessage(text: string, callback: () => void, subtext: string = ""): void {
        const { width, height } = this.scale;

        // Main text
        const msg = this.add.text(width / 2, height / 2 - 20, text, {
            fontSize: '32px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(1000);

        // Subtext (Policy Name)
        if (subtext) {
            const sub = this.add.text(width / 2, height / 2 + 30, subtext, {
                fontSize: '16px',
                color: '#ffd700',
                fontFamily: '"Press Start 2P", monospace',
                stroke: '#000000',
                strokeThickness: 3,
                align: 'center'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(1000);

            this.tweens.add({
                targets: sub,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 500,
                yoyo: true,
                repeat: 1
            });
        }

        this.tweens.add({
            targets: msg,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 500,
            yoyo: true,
            repeat: 1,
            onComplete: () => {
                this.time.delayedCall(1500, callback);
            }
        });
    }

    private getPolicyForLevel(world: number, level: number): string {
        const policies = [
            "BORDER WALL FUNDED",
            "TARIFFS APPROVED",
            "TAX CUTS PASSED",
            "DEREGULATION SIGNED",
            "TRADE DEAL SECURED",
            "ENERGY INDEPENDENCE",
            "SPACE FORCE LAUNCHED",
            "JUDGES APPOINTED",
            "MANDATES ENDED",
            "AMERICA FIRST!"
        ];
        // Map level to policy deterministically
        const index = ((world - 1) * 3 + (level - 1)) % policies.length;
        return policies[index];
    }

    private showWorldTransition(_nextWorld: number): void {


        // Fade out
        this.cameras.main.fadeOut(1000);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.restart();
        });
    }

    private saveGame(): void {
        const saveData = {
            score: this.registry.get('score'),
            lives: this.registry.get('lives'),
            health: this.registry.get('health'),
            coins: this.registry.get('coins'),
            currentWorld: this.registry.get('currentWorld'),
            currentLevel: this.registry.get('currentLevel'),
            completedLevels: this.registry.get('completedLevels'),
            supplyTokens: this.registry.get('supplyTokens'),
            wageBadges: this.registry.get('wageBadges'),
            negotiationKeys: this.registry.get('negotiationKeys'),
        };

        localStorage.setItem('mariotrump_save', JSON.stringify(saveData));
    }

    update(time: number, delta: number): void {
        if (this.isPaused || this.isLevelComplete) return;

        // Update level time
        this.levelTime += delta / 1000;
        this.registry.set('levelTime', Math.floor(this.levelTime));

        // Update player
        this.player.update(time, delta);

        // Update parallax backgrounds
        this.updateParallax();

        // Update fog if active
        if (this.deregulationFogActive) {
            this.updateFogEffect();
        }

        // Update tweet storm
        this.tweetStormManager.update(time, delta);

        // Update debug display
        if (this.debugMode) {
            this.updateDebugDisplay();
        }

        // Check for player death
        if (this.player.y > this.physics.world.bounds.height + 100) {
            this.playerDeath();
        }
    }

    private updateParallax(): void {
        const camX = this.cameras.main.scrollX;

        this.parallaxLayers.forEach((layer, index) => {
            layer.tilePositionX = camX * (0.1 + index * 0.1);
        });
    }

    private updateFogEffect(): void {
        this.fogOverlay.clear();

        // Draw radial gradient fog around player
        const playerX = this.player.x - this.cameras.main.scrollX;
        const playerY = this.player.y - this.cameras.main.scrollY;

        // Outer fog
        this.fogOverlay.fillStyle(0x333333, 0.8);
        this.fogOverlay.fillRect(0, 0, this.scale.width, this.scale.height);

        // Clear area around player
        this.fogOverlay.fillStyle(0x000000, 0);
        this.fogOverlay.fillCircle(playerX, playerY, 100);
    }

    private updateDebugDisplay(): void {
        this.debugGraphics.clear();

        // FPS counter
        this.debugGraphics.fillStyle(0x00ff00, 1);




        // Draw debug info (text would need a text object, this is simplified)
    }

    public playerDeath(): void {
        if (this.isPaused) return;

        const lives = this.registry.get('lives') as number;

        if (lives > 1) {
            // Lose a life but continue
            this.registry.set('lives', lives - 1);
            this.registry.set('health', GAME_CONFIG.maxHealth);
            this.audioManager.playSound('hit');

            // Show setback message
            this.showFloatingText(this.player.x, this.player.y, "POLLS DROPPING!");

            // Respawn at checkpoint or start
            const checkpointData = this.registry.get('checkpointData');
            if (checkpointData) {
                this.player.setPosition(checkpointData.x, checkpointData.y);
                this.player.reset();
                this.cameras.main.flash(500, 255, 0, 0);
            } else {
                this.scene.restart();
            }
        } else {
            // Game Over
            this.isPaused = true;
            this.audioManager.playSound('die');

            const failures = ["IMPEACHED!", "ELECTION LOST!", "DEEP STATE WINS!", "RECESSION!"];
            const text = Phaser.Utils.Array.GetRandom(failures);

            this.showExecutiveOrder("GAME OVER", text);

            this.time.delayedCall(2000, () => {
                this.scene.start('GameOverScene');
            });
        }
    }
    private showFloatingText(x: number, y: number, text: string): void {
        const floatingText = this.add.text(x, y - 20, text, {
            fontSize: '24px', // Slightly smaller for crispness
            color: '#39FF14', // Neon Green
            fontFamily: '"Press Start 2P", monospace',
            stroke: '#000000',
            strokeThickness: 4, // Reduced stroke
            resolution: 2 // Higher resolution for sharpness
        }).setOrigin(0.5).setDepth(2000);

        // Simple float up animation without scaling to avoid blur
        this.tweens.add({
            targets: floatingText,
            y: y - 100,
            alpha: { from: 1, to: 0 },
            duration: 1500,
            ease: 'Power2',
            onComplete: () => floatingText.destroy(),
        });
    }
}
