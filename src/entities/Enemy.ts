/**
 * Enemy Entity - Base enemy class with different types
 */

import Phaser from 'phaser';
import type { GameScene } from '../scenes/GameScene';

type EnemyType = 'goon' | 'flyer' | 'tanker' | 'tradeMob';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
    public gameScene: GameScene;
    public enemyType: EnemyType;
    public health!: number;
    public maxHealth!: number;
    public damage!: number;
    public speed!: number;
    public points!: number;

    // State
    private isSlowed: boolean = false;
    private slowTimer: number = 0;
    private patrolDirection: number = 1;
    private patrolTimer: number = 0;
    private attackCooldown: number = 0;
    private isAggro: boolean = false;

    private startY: number;

    constructor(scene: GameScene, x: number, y: number, texture: string, type: string) {
        super(scene, x, y, texture);

        this.gameScene = scene;
        this.enemyType = type as EnemyType;
        this.startY = y;

        // Setup based on enemy type
        this.setupEnemyType();

        // Physics setup
        scene.physics.add.existing(this);

        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setCollideWorldBounds(true);

        // Type-specific physics
        if (this.enemyType === 'flyer') {
            body.setAllowGravity(false);
            body.setSize(28, 28);
        } else if (this.enemyType === 'tanker') {
            body.setSize(44, 44);
        } else {
            body.setSize(28, 28);
        }
    }

    private setupEnemyType(): void {
        switch (this.enemyType) {
            case 'goon':
                this.health = 1;
                this.maxHealth = 1;
                this.damage = 1;
                this.speed = 60;
                this.points = 100;
                break;

            case 'flyer':
                this.health = 1;
                this.maxHealth = 1;
                this.damage = 1;
                this.speed = 80;
                this.points = 150;
                break;

            case 'tanker':
                this.health = 3;
                this.maxHealth = 3;
                this.damage = 2;
                this.speed = 40;
                this.points = 300;
                break;

            case 'tradeMob':
                this.health = 2;
                this.maxHealth = 2;
                this.damage = 1;
                this.speed = 70;
                this.points = 200;
                break;

            default:
                this.health = 1;
                this.maxHealth = 1;
                this.damage = 1;
                this.speed = 50;
                this.points = 100;
        }
    }

    preUpdate(time: number, delta: number): void {
        super.preUpdate(time, delta);

        if (!this.active) return;

        const body = this.body as Phaser.Physics.Arcade.Body;
        if (!body) return;

        // Update slow effect
        if (this.isSlowed) {
            this.slowTimer -= delta;
            if (this.slowTimer <= 0) {
                this.isSlowed = false;
                this.clearTint();
            }
        }

        // Check for player proximity (aggro)
        const player = this.gameScene.player;
        if (player) {
            const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
            this.isAggro = distance < 300;
        }

        // Update behavior based on type
        switch (this.enemyType) {
            case 'goon':
                this.updateGoon(time, delta, body);
                break;
            case 'flyer':
                this.updateFlyer(time, delta, body);
                break;
            case 'tanker':
                this.updateTanker(time, delta, body);
                break;
            case 'tradeMob':
                this.updateTradeMob(time, delta, body);
                break;
        }

        // Update attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown -= delta;
        }

        // Flip based on direction
        this.setFlipX(body.velocity.x < 0);
    }

    private updateGoon(_time: number, delta: number, body: Phaser.Physics.Arcade.Body): void {
        // Simple patrol behavior
        const speed = this.isSlowed ? this.speed * 0.3 : this.speed;

        this.patrolTimer += delta;

        if (this.patrolTimer > 2000) {
            this.patrolDirection *= -1;
            this.patrolTimer = 0;
        }

        if (body.blocked.left || body.blocked.right) {
            this.patrolDirection *= -1;
            this.patrolTimer = 0;
        }

        body.setVelocityX(speed * this.patrolDirection);
    }

    private updateFlyer(time: number, _delta: number, body: Phaser.Physics.Arcade.Body): void {
        const speed = this.isSlowed ? this.speed * 0.3 : this.speed;

        if (this.isAggro && this.gameScene.player) {
            // Chase player
            const player = this.gameScene.player;
            const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);

            body.setVelocity(
                Math.cos(angle) * speed,
                Math.sin(angle) * speed
            );
        } else {
            // Hover in place with slight movement
            const hoverOffset = Math.sin(time * 0.003) * 20;
            body.setVelocity(0, hoverOffset * 0.5);
            this.y = this.startY + Math.sin(time * 0.002) * 30;
        }
    }

    private updateTanker(_time: number, delta: number, body: Phaser.Physics.Arcade.Body): void {
        const speed = this.isSlowed ? this.speed * 0.3 : this.speed;

        if (this.isAggro && this.gameScene.player) {
            // Slow chase
            const player = this.gameScene.player;
            const dir = player.x > this.x ? 1 : -1;
            body.setVelocityX(speed * dir);

            // Occasional charge attack
            if (this.attackCooldown <= 0 && Math.abs(player.x - this.x) < 200) {
                this.chargeAttack(body, dir);
                this.attackCooldown = 3000;
            }
        } else {
            // Patrol slowly
            this.patrolTimer += delta;
            if (this.patrolTimer > 3000 || body.blocked.left || body.blocked.right) {
                this.patrolDirection *= -1;
                this.patrolTimer = 0;
            }
            body.setVelocityX(speed * 0.5 * this.patrolDirection);
        }
    }

    private updateTradeMob(_time: number, delta: number, body: Phaser.Physics.Arcade.Body): void {
        const speed = this.isSlowed ? this.speed * 0.3 : this.speed;

        // Trade mobs patrol and throw projectiles
        this.patrolTimer += delta;

        if (this.patrolTimer > 2500 || body.blocked.left || body.blocked.right) {
            this.patrolDirection *= -1;
            this.patrolTimer = 0;
        }

        body.setVelocityX(speed * this.patrolDirection);

        // Shoot at player if in range
        if (this.isAggro && this.attackCooldown <= 0 && !this.isSlowed) {
            this.shootAtPlayer();
            this.attackCooldown = 2000;
        }
    }

    private chargeAttack(body: Phaser.Physics.Arcade.Body, direction: number): void {
        // Quick charge towards player
        body.setVelocityX(this.speed * 3 * direction);

        // Flash red
        this.setTint(0xff0000);
        this.scene.time.delayedCall(500, () => {
            if (this.active) this.clearTint();
        });
    }

    private shootAtPlayer(): void {
        if (!this.gameScene.player) return;

        const projectile = this.gameScene.enemyProjectiles.get(this.x, this.y) as Phaser.Physics.Arcade.Image;

        if (projectile) {
            projectile.setTexture('projectile_boss');
            projectile.setActive(true);
            projectile.setVisible(true);
            projectile.setScale(0.5);

            const player = this.gameScene.player;
            const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);

            projectile.setVelocity(
                Math.cos(angle) * 200,
                Math.sin(angle) * 200
            );

            // Destroy after 3 seconds
            this.scene.time.delayedCall(3000, () => {
                if (projectile.active) {
                    projectile.destroy();
                }
            });
        }
    }

    public applySlowEffect(duration: number): void {
        this.isSlowed = true;
        this.slowTimer = duration;
        this.setTint(0x6699ff); // Blue tint for slowed
    }

    public takeDamage(amount: number): void {
        this.health -= amount;

        // Flash white
        this.setTint(0xffffff);
        this.scene.time.delayedCall(100, () => {
            if (this.active) {
                if (this.isSlowed) {
                    this.setTint(0x6699ff);
                } else {
                    this.clearTint();
                }
            }
        });

        if (this.health <= 0) {
            this.die();
        }
    }

    private die(): void {
        // Add score
        this.gameScene.addScore(this.points);

        // Death effect
        this.gameScene.add.particles(this.x, this.y, 'pickup_coin', {
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            lifespan: 500,
            quantity: 5,
            scale: { start: 0.5, end: 0 },
            emitting: false,
        }).explode(5);

        // Destroy
        this.destroy();
    }
}
