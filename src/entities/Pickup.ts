/**
 * Pickup Entity - Coins, health, power-ups, and collectibles
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameConfig';
import type { GameScene } from '../scenes/GameScene';

type PickupType = 'coin' | 'health' | 'supplyToken' | 'wageBadge' | 'negotiationKey' |
    'tariffBlaster' | 'buyAmericanBoots' | 'taxCutJetpack';

export class Pickup extends Phaser.Physics.Arcade.Sprite {
    public gameScene: GameScene;
    public pickupType: PickupType;
    private floatOffset: number = 0;
    private startY: number;
    private collected: boolean = false;

    constructor(scene: GameScene, x: number, y: number, texture: string, type: string) {
        super(scene, x, y, texture);

        this.gameScene = scene;
        this.pickupType = type as PickupType;
        this.setData('type', type);
        this.startY = y;

        // Physics setup
        scene.physics.add.existing(this);

        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setAllowGravity(false);
        body.setImmovable(true);

        // Size based on type
        switch (this.pickupType) {
            case 'coin':
                body.setSize(14, 14);
                this.setScale(1);
                break;
            case 'health':
                body.setSize(20, 20);
                break;
            case 'supplyToken':
            case 'wageBadge':
                body.setSize(18, 18);
                break;
            case 'negotiationKey':
                body.setSize(20, 20);
                break;
            default:
                body.setSize(22, 22);
        }

        // Random float offset for variety
        this.floatOffset = Phaser.Math.Between(0, 1000);

        // Add glow effect for power-ups
        if (this.isPowerUp()) {
            this.addGlowEffect();
        }
    }

    private isPowerUp(): boolean {
        return ['tariffBlaster', 'buyAmericanBoots', 'taxCutJetpack'].includes(this.pickupType);
    }

    private addGlowEffect(): void {
        // Create pulsing glow
        this.scene.tweens.add({
            targets: this,
            alpha: { from: 1, to: 0.7 },
            scaleX: { from: 1, to: 1.1 },
            scaleY: { from: 1, to: 1.1 },
            duration: 500,
            yoyo: true,
            repeat: -1,
        });
    }

    preUpdate(time: number, delta: number): void {
        super.preUpdate(time, delta);

        if (!this.active || this.collected) return;

        // Safety check for startY
        if (this.startY === undefined || isNaN(this.startY)) {
            this.startY = this.y;
        }

        // Only float if gravity is disabled (static pickup)
        const body = this.body as Phaser.Physics.Arcade.Body;
        if (!body.allowGravity) {
            // Floating animation
            const floatY = Math.sin((time + this.floatOffset) * 0.003) * 5;
            this.y = this.startY + floatY;

            // Rotation for coins
            if (this.pickupType === 'coin') {
                this.setScale(Math.abs(Math.cos((time + this.floatOffset) * 0.005)));
            }
        }
    }

    public collect(): void {
        if (this.collected) return;
        this.collected = true;

        // Apply effect based on type
        switch (this.pickupType) {
            case 'coin':
                this.collectCoin();
                break;
            case 'health':
                this.collectHealth();
                break;
            case 'supplyToken':
                this.collectSupplyToken();
                break;
            case 'wageBadge':
                this.collectWageBadge();
                break;
            case 'negotiationKey':
                this.collectNegotiationKey();
                break;
            case 'tariffBlaster':
                this.collectTariffBlaster();
                break;
            case 'buyAmericanBoots':
                this.collectBuyAmericanBoots();
                break;
            case 'taxCutJetpack':
                this.collectTaxCutJetpack();
                break;
        }

        // Collection animation
        this.playCollectAnimation();
    }

    private collectCoin(): void {
        // Add to score and coins
        this.gameScene.addScore(GAME_CONFIG.coinValue);

        const coins = this.scene.registry.get('coins') as number || 0;
        this.scene.registry.set('coins', coins + 1);
    }

    private collectHealth(): void {
        const currentHealth = this.scene.registry.get('health') as number;

        if (currentHealth < GAME_CONFIG.maxHealth) {
            this.scene.registry.set('health', currentHealth + 1);
            this.gameScene.events.emit('showNotification', '+1 PRESS CYCLE!');
        } else {
            // Bonus points if at full health
            this.gameScene.addScore(500);
            this.gameScene.events.emit('showNotification', '+500 BONUS!');
        }
    }

    // ... (keep other collect methods)

    private collectSupplyToken(): void {
        const tokens = this.scene.registry.get('supplyTokens') as number || 0;
        this.scene.registry.set('supplyTokens', tokens + 1);
        this.gameScene.events.emit('showNotification', '+1 SUPPLY TOKEN!');
        this.gameScene.addScore(50);
    }

    private collectWageBadge(): void {
        const badges = this.scene.registry.get('wageBadges') as number || 0;
        this.scene.registry.set('wageBadges', badges + 1);
        this.gameScene.events.emit('showNotification', '+1 WAGE BADGE!');
        this.gameScene.addScore(100);
    }

    private collectNegotiationKey(): void {
        const keys = this.scene.registry.get('negotiationKeys') as number || 0;
        this.scene.registry.set('negotiationKeys', keys + 1);
        this.gameScene.events.emit('showNotification', '+1 NEGOTIATION KEY!');
        this.gameScene.addScore(150);
    }

    private collectTariffBlaster(): void {
        this.gameScene.player.activatePowerUp('tariffBlaster', GAME_CONFIG.tariffBlasterDuration);
        this.gameScene.events.emit('showNotification', 'TARIFF BLASTER ACTIVATED!');
        this.gameScene.addScore(200);
    }

    private collectBuyAmericanBoots(): void {
        this.gameScene.player.activatePowerUp('buyAmericanBoots', GAME_CONFIG.buyAmericanBootsDuration);
        this.gameScene.events.emit('showNotification', 'BUY AMERICAN BOOTS ENGAGED!');
        this.gameScene.addScore(200);
    }

    private collectTaxCutJetpack(): void {
        this.gameScene.player.activatePowerUp('taxCutJetpack', 0); // No auto-expire, uses fuel
        this.gameScene.events.emit('showNotification', 'TAX CUT JETPACK EQUIPPED!');
        this.gameScene.addScore(200);
    }

    private playCollectAnimation(): void {
        // Pop up and fade
        this.scene.tweens.add({
            targets: this,
            y: this.y - 30,
            alpha: 0,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 300,
            ease: 'Power2',
            onComplete: () => {
                this.destroy();
            }
        });

        // Spawn particles
        const particles = this.scene.add.particles(this.x, this.y, this.texture.key, {
            speed: { min: 50, max: 100 },
            angle: { min: 0, max: 360 },
            lifespan: 300,
            quantity: 3,
            scale: { start: 0.5, end: 0 },
            emitting: false,
        });
        particles.explode(3);
    }
}
