/**
 * Player Entity - Main character "President T."
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameConfig';
import type { GameScene } from '../scenes/GameScene';

type PlayerState = 'idle' | 'running' | 'jumping' | 'falling' | 'crouching' | 'dashing' | 'climbing';

export class Player extends Phaser.Physics.Arcade.Sprite {
    public gameScene: GameScene;

    // State
    public state: PlayerState = 'idle';
    public isInvincible: boolean = false;
    public onLadder: boolean = false;
    public canDash: boolean = true;
    public isDashing: boolean = false;
    public facingRight: boolean = true;

    // Power-ups
    public hasTariffBlaster: boolean = false;
    public hasBuyAmericanBoots: boolean = false;
    public hasTaxCutJetpack: boolean = false;
    public jetpackFuel: number = 100;

    // Input
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private keys!: {
        left: Phaser.Input.Keyboard.Key[];
        right: Phaser.Input.Keyboard.Key[];
        jump: Phaser.Input.Keyboard.Key[];
        crouch: Phaser.Input.Keyboard.Key[];
        action: Phaser.Input.Keyboard.Key[];
        dash: Phaser.Input.Keyboard.Key[];
    };

    // Mobile input state
    private mobileInput: { [key: string]: boolean } = {};

    // Timers
    private dashTimer: number = 0;
    private invincibilityTimer: number = 0;
    private shootCooldown: number = 0;
    private lastGroundTime: number = 0;
    private jumpBufferTime: number = 0;

    // Constants
    private readonly COYOTE_TIME = 100; // ms
    private readonly JUMP_BUFFER = 150; // ms

    constructor(scene: GameScene, x: number, y: number) {
        super(scene, x, y, 'player');

        this.gameScene = scene;

        // Physics body setup
        scene.physics.add.existing(this);

        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setSize(24, 40);
        body.setOffset(4, 8);
        body.setMaxVelocity(GAME_CONFIG.playerMaxSpeed, 800);
        body.setDragX(1000);
        body.setCollideWorldBounds(true);

        // Setup input
        this.setupInput();

        // Listen for mobile input
        scene.events.on('mobileInput', this.handleMobileInput, this);

        // Setup invincibility flash
        this.setDepth(10);
    }

    private setupInput(): void {
        const keyboard = this.scene.input.keyboard;
        if (!keyboard) return;

        this.cursors = keyboard.createCursorKeys();

        // Create key objects for all controls
        this.keys = {
            left: [keyboard.addKey('A')],
            right: [keyboard.addKey('D')],
            jump: [keyboard.addKey('W'), keyboard.addKey('SPACE')],
            crouch: [keyboard.addKey('S')],
            action: [keyboard.addKey('Z')],
            dash: [keyboard.addKey('X'), keyboard.addKey('SHIFT')],
        };
    }

    private handleMobileInput(data: { action: string; pressed: boolean }): void {
        this.mobileInput[data.action] = data.pressed;
    }

    private isKeyDown(action: keyof typeof this.keys): boolean {
        // Check cursor keys
        switch (action) {
            case 'left':
                if (this.cursors.left.isDown) return true;
                break;
            case 'right':
                if (this.cursors.right.isDown) return true;
                break;
            case 'jump':
                if (this.cursors.up.isDown || this.cursors.space?.isDown) return true;
                break;
            case 'crouch':
                if (this.cursors.down.isDown) return true;
                break;
        }

        // Check custom keys
        for (const key of this.keys[action]) {
            if (key.isDown) return true;
        }

        // Check mobile input
        if (this.mobileInput[action]) return true;

        return false;
    }

    private isKeyJustDown(action: keyof typeof this.keys): boolean {
        // Check cursor keys
        switch (action) {
            case 'jump':
                if (Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
                    Phaser.Input.Keyboard.JustDown(this.cursors.space!)) return true;
                break;
        }

        // Check custom keys
        for (const key of this.keys[action]) {
            if (Phaser.Input.Keyboard.JustDown(key)) return true;
        }

        return false;
    }

    update(time: number, delta: number): void {
        const body = this.body as Phaser.Physics.Arcade.Body;
        if (!body) return;

        // Update timers
        if (this.isInvincible) {
            this.invincibilityTimer -= delta;
            if (this.invincibilityTimer <= 0) {
                this.isInvincible = false;
                this.setAlpha(1);
            } else {
                // Flash effect
                this.setAlpha(Math.sin(time * 0.02) > 0 ? 1 : 0.3);
            }
        }

        if (this.shootCooldown > 0) {
            this.shootCooldown -= delta;
        }

        // Track ground time for coyote time
        if (body.onFloor()) {
            this.lastGroundTime = time;
            this.canDash = true;
        }

        const canJump = body.onFloor() || (time - this.lastGroundTime < this.COYOTE_TIME);

        // Reset ladder state each frame
        this.onLadder = false;

        // Handle dashing
        if (this.isDashing) {
            this.dashTimer -= delta;
            if (this.dashTimer <= 0) {
                this.isDashing = false;
                body.setMaxVelocityX(GAME_CONFIG.playerMaxSpeed);
            }
            return; // Skip other movement during dash
        }

        // Movement
        this.handleMovement(body, canJump, time, delta);

        // Action (use power-up)
        if (this.isKeyJustDown('action')) {
            this.useAction();
        }

        // Dash
        if (this.isKeyJustDown('dash') && this.canDash && !this.isDashing) {
            this.startDash(body);
        }

        // Update state and animation
        this.updateState(body);

        // Jetpack fuel regeneration when on ground
        if (body.onFloor() && this.hasTaxCutJetpack) {
            this.jetpackFuel = Math.min(100, this.jetpackFuel + delta * 0.05);
        }
    }

    private handleMovement(body: Phaser.Physics.Arcade.Body, canJump: boolean, time: number, delta: number): void {
        const speed = GAME_CONFIG.playerMaxSpeed;
        const jumpForce = GAME_CONFIG.playerJumpForce;

        // Horizontal movement
        if (this.isKeyDown('left')) {
            body.setVelocityX(-speed);
            this.facingRight = false;
            this.setFlipX(true);
        } else if (this.isKeyDown('right')) {
            body.setVelocityX(speed);
            this.facingRight = true;
            this.setFlipX(false);
        } else {
            // Apply friction
            body.setVelocityX(body.velocity.x * 0.8);
        }

        // Apply boots bonus
        if (this.hasBuyAmericanBoots) {
            body.setDragX(1500); // Better traction
        }

        // Climbing
        if (this.onLadder) {
            body.setAllowGravity(false);

            if (this.isKeyDown('jump')) {
                body.setVelocityY(-150);
            } else if (this.isKeyDown('crouch')) {
                body.setVelocityY(150);
            } else {
                body.setVelocityY(0);
            }
        } else {
            body.setAllowGravity(true);
        }

        // Jump buffer
        if (this.isKeyJustDown('jump')) {
            this.jumpBufferTime = time;
        }

        // Jumping
        const shouldJump = time - this.jumpBufferTime < this.JUMP_BUFFER;

        if (shouldJump && canJump && !this.onLadder) {
            let finalJumpForce = jumpForce;

            // Boots boost
            if (this.hasBuyAmericanBoots) {
                finalJumpForce *= 1.15;
            }

            body.setVelocityY(finalJumpForce);
            this.jumpBufferTime = 0; // Clear buffer

            // Play jump sound
            if (this.scene.registry.get('audioEnabled')) {
                this.gameScene.audioManager.playSound('jump');
            }
        }

        // Variable jump height
        if (!this.isKeyDown('jump') && body.velocity.y < 0) {
            body.setVelocityY(body.velocity.y * 0.5);
        }

        // Jetpack hover
        if (this.hasTaxCutJetpack && this.isKeyDown('jump') && !body.onFloor() && this.jetpackFuel > 0) {
            body.setVelocityY(Math.max(body.velocity.y - 20, -100));
            this.jetpackFuel -= delta * 0.05;

            // Spawn debt ghosts if fuel depleted
            if (this.jetpackFuel <= 0) {
                this.gameScene.events.emit('spawnDebtGhost', this.x, this.y);
            }
        }

        // Crouching
        if (this.isKeyDown('crouch') && body.onFloor()) {
            body.setSize(24, 24);
            body.setOffset(4, 24);
            this.setTexture('player_crouch');
        } else if (this.state === 'crouching') {
            body.setSize(24, 40);
            body.setOffset(4, 8);
            this.setTexture('player');
        }
    }

    private startDash(body: Phaser.Physics.Arcade.Body): void {
        this.isDashing = true;
        this.canDash = false;
        this.dashTimer = GAME_CONFIG.playerDashDuration;

        const dashVelocity = this.facingRight ? GAME_CONFIG.playerDashSpeed : -GAME_CONFIG.playerDashSpeed;
        body.setVelocityX(dashVelocity);
        body.setMaxVelocityX(GAME_CONFIG.playerDashSpeed);

        // Visual feedback
        this.setTexture('player_dash');

        // Create dash trail effect
        this.createDashTrail();
    }

    private createDashTrail(): void {
        for (let i = 0; i < 3; i++) {
            const trail = this.scene.add.image(this.x - (this.facingRight ? i * 10 : -i * 10), this.y, 'player');
            trail.setAlpha(0.3 - i * 0.1);
            trail.setFlipX(!this.facingRight);
            trail.setTint(0xe94560);

            this.scene.tweens.add({
                targets: trail,
                alpha: 0,
                duration: 200,
                onComplete: () => trail.destroy(),
            });
        }
    }

    private useAction(): void {
        if (this.hasTariffBlaster && this.shootCooldown <= 0) {
            this.shootTariff();
            this.shootCooldown = 300; // 300ms cooldown
        }
    }

    private shootTariff(): void {
        const projectile = this.gameScene.projectiles.get(this.x, this.y) as Phaser.Physics.Arcade.Image;

        if (projectile) {
            projectile.setTexture('projectile_duty_stamp');
            projectile.setActive(true);
            projectile.setVisible(true);
            projectile.setData('type', 'tariff');

            const velocity = this.facingRight ? 400 : -400;
            projectile.setVelocity(velocity, 0);

            // Destroy after 1 second
            this.scene.time.delayedCall(1000, () => {
                if (projectile.active) {
                    projectile.destroy();
                }
            });
        }
    }

    private updateState(body: Phaser.Physics.Arcade.Body): void {
        if (this.isDashing) {
            this.state = 'dashing';
        } else if (this.onLadder) {
            this.state = 'climbing';
        } else if (this.isKeyDown('crouch') && body.onFloor()) {
            this.state = 'crouching';
        } else if (!body.onFloor()) {
            this.state = body.velocity.y < 0 ? 'jumping' : 'falling';
            if (!this.isDashing) this.setTexture('player_jump');
        } else if (Math.abs(body.velocity.x) > 10) {
            this.state = 'running';
            if (!this.isDashing) this.setTexture('player');
        } else {
            this.state = 'idle';
            if (!this.isDashing) this.setTexture('player');
        }
    }

    public takeDamage(): void {
        if (this.isInvincible) return;

        const health = this.scene.registry.get('health') as number;

        if (health > 1) {
            this.scene.registry.set('health', health - 1);
            this.startInvincibility();
            this.knockback();

            // Flash red
            this.setTint(0xff0000);
            this.scene.time.delayedCall(100, () => this.clearTint());

            this.gameScene.events.emit('showNotification', 'PRESS CYCLE LOST!');
        } else {
            // Death
            this.gameScene.playerDeath();
        }
    }

    private startInvincibility(): void {
        this.isInvincible = true;
        this.invincibilityTimer = GAME_CONFIG.invincibilityDuration;
    }

    private knockback(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;
        const knockbackX = this.facingRight ? -200 : 200;
        body.setVelocity(knockbackX, -200);
    }

    public bounce(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setVelocityY(GAME_CONFIG.playerJumpForce * 0.6);
    }

    public reset(): void {
        this.isInvincible = false;
        this.isDashing = false;
        this.onLadder = false;
        this.setAlpha(1);
        this.clearTint();

        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setVelocity(0, 0);
        body.setSize(24, 40);
        body.setOffset(4, 8);

        this.setTexture('player');
    }

    public activatePowerUp(type: string, duration: number): void {
        switch (type) {
            case 'tariffBlaster':
                this.hasTariffBlaster = true;
                break;
            case 'buyAmericanBoots':
                this.hasBuyAmericanBoots = true;
                break;
            case 'taxCutJetpack':
                this.hasTaxCutJetpack = true;
                this.jetpackFuel = 100;
                break;
        }

        // Update registry
        const powerUps = this.scene.registry.get('powerUps') || {};
        powerUps[type] = true;
        this.scene.registry.set('powerUps', { ...powerUps });

        // Timer to deactivate
        if (duration > 0) {
            const expiry = this.scene.time.now + duration;
            this.scene.registry.set(`${type}Expiry`, expiry);

            this.scene.time.delayedCall(duration, () => {
                this.deactivatePowerUp(type);
            });
        }
    }

    public deactivatePowerUp(type: string): void {
        switch (type) {
            case 'tariffBlaster':
                this.hasTariffBlaster = false;
                break;
            case 'buyAmericanBoots':
                this.hasBuyAmericanBoots = false;
                break;
            case 'taxCutJetpack':
                this.hasTaxCutJetpack = false;
                break;
        }

        // Update registry
        const powerUps = this.scene.registry.get('powerUps') || {};
        powerUps[type] = false;
        this.scene.registry.set('powerUps', { ...powerUps });
    }



    destroy(fromScene?: boolean): void {
        this.gameScene.events.off('mobileInput', this.handleMobileInput, this);
        super.destroy(fromScene);
    }
}
