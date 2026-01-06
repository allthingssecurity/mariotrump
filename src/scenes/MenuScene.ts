/**
 * Menu Scene - Main menu with title and options
 */

import Phaser from 'phaser';
import { WORLD_CONFIG } from '../config/GameConfig';
import { AudioManager } from '../systems/AudioManager';

export class MenuScene extends Phaser.Scene {
    private titleText!: Phaser.GameObjects.Text;
    private buttons: Phaser.GameObjects.Container[] = [];
    private selectedIndex: number = 0;
    private stars!: Phaser.GameObjects.Graphics;
    private audioManager!: AudioManager;

    constructor() {
        super({ key: 'MenuScene' });
    }

    create(): void {
        const { width, height } = this.scale;

        // Animated starfield background
        this.createStarfield();

        // Title with animation
        this.createTitle(width);

        // Disclaimer text
        this.createDisclaimer(width, height);

        // Menu buttons
        this.createMenuButtons(width, height);

        // Setup input
        this.setupInput();

        // Ambient animations
        this.createAmbientEffects();

        // Initialize audio manager
        this.audioManager = new AudioManager(this);

        // Resume audio on first interaction
        this.input.once('pointerdown', () => {
            if (this.audioManager) this.audioManager.resume();
        });
    }

    private createStarfield(): void {
        this.stars = this.add.graphics();
        const numStars = 100;

        for (let i = 0; i < numStars; i++) {
            const x = Phaser.Math.Between(0, 800);
            const y = Phaser.Math.Between(0, 600);
            const size = Phaser.Math.Between(1, 3);
            const alpha = Phaser.Math.FloatBetween(0.3, 1);

            this.stars.fillStyle(0xffffff, alpha);
            this.stars.fillCircle(x, y, size);
        }

        // Animate star twinkle
        this.tweens.add({
            targets: this.stars,
            alpha: 0.7,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    }

    private createTitle(width: number): void {
        // Main title
        this.titleText = this.add.text(width / 2, 100, 'MARIOTRUMP', {
            fontSize: '48px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
            stroke: '#16213e',
            strokeThickness: 8,
        }).setOrigin(0.5);

        // Subtitle
        this.add.text(width / 2, 160, 'A Satirical Platformer Parody', {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        // Animate title
        this.tweens.add({
            targets: this.titleText,
            y: 110,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        // Title glow effect
        this.tweens.add({
            targets: this.titleText,
            alpha: { from: 1, to: 0.8 },
            duration: 1500,
            yoyo: true,
            repeat: -1,
        });
    }

    private createDisclaimer(width: number, height: number): void {
        this.add.text(width / 2, height - 40,
            'PARODY/SATIRE. No affiliation with Nintendo or any political campaign.\nAll mechanics are fictionalized representations.',
            {
                fontSize: '8px',
                color: '#666666',
                fontFamily: '"Press Start 2P", monospace',
                align: 'center',
                lineSpacing: 4,
            }
        ).setOrigin(0.5);
    }

    private createMenuButtons(width: number, _height: number): void {
        const buttonData = [
            { text: 'NEW GAME', action: () => this.startNewGame() },
            { text: 'CONTINUE', action: () => this.continueGame() },
            { text: 'LEVEL SELECT', action: () => this.showLevelSelect() },
            { text: 'CODEX', action: () => this.showCodex() },
            { text: 'OPTIONS', action: () => this.showOptions() },
        ];

        const startY = 220;
        const spacing = 50;

        buttonData.forEach((data, index) => {
            const button = this.createButton(width / 2, startY + index * spacing, data.text, data.action);
            this.buttons.push(button);
        });

        // Highlight first button
        this.highlightButton(0);
    }

    private createButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
        const container = this.add.container(x, y);

        // Button background
        const bg = this.add.graphics();
        bg.fillStyle(0x16213e, 0.8);
        bg.fillRoundedRect(-120, -20, 240, 40, 8);
        bg.lineStyle(2, 0xe94560, 1);
        bg.strokeRoundedRect(-120, -20, 240, 40, 8);

        // Button text
        const buttonText = this.add.text(0, 0, text, {
            fontSize: '14px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        container.add([bg, buttonText]);
        container.setSize(240, 40);
        container.setInteractive();

        // Store callback and graphics for later
        container.setData('callback', callback);
        container.setData('bg', bg);
        container.setData('text', buttonText);

        // Mouse interactions
        container.on('pointerover', () => {
            this.selectedIndex = this.buttons.indexOf(container);
            this.highlightButton(this.selectedIndex);
        });

        container.on('pointerdown', () => {
            callback();
        });

        return container;
    }

    private highlightButton(index: number): void {
        this.buttons.forEach((button, i) => {
            const bg = button.getData('bg') as Phaser.GameObjects.Graphics;
            const text = button.getData('text') as Phaser.GameObjects.Text;

            bg.clear();

            if (i === index) {
                bg.fillStyle(0xe94560, 0.8);
                bg.fillRoundedRect(-120, -20, 240, 40, 8);
                bg.lineStyle(3, 0xffffff, 1);
                bg.strokeRoundedRect(-120, -20, 240, 40, 8);
                text.setColor('#ffffff');

                // Scale animation
                this.tweens.add({
                    targets: button,
                    scaleX: 1.05,
                    scaleY: 1.05,
                    duration: 100,
                });
            } else {
                bg.fillStyle(0x16213e, 0.8);
                bg.fillRoundedRect(-120, -20, 240, 40, 8);
                bg.lineStyle(2, 0xe94560, 1);
                bg.strokeRoundedRect(-120, -20, 240, 40, 8);
                text.setColor('#888888');

                this.tweens.add({
                    targets: button,
                    scaleX: 1,
                    scaleY: 1,
                    duration: 100,
                });
            }
        });
    }

    private setupInput(): void {
        // Keyboard navigation
        this.input.keyboard?.on('keydown-UP', () => {
            this.selectedIndex = (this.selectedIndex - 1 + this.buttons.length) % this.buttons.length;
            this.highlightButton(this.selectedIndex);
            this.playSelectSound();
        });

        this.input.keyboard?.on('keydown-DOWN', () => {
            this.selectedIndex = (this.selectedIndex + 1) % this.buttons.length;
            this.highlightButton(this.selectedIndex);
            this.playSelectSound();
        });

        this.input.keyboard?.on('keydown-ENTER', () => {
            const callback = this.buttons[this.selectedIndex].getData('callback') as () => void;
            callback();
            this.playConfirmSound();
        });

        this.input.keyboard?.on('keydown-SPACE', () => {
            const callback = this.buttons[this.selectedIndex].getData('callback') as () => void;
            callback();
            this.playConfirmSound();
        });
    }

    private createAmbientEffects(): void {
        // Floating particles
        const particles = this.add.graphics();

        for (let i = 0; i < 20; i++) {
            const x = Phaser.Math.Between(0, 800);
            const y = Phaser.Math.Between(200, 600);

            particles.fillStyle(0xe94560, 0.3);
            particles.fillCircle(x, y, 4);

            this.tweens.add({
                targets: { x, y, particles },
                y: y - 200,
                alpha: 0,
                duration: Phaser.Math.Between(3000, 6000),
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000),
            });
        }
    }

    private playSelectSound(): void {
        this.audioManager.playSound('select');
    }

    private playConfirmSound(): void {
        this.audioManager.playSound('confirm');
    }



    private startNewGame(): void {
        // Reset game state
        this.registry.set('score', 0);
        this.registry.set('lives', 3);
        this.registry.set('health', 3);
        this.registry.set('coins', 0);
        this.registry.set('currentWorld', 1);
        this.registry.set('currentLevel', 1);
        this.registry.set('supplyTokens', 0);
        this.registry.set('wageBadges', 0);
        this.registry.set('negotiationKeys', 0);
        this.registry.set('deficitFuel', 100);
        this.registry.set('checkpointData', null);
        this.registry.set('completedLevels', []);

        // Start game
        this.scene.start('GameScene');
        this.scene.launch('UIScene');
    }

    private continueGame(): void {
        // Check for saved data
        const savedData = localStorage.getItem('mariotrump_save');
        if (savedData) {
            const data = JSON.parse(savedData);
            Object.entries(data).forEach(([key, value]) => {
                this.registry.set(key, value);
            });
            this.scene.start('GameScene');
            this.scene.launch('UIScene');
        } else {
            // No save data, start new game
            this.startNewGame();
        }
    }

    private showLevelSelect(): void {
        this.scene.pause();
        this.showLevelSelectUI();
    }

    private showLevelSelectUI(): void {
        const { width, height } = this.scale;
        const overlay = this.add.container(0, 0);

        // Background overlay
        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.8);
        bg.fillRect(0, 0, width, height);
        overlay.add(bg);

        // Title
        const title = this.add.text(width / 2, 50, 'LEVEL SELECT', {
            fontSize: '24px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);
        overlay.add(title);

        // Level grid
        const completedLevels = this.registry.get('completedLevels') as string[] || [];
        let levelNum = 1;

        WORLD_CONFIG.worlds.forEach((world, worldIndex) => {
            const worldTitle = this.add.text(100, 100 + worldIndex * 150, world.name, {
                fontSize: '12px',
                color: '#ffffff',
                fontFamily: '"Press Start 2P", monospace',
            });
            overlay.add(worldTitle);

            for (let i = 0; i < world.levels; i++) {
                const x = 150 + i * 80;
                const y = 140 + worldIndex * 150;
                const levelKey = `${world.id}-${i + 1}`;
                const isCompleted = completedLevels.includes(levelKey);
                // Unlock all levels for now to fix user issue
                const isUnlocked = true;

                const levelBtn = this.add.graphics();
                levelBtn.fillStyle(isCompleted ? 0x2ecc71 : (isUnlocked ? 0xe94560 : 0x333333), 1);
                levelBtn.fillRoundedRect(x - 25, y - 25, 50, 50, 8);

                if (isUnlocked) {
                    levelBtn.lineStyle(2, 0xffffff, 1);
                    levelBtn.strokeRoundedRect(x - 25, y - 25, 50, 50, 8);
                }

                overlay.add(levelBtn);

                const levelText = this.add.text(x, y, i === 3 ? 'BOSS' : `${i + 1}`, {
                    fontSize: i === 3 ? '8px' : '12px',
                    color: '#ffffff',
                    fontFamily: '"Press Start 2P", monospace',
                }).setOrigin(0.5);
                overlay.add(levelText);

                if (isUnlocked) {
                    // Use a filled rectangle with almost 0 alpha to ensure it catches input
                    const hitArea = this.add.rectangle(x, y, 50, 50, 0xffffff, 0.01).setInteractive({ useHandCursor: true });
                    hitArea.on('pointerdown', () => {
                        console.log(`Starting World ${world.id} Level ${i + 1}`);
                        this.registry.set('currentWorld', world.id);
                        this.registry.set('currentLevel', i + 1);

                        // Clear any existing overlays
                        overlay.destroy();

                        // Start game
                        this.scene.start('GameScene');
                        this.scene.launch('UIScene');
                    });
                    overlay.add(hitArea);
                }

                levelNum++;
            }
        });

        // Close button
        const closeBtn = this.add.text(width - 50, 30, 'X', {
            fontSize: '24px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5).setInteractive();

        closeBtn.on('pointerdown', () => {
            overlay.destroy();
            this.scene.resume();
        });

        overlay.add(closeBtn);

        // ESC to close
        const escKey = this.input.keyboard?.addKey('ESC');
        escKey?.on('down', () => {
            overlay.destroy();
            escKey.removeAllListeners();
        });
    }

    private showCodex(): void {
        this.scene.launch('CodexScene');
        this.scene.pause();
    }

    private showOptions(): void {
        const { width, height } = this.scale;
        const overlay = this.add.container(0, 0);

        // Background
        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.9);
        bg.fillRect(0, 0, width, height);
        overlay.add(bg);

        // Title
        const title = this.add.text(width / 2, 80, 'OPTIONS', {
            fontSize: '24px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);
        overlay.add(title);

        // Audio toggle
        const audioEnabled = this.registry.get('audioEnabled') as boolean;
        const audioText = this.add.text(width / 2 - 100, 180, 'AUDIO:', {
            fontSize: '14px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        });
        overlay.add(audioText);

        const audioToggle = this.add.text(width / 2 + 50, 180, audioEnabled ? 'ON' : 'OFF', {
            fontSize: '14px',
            color: audioEnabled ? '#2ecc71' : '#e74c3c',
            fontFamily: '"Press Start 2P", monospace',
        }).setInteractive();

        audioToggle.on('pointerdown', () => {
            const current = this.registry.get('audioEnabled') as boolean;
            this.registry.set('audioEnabled', !current);
            audioToggle.setText(!current ? 'ON' : 'OFF');
            audioToggle.setColor(!current ? '#2ecc71' : '#e74c3c');
        });
        overlay.add(audioToggle);

        // Controls info
        const controlsTitle = this.add.text(width / 2, 260, 'CONTROLS', {
            fontSize: '16px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);
        overlay.add(controlsTitle);

        const controls = [
            'LEFT/RIGHT or A/D - Move',
            'SPACE or W - Jump',
            'DOWN or S - Crouch',
            'Z - Action (Use Power-up)',
            'X or SHIFT - Dash',
            'ESC - Pause',
            '` - Debug Mode',
        ];

        controls.forEach((ctrl, i) => {
            const text = this.add.text(width / 2, 300 + i * 30, ctrl, {
                fontSize: '10px',
                color: '#888888',
                fontFamily: '"Press Start 2P", monospace',
            }).setOrigin(0.5);
            overlay.add(text);
        });

        // Close button
        const closeBtn = this.add.text(width / 2, height - 80, 'BACK', {
            fontSize: '16px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
            backgroundColor: '#e94560',
            padding: { x: 20, y: 10 },
        }).setOrigin(0.5).setInteractive();

        closeBtn.on('pointerdown', () => {
            overlay.destroy();
        });
        overlay.add(closeBtn);

        // ESC to close
        const escKey = this.input.keyboard?.addKey('ESC');
        escKey?.on('down', () => {
            overlay.destroy();
            escKey.removeAllListeners();
        });
    }
}
