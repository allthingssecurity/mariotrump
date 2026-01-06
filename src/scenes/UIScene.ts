/**
 * UI Scene - HUD overlay that runs on top of GameScene
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameConfig';

export class UIScene extends Phaser.Scene {
    private healthIcons: Phaser.GameObjects.Image[] = [];
    private scoreText!: Phaser.GameObjects.Text;

    private livesText!: Phaser.GameObjects.Text;
    private timerText!: Phaser.GameObjects.Text;
    private worldLevelText!: Phaser.GameObjects.Text;
    private notificationText!: Phaser.GameObjects.Text;
    private notificationTween?: Phaser.Tweens.Tween;

    // Power-up indicators
    private powerUpContainer!: Phaser.GameObjects.Container;
    private tariffIndicator!: Phaser.GameObjects.Container;
    private bootsIndicator!: Phaser.GameObjects.Container;
    private jetpackIndicator!: Phaser.GameObjects.Container;

    // Mobile controls
    private mobileControlsContainer!: Phaser.GameObjects.Container;
    private isMobile: boolean = false;

    // Tweet storm ticker
    private tickerText!: Phaser.GameObjects.Text;
    private tickerBackground!: Phaser.GameObjects.Graphics;

    constructor() {
        super({ key: 'UIScene' });
    }

    create(): void {
        // Check if mobile
        this.isMobile = this.sys.game.device.os.android ||
            this.sys.game.device.os.iOS ||
            this.sys.game.device.os.iPad;

        // Create HUD elements
        this.createHealthDisplay();
        this.createScoreDisplay();
        this.createLivesDisplay();
        this.createTimerDisplay();
        this.createWorldLevelDisplay();
        this.createPowerUpIndicators();
        this.createNotificationDisplay();
        this.createTweetTicker();

        // Create mobile controls if needed
        if (this.isMobile) {
            this.createMobileControls();
        }

        // Listen for game scene events
        const gameScene = this.scene.get('GameScene');
        gameScene.events.on('showNotification', this.showNotification, this);
        gameScene.events.on('tweetStorm', this.showTweetStorm, this);

        // Update loop for registry changes
        this.registry.events.on('changedata', this.onRegistryChange, this);
    }

    private createHealthDisplay(): void {
        const startX = 20;
        const y = 20;

        for (let i = 0; i < GAME_CONFIG.maxHealth; i++) {
            const heart = this.add.image(startX + i * 30, y, 'ui_heart')
                .setOrigin(0, 0)
                .setScrollFactor(0);
            this.healthIcons.push(heart);
        }

        // Label
        this.add.text(startX, y + 30, 'PRESS CYCLES', {
            fontSize: '8px',
            color: '#888888',
            fontFamily: '"Press Start 2P", monospace',
        }).setScrollFactor(0);
    }

    private createScoreDisplay(): void {
        this.add.text(this.scale.width - 200, 20, 'APPROVAL RATING', {
            fontSize: '8px',
            color: '#888888',
            fontFamily: '"Press Start 2P", monospace',
        }).setScrollFactor(0);

        this.scoreText = this.add.text(this.scale.width - 200, 35, '0%', {
            fontSize: '16px',
            color: '#ffd700',
            fontFamily: '"Press Start 2P", monospace',
        }).setScrollFactor(0);
    }

    private createLivesDisplay(): void {
        this.add.text(120, 20, 'POLLS', {
            fontSize: '8px',
            color: '#888888',
            fontFamily: '"Press Start 2P", monospace',
        }).setScrollFactor(0);

        this.livesText = this.add.text(120, 35, '50%', {
            fontSize: '14px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setScrollFactor(0);
    }

    private createTimerDisplay(): void {
        this.timerText = this.add.text(this.scale.width / 2, 20, 'TIME: 000', {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5, 0).setScrollFactor(0);
    }

    private createWorldLevelDisplay(): void {
        this.worldLevelText = this.add.text(this.scale.width / 2, 45, 'WORLD 1-1', {
            fontSize: '10px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5, 0).setScrollFactor(0);
    }

    private createPowerUpIndicators(): void {
        this.powerUpContainer = this.add.container(20, this.scale.height - 80);
        this.powerUpContainer.setScrollFactor(0);

        // Tariff Blaster indicator
        this.tariffIndicator = this.createPowerUpIndicator(0, 0, 'BLASTER', 0xe74c3c);
        this.tariffIndicator.setVisible(false);

        // Buy American Boots indicator
        this.bootsIndicator = this.createPowerUpIndicator(80, 0, 'BOOTS', 0x3498db);
        this.bootsIndicator.setVisible(false);

        // Tax Cut Jetpack indicator
        this.jetpackIndicator = this.createPowerUpIndicator(160, 0, 'JETPACK', 0x2ecc71);
        this.jetpackIndicator.setVisible(false);

        this.powerUpContainer.add([this.tariffIndicator, this.bootsIndicator, this.jetpackIndicator]);
    }

    private createPowerUpIndicator(x: number, y: number, label: string, color: number): Phaser.GameObjects.Container {
        const container = this.add.container(x, y);

        const bg = this.add.graphics();
        bg.fillStyle(color, 0.8);
        bg.fillRoundedRect(0, 0, 70, 40, 4);
        bg.lineStyle(2, 0xffffff, 0.5);
        bg.strokeRoundedRect(0, 0, 70, 40, 4);

        const text = this.add.text(35, 10, label, {
            fontSize: '6px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5, 0);

        const timerText = this.add.text(35, 25, '00:00', {
            fontSize: '8px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5, 0);

        container.add([bg, text, timerText]);
        container.setData('timerText', timerText);

        return container;
    }

    private createNotificationDisplay(): void {
        this.notificationText = this.add.text(this.scale.width / 2, this.scale.height / 2 - 100, '', {
            fontSize: '16px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5).setScrollFactor(0).setAlpha(0);
    }

    private createTweetTicker(): void {
        // Background bar
        this.tickerBackground = this.add.graphics();
        this.tickerBackground.fillStyle(0x1da1f2, 0.9);
        this.tickerBackground.fillRect(0, this.scale.height - 30, this.scale.width, 30);
        this.tickerBackground.setScrollFactor(0);
        this.tickerBackground.setVisible(false);

        // Ticker text
        this.tickerText = this.add.text(this.scale.width, this.scale.height - 22, '', {
            fontSize: '10px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setScrollFactor(0).setVisible(false);
    }

    private createMobileControls(): void {
        this.mobileControlsContainer = this.add.container(0, 0);
        this.mobileControlsContainer.setScrollFactor(0);
        this.mobileControlsContainer.setDepth(1000);


        const buttonY = this.scale.height - 80;

        // Left button
        const leftBtn = this.createMobileButton(60, buttonY, 'btn_left', 'left');

        // Right button
        const rightBtn = this.createMobileButton(140, buttonY, 'btn_right', 'right');

        // Jump button
        const jumpBtn = this.createMobileButton(this.scale.width - 80, buttonY - 50, 'btn_jump', 'jump');

        // Action button
        const actionBtn = this.createMobileButton(this.scale.width - 150, buttonY, 'btn_action', 'action');

        // Dash button
        const dashBtn = this.createMobileButton(this.scale.width - 80, buttonY, 'btn_dash', 'dash');

        this.mobileControlsContainer.add([leftBtn, rightBtn, jumpBtn, actionBtn, dashBtn]);
    }

    private createMobileButton(x: number, y: number, texture: string, action: string): Phaser.GameObjects.Image {
        const button = this.add.image(x, y, texture)
            .setAlpha(0.5)
            .setInteractive()
            .setScrollFactor(0);

        button.on('pointerdown', () => {
            button.setAlpha(0.8);
            this.emitMobileInput(action, true);
        });

        button.on('pointerup', () => {
            button.setAlpha(0.5);
            this.emitMobileInput(action, false);
        });

        button.on('pointerout', () => {
            button.setAlpha(0.5);
            this.emitMobileInput(action, false);
        });

        return button;
    }

    private emitMobileInput(action: string, pressed: boolean): void {
        const gameScene = this.scene.get('GameScene');
        gameScene.events.emit('mobileInput', { action, pressed });
    }

    public showNotification(text: string, duration: number = 2000): void {
        this.notificationText.setText(text);

        // Cancel existing tween
        if (this.notificationTween) {
            this.notificationTween.stop();
        }

        // Animate in
        this.notificationTween = this.tweens.add({
            targets: this.notificationText,
            alpha: { from: 0, to: 1 },
            scaleX: { from: 0.5, to: 1 },
            scaleY: { from: 0.5, to: 1 },
            duration: 200,
            ease: 'Back.easeOut',
            onComplete: () => {
                // Hold, then fade out
                this.time.delayedCall(duration, () => {
                    this.tweens.add({
                        targets: this.notificationText,
                        alpha: 0,
                        y: this.notificationText.y - 50,
                        duration: 300,
                        onComplete: () => {
                            this.notificationText.y = this.scale.height / 2 - 100;
                        }
                    });
                });
            }
        });
    }

    public showTweetStorm(effect: { type: string; text: string; duration: number }): void {
        this.tickerBackground.setVisible(true);
        this.tickerText.setVisible(true);
        this.tickerText.setText(effect.text);
        this.tickerText.x = this.scale.width;

        // Scroll text across screen
        this.tweens.add({
            targets: this.tickerText,
            x: -this.tickerText.width,
            duration: 5000,
            repeat: -1,
        });

        // Hide after duration
        this.time.delayedCall(effect.duration, () => {
            this.tickerBackground.setVisible(false);
            this.tickerText.setVisible(false);
            this.tweens.killTweensOf(this.tickerText);
        });
    }

    private onRegistryChange(_parent: any, key: string, value: any): void {
        switch (key) {
            case 'health':
                this.updateHealth(value);
                break;
            case 'score':
                this.updateScore(value);
                break;
            case 'lives':
                this.updateLives(value);
                break;
            case 'levelTime':
                this.updateTimer(value);
                break;
            case 'currentWorld':
            case 'currentLevel':
                this.updateWorldLevel();
                break;
            case 'powerUps':
                this.updatePowerUpIndicators(value);
                break;
        }
    }

    private updateHealth(health: number): void {
        this.healthIcons.forEach((heart, index) => {
            heart.setTexture(index < health ? 'ui_heart' : 'ui_heart_empty');
        });
    }

    private updateScore(score: number): void {
        this.scoreText.setText(`${score}%`);

        // Pop animation
        this.tweens.add({
            targets: this.scoreText,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 100,
            yoyo: true,
        });
    }

    private updateLives(lives: number): void {
        // Convert lives to "Poll Numbers" for flavor
        const pollNumber = 40 + (lives * 5);
        this.livesText.setText(`${pollNumber}%`);
    }

    private updateTimer(time: number): void {
        const minutes = Math.floor(time / 60);
        const seconds = time % 60;
        this.timerText.setText(`TIME: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    }

    private updateWorldLevel(): void {
        const world = this.registry.get('currentWorld') || 1;
        const level = this.registry.get('currentLevel') || 1;
        this.worldLevelText.setText(`WORLD ${world}-${level}`);
    }

    private updatePowerUpIndicators(powerUps: any): void {
        this.tariffIndicator.setVisible(powerUps.tariffBlaster);
        this.bootsIndicator.setVisible(powerUps.buyAmericanBoots);
        this.jetpackIndicator.setVisible(powerUps.taxCutJetpack);
    }

    update(): void {
        const now = this.time.now;

        // Update Tariff Blaster timer
        if (this.tariffIndicator.visible) {
            const expiry = this.registry.get('tariffBlasterExpiry');
            if (expiry) {
                const remaining = Math.max(0, expiry - now);
                const seconds = Math.ceil(remaining / 1000);
                const text = this.tariffIndicator.getData('timerText') as Phaser.GameObjects.Text;
                text.setText(`${seconds}s`);
            } else {
                const text = this.tariffIndicator.getData('timerText') as Phaser.GameObjects.Text;
                text.setText('READY');
            }
        }

        // Update Boots timer
        if (this.bootsIndicator.visible) {
            const expiry = this.registry.get('buyAmericanBootsExpiry');
            if (expiry) {
                const remaining = Math.max(0, expiry - now);
                const seconds = Math.ceil(remaining / 1000);
                const text = this.bootsIndicator.getData('timerText') as Phaser.GameObjects.Text;
                text.setText(`${seconds}s`);
            } else {
                const text = this.bootsIndicator.getData('timerText') as Phaser.GameObjects.Text;
                text.setText('READY');
            }
        }
    }

    shutdown(): void {
        this.registry.events.off('changedata', this.onRegistryChange, this);
    }
}
