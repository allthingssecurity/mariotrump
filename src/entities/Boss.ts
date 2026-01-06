/**
 * Boss Entity - Trade Deal Boss with multiple phases
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameConfig';
import type { GameScene } from '../scenes/GameScene';

type BossPhase = 'intro' | 'tariffVolley' | 'negotiationFakeout' | 'supplyChainSlam' | 'defeated';

export class Boss extends Phaser.Physics.Arcade.Sprite {
    public gameScene: GameScene;

    // Stats
    public health: number = 10;
    public maxHealth: number = 10;
    public phase: BossPhase = 'intro';

    // State
    private phaseTimer: number = 0;
    private attackCooldown: number = 0;
    private moveTimer: number = 0;
    private isVulnerable: boolean = false;
    private stunTimer: number = 0;
    private introComplete: boolean = false;

    // Movement
    private startX: number;
    private startY: number;

    // Health bar
    private healthBar!: Phaser.GameObjects.Graphics;
    private healthBarBg!: Phaser.GameObjects.Graphics;

    constructor(scene: GameScene, x: number, y: number, texture: string) {
        super(scene, x, y, texture);

        this.gameScene = scene;
        this.startX = x;
        this.startY = y;

        // Physics setup
        scene.physics.add.existing(this);

        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setSize(80, 80);
        body.setImmovable(true);
        body.setAllowGravity(false);

        // Create health bar
        this.createHealthBar();

        // Start intro sequence
        this.startIntro();
    }

    private createHealthBar(): void {
        const barWidth = 200;
        const barHeight = 16;
        const barX = this.x - barWidth / 2;
        const barY = 50;

        // Background
        this.healthBarBg = this.scene.add.graphics();
        this.healthBarBg.fillStyle(0x333333, 1);
        this.healthBarBg.fillRect(barX, barY, barWidth, barHeight);
        this.healthBarBg.lineStyle(2, 0xffffff, 1);
        this.healthBarBg.strokeRect(barX, barY, barWidth, barHeight);
        this.healthBarBg.setScrollFactor(0);
        this.healthBarBg.setDepth(100);

        // Health bar
        this.healthBar = this.scene.add.graphics();
        this.healthBar.setScrollFactor(0);
        this.healthBar.setDepth(101);
        this.updateHealthBar();

        // Boss name
        this.scene.add.text(this.scene.scale.width / 2, 35, 'TRADE DEAL BOSS', {
            fontSize: '12px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(102);
    }

    private updateHealthBar(): void {
        const barWidth = 200;
        const barHeight = 16;
        const barX = (this.scene.scale.width - barWidth) / 2;
        const barY = 50;

        const healthPercent = this.health / this.maxHealth;
        const currentWidth = barWidth * healthPercent;

        this.healthBar.clear();

        // Color based on health
        let color = 0x2ecc71; // Green
        if (healthPercent < 0.3) {
            color = 0xe74c3c; // Red
        } else if (healthPercent < 0.6) {
            color = 0xf1c40f; // Yellow
        }

        this.healthBar.fillStyle(color, 1);
        this.healthBar.fillRect(barX, barY, currentWidth, barHeight);
    }

    private startIntro(): void {
        this.phase = 'intro';

        // Boss entrance animation
        this.setAlpha(0);
        this.setScale(0.5);

        this.scene.tweens.add({
            targets: this,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 1000,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.introComplete = true;
                this.transitionToPhase('tariffVolley');
                this.gameScene.events.emit('showNotification', 'TRADE DEAL BOSS APPEARS!');
            }
        });
    }

    preUpdate(time: number, delta: number): void {
        super.preUpdate(time, delta);

        if (!this.active || !this.introComplete) return;
        if (this.phase === 'defeated') return;



        // Update stun timer
        if (this.stunTimer > 0) {
            this.stunTimer -= delta;
            this.setTint(0xffff00);
            return;
        } else {
            this.clearTint();
        }

        // Update phase timer
        this.phaseTimer += delta;

        // Attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown -= delta;
        }

        // Execute phase behavior
        switch (this.phase) {
            case 'tariffVolley':
                this.executeTariffVolley(time, delta);
                break;
            case 'negotiationFakeout':
                this.executeNegotiationFakeout(time, delta);
                break;
            case 'supplyChainSlam':
                this.executeSupplyChainSlam(time, delta);
                break;
        }

        // Phase transitions based on health
        if (this.health <= this.maxHealth * 0.6 && this.phase === 'tariffVolley') {
            this.transitionToPhase('negotiationFakeout');
        } else if (this.health <= this.maxHealth * 0.3 && this.phase === 'negotiationFakeout') {
            this.transitionToPhase('supplyChainSlam');
        }

        // Hover animation
        this.y = this.startY + Math.sin(time * 0.002) * 20;
    }

    private transitionToPhase(newPhase: BossPhase): void {
        this.phase = newPhase;
        this.phaseTimer = 0;
        this.isVulnerable = false;

        // Phase announcement
        let announcement = '';
        switch (newPhase) {
            case 'tariffVolley':
                announcement = 'PHASE 1: TARIFF VOLLEY!';
                break;
            case 'negotiationFakeout':
                announcement = 'PHASE 2: NEGOTIATION FAKEOUT!';
                break;
            case 'supplyChainSlam':
                announcement = 'PHASE 3: SUPPLY CHAIN SLAM!';
                break;
        }

        if (announcement) {
            this.gameScene.events.emit('showNotification', announcement);
        }

        // Flash during transition
        this.scene.tweens.add({
            targets: this,
            alpha: 0.5,
            duration: 100,
            yoyo: true,
            repeat: 3,
        });
    }

    private executeTariffVolley(_time: number, delta: number): void {
        // Move side to side
        this.moveTimer += delta;
        const moveX = Math.sin(this.moveTimer * 0.002) * 200;
        this.x = this.startX + moveX;

        // Shoot projectiles in a spread pattern
        if (this.attackCooldown <= 0) {
            this.shootTariffSpread();
            this.attackCooldown = 2500;

            // Vulnerability after shooting
            this.isVulnerable = true;
            this.scene.time.delayedCall(2000, () => {
                this.isVulnerable = false;
            });
        }
    }

    private shootTariffSpread(): void {
        const numProjectiles = 3;
        const spreadAngle = 60;
        const startAngle = -spreadAngle / 2;

        for (let i = 0; i < numProjectiles; i++) {
            const angle = startAngle + (spreadAngle / (numProjectiles - 1)) * i;
            const radians = (90 + angle) * Math.PI / 180;

            const projectile = this.gameScene.enemyProjectiles.get(this.x, this.y + 40);

            if (projectile) {
                projectile.setTexture('projectile_boss');
                projectile.setActive(true);
                projectile.setVisible(true);
                projectile.setScale(1);
                projectile.setTint(0xe94560);

                projectile.setVelocity(
                    Math.cos(radians) * 200,
                    Math.sin(radians) * 200
                );

                this.scene.time.delayedCall(3000, () => {
                    if (projectile.active) projectile.destroy();
                });
            }
        }
    }

    private executeNegotiationFakeout(_time: number, delta: number): void {
        // Fake out movements
        this.moveTimer += delta;

        // Sudden position changes
        if (this.moveTimer > 2000) {
            this.moveTimer = 0;

            // Teleport to random position
            const newX = Phaser.Math.Between(this.startX - 150, this.startX + 150);

            // Flash effect
            this.setAlpha(0);
            this.x = newX;

            this.scene.tweens.add({
                targets: this,
                alpha: 1,
                duration: 200,
                onComplete: () => {
                    // Attack after teleport
                    if (this.attackCooldown <= 0) {
                        this.shootHomingProjectile();
                        this.attackCooldown = 1000;
                    }
                }
            });
        }

        // Always vulnerable during this phase (can be hit anytime)
        this.isVulnerable = true;
    }

    private shootHomingProjectile(): void {
        const projectile = this.gameScene.enemyProjectiles.get(this.x, this.y + 40);

        if (projectile) {
            projectile.setTexture('projectile_boss');
            projectile.setActive(true);
            projectile.setVisible(true);
            projectile.setScale(1.2);
            projectile.setTint(0xffd700);
            projectile.setData('homing', true);

            // Initial velocity towards player
            const player = this.gameScene.player;
            if (player) {
                const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
                projectile.setVelocity(
                    Math.cos(angle) * 150,
                    Math.sin(angle) * 150
                );

                // Update velocity to home in on player
                const homingEvent = this.scene.time.addEvent({
                    delay: 100,
                    callback: () => {
                        if (projectile.active && player.active) {
                            const newAngle = Phaser.Math.Angle.Between(
                                projectile.x, projectile.y, player.x, player.y
                            );
                            const currentVel = projectile.body?.velocity as Phaser.Math.Vector2;
                            if (currentVel) {
                                projectile.setVelocity(
                                    Phaser.Math.Linear(currentVel.x, Math.cos(newAngle) * 150, 0.1),
                                    Phaser.Math.Linear(currentVel.y, Math.sin(newAngle) * 150, 0.1)
                                );
                            }
                        }
                    },
                    repeat: 30
                });

                this.scene.time.delayedCall(4000, () => {
                    homingEvent.destroy();
                    if (projectile.active) projectile.destroy();
                });
            }
        }
    }

    private executeSupplyChainSlam(_time: number, delta: number): void {
        this.moveTimer += delta;

        // Aggressive movement
        const moveX = Math.sin(this.moveTimer * 0.004) * 250;
        const moveY = Math.sin(this.moveTimer * 0.003) * 100;
        this.x = this.startX + moveX;
        this.y = this.startY + moveY - 50;

        // Rapid fire during this phase
        if (this.attackCooldown <= 0) {
            this.shootSupplyChainWave();
            this.attackCooldown = 800;
        }

        // Slam attack every 5 seconds
        if (this.phaseTimer > 5000) {
            this.performSlam();
            this.phaseTimer = 0;
        }

        this.isVulnerable = true;
    }

    private shootSupplyChainWave(): void {
        // Shoot a wave of projectiles downward
        for (let i = -2; i <= 2; i++) {
            const projectile = this.gameScene.enemyProjectiles.get(this.x + i * 40, this.y + 40);

            if (projectile) {
                projectile.setTexture('projectile_boss');
                projectile.setActive(true);
                projectile.setVisible(true);
                projectile.setScale(0.8);
                projectile.setTint(0x2ecc71);

                projectile.setVelocity(i * 30, 250);

                this.scene.time.delayedCall(2500, () => {
                    if (projectile.active) projectile.destroy();
                });
            }
        }
    }

    private performSlam(): void {
        // Warning indicator
        this.gameScene.events.emit('showNotification', 'SUPPLY CHAIN SLAM!');

        // Shake camera
        this.scene.cameras.main.shake(500, 0.02);

        // Create shockwave (ground-level hazard)
        const shockwave = this.scene.add.graphics();
        shockwave.fillStyle(0xe94560, 0.5);

        let waveWidth = 0;
        const maxWidth = 800;

        const expandEvent = this.scene.time.addEvent({
            delay: 16,
            callback: () => {
                shockwave.clear();
                waveWidth += 20;
                shockwave.fillRect(this.x - waveWidth / 2, this.y + 80, waveWidth, 20);

                // Check collision with player
                const player = this.gameScene.player;
                if (player && !player.isInvincible) {
                    if (player.y > this.y + 60 &&
                        Math.abs(player.x - this.x) < waveWidth / 2) {
                        player.takeDamage();
                    }
                }

                if (waveWidth >= maxWidth) {
                    expandEvent.destroy();
                    shockwave.destroy();
                }
            },
            repeat: 40
        });
    }

    public takeDamage(amount: number): void {
        if (!this.isVulnerable && this.phase !== 'negotiationFakeout') {
            // Visual feedback for blocked hit
            this.setTint(0x888888);
            this.scene.time.delayedCall(100, () => this.clearTint());
            return;
        }

        this.health -= amount;
        this.updateHealthBar();

        // Stun briefly
        this.stunTimer = 300;

        // Hit effect
        this.scene.cameras.main.flash(50, 255, 0, 0);

        // Check for defeat
        if (this.health <= 0) {
            this.defeat();
        }
    }

    private defeat(): void {
        this.phase = 'defeated';
        this.isVulnerable = false;

        this.gameScene.events.emit('showNotification', 'BOSS DEFEATED!');
        this.gameScene.addScore(GAME_CONFIG.bossKillValue);

        // Death animation
        this.scene.tweens.add({
            targets: this,
            alpha: 0,
            scaleX: 2,
            scaleY: 2,
            rotation: Math.PI * 4,
            duration: 2000,
            ease: 'Power2',
            onComplete: () => {
                // Spawn rewards
                this.spawnRewards();

                // Clean up health bar
                this.healthBar.destroy();
                this.healthBarBg.destroy();

                // Destroy boss
                this.destroy();

                // Trigger level complete after delay
                this.scene.time.delayedCall(1000, () => {
                    // The goal will be revealed or level completes
                    this.gameScene.events.emit('bossDefeated');
                });
            }
        });

        // Explosion particles
        for (let i = 0; i < 10; i++) {
            this.scene.time.delayedCall(i * 100, () => {
                const offsetX = Phaser.Math.Between(-50, 50);
                const offsetY = Phaser.Math.Between(-50, 50);

                this.scene.add.particles(this.x + offsetX, this.y + offsetY, 'pickup_coin', {
                    speed: { min: 100, max: 200 },
                    angle: { min: 0, max: 360 },
                    lifespan: 500,
                    quantity: 5,
                    scale: { start: 1, end: 0 },
                    emitting: false,
                }).explode(5);
            });
        }
    }

    private spawnRewards(): void {
        // Spawn coins
        for (let i = 0; i < 10; i++) {
            const offsetX = Phaser.Math.Between(-100, 100);
            const offsetY = Phaser.Math.Between(-50, 50);

            this.scene.time.delayedCall(i * 50, () => {
                const coin = this.gameScene.spawnCoin(this.x + offsetX, this.y + offsetY);

                // Enable physics for scatter effect
                if (coin.body) {
                    const body = coin.body as Phaser.Physics.Arcade.Body;
                    body.setAllowGravity(true);
                    body.setImmovable(false);
                    body.setCollideWorldBounds(true);
                    body.setBounce(0.5);

                    coin.setVelocity(
                        Phaser.Math.Between(-150, 150),
                        Phaser.Math.Between(-300, -150)
                    );
                }

                // Destroy after time
                this.scene.time.delayedCall(5000, () => {
                    if (coin.active) coin.destroy();
                });
            });
        }

        // Spawn goal/exit
        const goal = this.scene.physics.add.staticImage(this.x, this.y + 100, 'checkpoint_active');
        goal.setData('type', 'goal');

        this.scene.tweens.add({
            targets: goal,
            alpha: { from: 0, to: 1 },
            scaleX: { from: 0, to: 1.2 },
            scaleY: { from: 0, to: 1.2 },
            duration: 500,
            ease: 'Back.easeOut',
        });

        // Add collision for goal
        this.scene.physics.add.overlap(this.gameScene.player, goal, () => {
            // Level complete will be handled by GameScene
        });
    }

    destroy(fromScene?: boolean): void {
        if (this.healthBar) this.healthBar.destroy();
        if (this.healthBarBg) this.healthBarBg.destroy();
        super.destroy(fromScene);
    }
}
