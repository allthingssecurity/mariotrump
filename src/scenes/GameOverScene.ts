/**
 * Game Over Scene
 */

import Phaser from 'phaser';

export class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    create(): void {
        const { width, height } = this.scale;

        // Background
        this.cameras.main.setBackgroundColor(0x1a1a2e);

        // Game Over text
        const gameOverText = this.add.text(width / 2, height / 3, 'GAME OVER', {
            fontSize: '48px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
            stroke: '#000000',
            strokeThickness: 6,
        }).setOrigin(0.5);

        // Animate text
        this.tweens.add({
            targets: gameOverText,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        // Final score
        const score = this.registry.get('score') || 0;
        this.add.text(width / 2, height / 2, `FINAL SCORE: ${score}`, {
            fontSize: '16px',
            color: '#ffd700',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        // Statistics
        const coins = this.registry.get('coins') || 0;
        const completedLevels = this.registry.get('completedLevels') as string[] || [];

        this.add.text(width / 2, height / 2 + 40, `APPROVAL POINTS: ${coins}`, {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 + 70, `LEVELS COMPLETED: ${completedLevels.length}`, {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        // Retry button
        const retryBtn = this.add.text(width / 2, height - 150, 'TRY AGAIN', {
            fontSize: '16px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
            backgroundColor: '#e94560',
            padding: { x: 30, y: 15 },
        }).setOrigin(0.5).setInteractive();

        retryBtn.on('pointerover', () => {
            retryBtn.setStyle({ backgroundColor: '#ffffff', color: '#e94560' });
        });

        retryBtn.on('pointerout', () => {
            retryBtn.setStyle({ backgroundColor: '#e94560', color: '#ffffff' });
        });

        retryBtn.on('pointerdown', () => {
            this.restartGame();
        });

        // Menu button
        const menuBtn = this.add.text(width / 2, height - 90, 'MAIN MENU', {
            fontSize: '12px',
            color: '#888888',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5).setInteractive();

        menuBtn.on('pointerover', () => menuBtn.setColor('#ffffff'));
        menuBtn.on('pointerout', () => menuBtn.setColor('#888888'));
        menuBtn.on('pointerdown', () => this.goToMenu());

        // Input
        this.input.keyboard?.on('keydown-ENTER', () => this.restartGame());
        this.input.keyboard?.on('keydown-ESC', () => this.goToMenu());

        // Disclaimer
        this.add.text(width / 2, height - 30,
            'PARODY/SATIRE. No affiliation with Nintendo or political campaigns.', {
            fontSize: '6px',
            color: '#444444',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);
    }

    private restartGame(): void {
        // Reset game state
        this.registry.set('score', 0);
        this.registry.set('lives', 3);
        this.registry.set('health', 3);
        this.registry.set('coins', 0);
        this.registry.set('currentWorld', 1);
        this.registry.set('currentLevel', 1);
        this.registry.set('checkpointData', null);

        this.scene.start('GameScene');
        this.scene.launch('UIScene');
    }

    private goToMenu(): void {
        this.scene.start('MenuScene');
    }
}
