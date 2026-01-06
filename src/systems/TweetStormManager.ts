/**
 * Tweet Storm Manager - Handles random tweet storm events
 */

import Phaser from 'phaser';
import { GAME_CONFIG, TWEET_STORM_EFFECTS } from '../config/GameConfig';
import type { GameScene } from '../scenes/GameScene';

export class TweetStormManager {
    private scene: GameScene;
    private nextStormTime: number = 0;
    private isStormActive: boolean = false;
    private currentEffect: any = null;
    private stormTimer: number = 0;

    constructor(scene: GameScene) {
        this.scene = scene;
        this.scheduleNextStorm();
    }

    private scheduleNextStorm(): void {
        const delay = Phaser.Math.Between(
            GAME_CONFIG.tweetStormMinInterval,
            GAME_CONFIG.tweetStormMaxInterval
        );
        this.nextStormTime = this.scene.time.now + delay;
    }

    update(time: number, delta: number): void {
        // Check if it's time for a new storm
        if (!this.isStormActive && time >= this.nextStormTime) {
            this.startStorm();
        }

        // Update active storm
        if (this.isStormActive && this.currentEffect) {
            this.stormTimer -= delta;
            this.applyStormEffect(delta);

            if (this.stormTimer <= 0) {
                this.endStorm();
            }
        }
    }

    private startStorm(): void {
        this.isStormActive = true;
        this.currentEffect = Phaser.Utils.Array.GetRandom(TWEET_STORM_EFFECTS as any);
        this.stormTimer = this.currentEffect.duration;

        // Emit event for UI
        this.scene.events.emit('tweetStorm', this.currentEffect);

        // Visual feedback
        this.scene.cameras.main.flash(200, 29, 161, 242, false);
    }

    private applyStormEffect(delta: number): void {
        if (!this.currentEffect) return;

        const player = this.scene.player;

        switch (this.currentEffect.type) {
            case 'wind':
                // Push player sideways
                const windForce = Math.sin(this.scene.time.now * 0.01) * 50;
                if (player.body) {
                    (player.body as Phaser.Physics.Arcade.Body).velocity.x += windForce * (delta / 1000);
                }
                break;

            case 'speedUp':
                // Enemies move faster (handled by Enemy class checking registry)
                this.scene.registry.set('enemySpeedMultiplier', 1.5);
                break;

            case 'coinMultiplier':
                // Double coin value (handled by Pickup class)
                this.scene.registry.set('coinMultiplier', 2);
                break;

            case 'slowMotion':
                // Slow down physics
                this.scene.physics.world.timeScale = 0.5;
                break;

            case 'invertControls':
                // Flag for player input (handled in Player class)
                this.scene.registry.set('invertControls', true);
                break;
        }
    }

    private endStorm(): void {
        // Reset all effects
        this.scene.registry.set('enemySpeedMultiplier', 1);
        this.scene.registry.set('coinMultiplier', 1);
        this.scene.registry.set('invertControls', false);
        this.scene.physics.world.timeScale = 1;

        this.isStormActive = false;
        this.currentEffect = null;
        this.scheduleNextStorm();
    }
}
