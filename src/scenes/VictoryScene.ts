/**
 * Victory Scene - Game completion celebration
 */

import Phaser from 'phaser';

export class VictoryScene extends Phaser.Scene {
    private confetti: Phaser.GameObjects.Graphics[] = [];

    constructor() {
        super({ key: 'VictoryScene' });
    }

    create(): void {
        const { width, height } = this.scale;

        // Background
        this.cameras.main.setBackgroundColor(0x0f3460);

        // Create confetti effect
        this.createConfetti();

        // Victory text
        const victoryText = this.add.text(width / 2, 100, 'VICTORY!', {
            fontSize: '48px',
            color: '#ffd700',
            fontFamily: '"Press Start 2P", monospace',
            stroke: '#000000',
            strokeThickness: 6,
        }).setOrigin(0.5);

        // Rainbow color animation
        this.tweens.add({
            targets: victoryText,
            scaleX: { from: 1, to: 1.2 },
            scaleY: { from: 1, to: 1.2 },
            duration: 500,
            yoyo: true,
            repeat: -1,
        });

        // Subtitle
        this.add.text(width / 2, 160, 'YOU COMPLETED ALL WORLDS!', {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        // Statistics panel
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0x1a1a2e, 0.9);
        panelBg.fillRoundedRect(width / 2 - 200, 200, 400, 200, 12);
        panelBg.lineStyle(3, 0xffd700, 1);
        panelBg.strokeRoundedRect(width / 2 - 200, 200, 400, 200, 12);

        // Stats
        const score = this.registry.get('score') || 0;
        const coins = this.registry.get('coins') || 0;
        const completedLevels = this.registry.get('completedLevels') as string[] || [];

        const stats = [
            { label: 'FINAL SCORE', value: score.toString(), color: '#ffd700' },
            { label: 'APPROVAL POINTS', value: coins.toString(), color: '#f1c40f' },
            { label: 'LEVELS COMPLETED', value: `${completedLevels.length}/10`, color: '#2ecc71' },
            { label: 'RATING', value: this.calculateRating(score), color: '#e94560' },
        ];

        stats.forEach((stat, index) => {
            this.add.text(width / 2 - 180, 220 + index * 45, stat.label + ':', {
                fontSize: '10px',
                color: '#888888',
                fontFamily: '"Press Start 2P", monospace',
            });

            this.add.text(width / 2 + 180, 220 + index * 45, stat.value, {
                fontSize: '14px',
                color: stat.color,
                fontFamily: '"Press Start 2P", monospace',
            }).setOrigin(1, 0);
        });

        // Buttons
        const playAgainBtn = this.add.text(width / 2 - 100, height - 120, 'PLAY AGAIN', {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
            backgroundColor: '#2ecc71',
            padding: { x: 15, y: 10 },
        }).setOrigin(0.5).setInteractive();

        playAgainBtn.on('pointerover', () => playAgainBtn.setStyle({ backgroundColor: '#27ae60' }));
        playAgainBtn.on('pointerout', () => playAgainBtn.setStyle({ backgroundColor: '#2ecc71' }));
        playAgainBtn.on('pointerdown', () => this.playAgain());

        const menuBtn = this.add.text(width / 2 + 100, height - 120, 'MAIN MENU', {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
            backgroundColor: '#e94560',
            padding: { x: 15, y: 10 },
        }).setOrigin(0.5).setInteractive();

        menuBtn.on('pointerover', () => menuBtn.setStyle({ backgroundColor: '#c0392b' }));
        menuBtn.on('pointerout', () => menuBtn.setStyle({ backgroundColor: '#e94560' }));
        menuBtn.on('pointerdown', () => this.goToMenu());

        // Thank you message
        this.add.text(width / 2, height - 60, 'Thanks for playing this satirical parody!', {
            fontSize: '10px',
            color: '#888888',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        // Disclaimer
        this.add.text(width / 2, height - 30,
            'PARODY/SATIRE. No affiliation with Nintendo or political campaigns.', {
            fontSize: '6px',
            color: '#444444',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);
    }

    private createConfetti(): void {
        const colors = [0xe94560, 0xffd700, 0x2ecc71, 0x3498db, 0x9b59b6];

        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, 800);
            const y = Phaser.Math.Between(-200, 0);
            const color = Phaser.Utils.Array.GetRandom(colors);

            const confetti = this.add.graphics();
            confetti.fillStyle(color, 1);
            confetti.fillRect(0, 0, 10, 10);
            confetti.x = x;
            confetti.y = y;

            this.confetti.push(confetti);

            // Animate falling
            this.tweens.add({
                targets: confetti,
                y: 700,
                x: x + Phaser.Math.Between(-100, 100),
                rotation: Phaser.Math.Between(0, 360) * Math.PI / 180,
                duration: Phaser.Math.Between(3000, 6000),
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000),
            });
        }
    }

    private calculateRating(score: number): string {
        if (score >= 100000) return 'S+';
        if (score >= 80000) return 'S';
        if (score >= 60000) return 'A';
        if (score >= 40000) return 'B';
        if (score >= 20000) return 'C';
        return 'D';
    }

    private playAgain(): void {
        // Reset game state
        this.registry.set('score', 0);
        this.registry.set('lives', 3);
        this.registry.set('health', 3);
        this.registry.set('coins', 0);
        this.registry.set('currentWorld', 1);
        this.registry.set('currentLevel', 1);
        this.registry.set('checkpointData', null);
        this.registry.set('completedLevels', []);

        this.scene.start('GameScene');
        this.scene.launch('UIScene');
    }

    private goToMenu(): void {
        this.scene.start('MenuScene');
    }
}
