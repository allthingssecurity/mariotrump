/**
 * Preload Scene - Load all game assets
 */

import Phaser from 'phaser';
import { SpriteGenerator } from '../utils/SpriteGenerator';
import { WORLD_CONFIG } from '../config/GameConfig';

export class PreloadScene extends Phaser.Scene {
    private loadingBar!: Phaser.GameObjects.Graphics;
    private progressBar!: Phaser.GameObjects.Graphics;

    constructor() {
        super({ key: 'PreloadScene' });
    }

    preload(): void {
        // Create loading UI
        this.createLoadingUI();

        // Update loading bar on HTML side
        this.load.on('progress', (value: number) => {
            this.progressBar.clear();
            this.progressBar.fillStyle(0xe94560, 1);
            this.progressBar.fillRect(252, 282, 296 * value, 16);

            // Update HTML loading bar
            const htmlBar = document.getElementById('loading-bar');
            if (htmlBar) {
                htmlBar.style.width = `${value * 100}%`;
            }
        });

        this.load.on('complete', () => {
            this.progressBar.destroy();
            this.loadingBar.destroy();
        });

        // Generate all sprites procedurally
        this.generateSprites();

        // Load level data
        this.loadLevels();
    }

    private createLoadingUI(): void {
        const { width, height } = this.scale;

        this.loadingBar = this.add.graphics();
        this.loadingBar.fillStyle(0x16213e, 1);
        this.loadingBar.fillRect(250, 280, 300, 20);

        this.progressBar = this.add.graphics();

        this.add.text(width / 2, height / 2 - 50, 'Loading Game Assets...', {
            fontSize: '16px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);
    }

    private generateSprites(): void {
        const generator = new SpriteGenerator(this);

        // Generate player sprite
        generator.generatePlayerSprite('player', 32, 48);
        generator.generatePlayerSprite('player_crouch', 32, 32);
        generator.generatePlayerSprite('player_jump', 32, 48);
        generator.generatePlayerSprite('player_dash', 40, 48);

        // Generate tiles
        generator.generateTileSprite('tile_ground', 0x8b7355, 32);
        generator.generateTileSprite('tile_brick', 0xcd853f, 32);
        generator.generateTileSprite('tile_platform', 0x4a4a4a, 32);
        generator.generateTileSprite('tile_ice', 0x87ceeb, 32);
        generator.generateTileSprite('tile_border_wall', 0x696969, 32);

        // Generate enemies
        generator.generateGoonSprite('enemy_goon', 32, 32);
        generator.generateFlyerSprite('enemy_flyer', 32, 32);
        generator.generateTankerSprite('enemy_tanker', 48, 48);
        generator.generateTradeMobSprite('enemy_trade_mob', 32, 32);
        generator.generateBossSprite('boss_trade', 96, 96);

        // Generate pickups
        generator.generateCoinSprite('pickup_coin', 16);
        generator.generateHealthSprite('pickup_health', 24);
        generator.generateTokenSprite('pickup_supply_token', 20, 0xffd700);
        generator.generateTokenSprite('pickup_wage_badge', 20, 0x3498db);
        generator.generateKeySprite('pickup_negotiation_key', 24);

        // Generate power-ups
        generator.generatePowerUpSprite('powerup_tariff_blaster', 24, 0xe74c3c);
        generator.generatePowerUpSprite('powerup_buy_american', 24, 0x3498db);
        generator.generatePowerUpSprite('powerup_tax_jetpack', 24, 0x2ecc71);

        // Generate projectiles
        generator.generateProjectileSprite('projectile_duty_stamp', 16);
        generator.generateProjectileSprite('projectile_boss', 24);

        // Generate effects
        generator.generateFogSprite('effect_fog', 64, 64);
        generator.generateGhostSprite('effect_debt_ghost', 32, 32);

        // Generate UI elements
        generator.generateHeartSprite('ui_heart', 24);
        generator.generateHeartSprite('ui_heart_empty', 24, true);
        generator.generateCheckpointSprite('checkpoint', 32, 48);
        generator.generateCheckpointSprite('checkpoint_active', 32, 48, true);
        generator.generateLadderSprite('ladder', 32, 32);
        generator.generateGateSprite('h1b_gate', 32, 64);
        generator.generateGateSprite('h1b_gate_open', 32, 64, true);

        // Generate backgrounds
        generator.generateBackground('bg_city', 800, 600, 'urban');
        generator.generateBackground('bg_capitol', 800, 600, 'political');
        generator.generateBackground('bg_resort', 800, 600, 'resort');
        generator.generateParallaxLayer('parallax_1', 800, 200, 0x2c3e50);
        generator.generateParallaxLayer('parallax_2', 800, 200, 0x1a1a2e);
        generator.generateParallaxLayer('parallax_3', 800, 200, 0x0f3460);

        // Generate mobile controls
        generator.generateButtonSprite('btn_left', 48);
        generator.generateButtonSprite('btn_right', 48);
        generator.generateButtonSprite('btn_jump', 48);
        generator.generateButtonSprite('btn_action', 48);
        generator.generateButtonSprite('btn_dash', 48);
    }

    private loadLevels(): void {
        // Load all level JSON files
        for (let world = 1; world <= WORLD_CONFIG.worlds.length; world++) {
            for (let level = 1; level <= 4; level++) {

                // Levels will be generated at runtime
            }
        }
    }

    create(): void {
        // Hide HTML loading screen
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => loadingScreen.remove(), 500);
        }

        // Transition to menu
        this.scene.start('MenuScene');
    }
}
