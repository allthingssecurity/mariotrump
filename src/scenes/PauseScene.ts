/**
 * Pause Scene - Pause menu overlay
 */

import Phaser from 'phaser';

export class PauseScene extends Phaser.Scene {
    private buttons: Phaser.GameObjects.Container[] = [];
    private selectedIndex: number = 0;

    constructor() {
        super({ key: 'PauseScene' });
    }

    create(): void {
        const { width, height } = this.scale;

        // Semi-transparent overlay
        const overlay = this.add.graphics();
        overlay.fillStyle(0x000000, 0.7);
        overlay.fillRect(0, 0, width, height);

        // Pause title
        this.add.text(width / 2, 100, 'PAUSED', {
            fontSize: '32px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        // Menu buttons
        const buttonData = [
            { text: 'RESUME', action: () => this.resumeGame() },
            { text: 'CODEX', action: () => this.showCodex() },
            { text: 'OPTIONS', action: () => this.showOptions() },
            { text: 'RESTART LEVEL', action: () => this.restartLevel() },
            { text: 'QUIT TO MENU', action: () => this.quitToMenu() },
        ];

        const startY = 200;
        const spacing = 50;

        buttonData.forEach((data, index) => {
            const button = this.createButton(width / 2, startY + index * spacing, data.text, data.action);
            this.buttons.push(button);
        });

        this.highlightButton(0);

        // Input handling
        this.setupInput();
    }

    private createButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
        const container = this.add.container(x, y);

        const bg = this.add.graphics();
        bg.fillStyle(0x16213e, 0.9);
        bg.fillRoundedRect(-120, -18, 240, 36, 6);
        bg.lineStyle(2, 0xe94560, 1);
        bg.strokeRoundedRect(-120, -18, 240, 36, 6);

        const buttonText = this.add.text(0, 0, text, {
            fontSize: '12px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        container.add([bg, buttonText]);
        container.setSize(240, 36);
        container.setInteractive();

        container.setData('callback', callback);
        container.setData('bg', bg);
        container.setData('text', buttonText);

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
                bg.fillStyle(0xe94560, 0.9);
                bg.fillRoundedRect(-120, -18, 240, 36, 6);
                bg.lineStyle(2, 0xffffff, 1);
                bg.strokeRoundedRect(-120, -18, 240, 36, 6);
                text.setColor('#ffffff');
            } else {
                bg.fillStyle(0x16213e, 0.9);
                bg.fillRoundedRect(-120, -18, 240, 36, 6);
                bg.lineStyle(2, 0xe94560, 1);
                bg.strokeRoundedRect(-120, -18, 240, 36, 6);
                text.setColor('#888888');
            }
        });
    }

    private setupInput(): void {
        this.input.keyboard?.on('keydown-UP', () => {
            this.selectedIndex = (this.selectedIndex - 1 + this.buttons.length) % this.buttons.length;
            this.highlightButton(this.selectedIndex);
        });

        this.input.keyboard?.on('keydown-DOWN', () => {
            this.selectedIndex = (this.selectedIndex + 1) % this.buttons.length;
            this.highlightButton(this.selectedIndex);
        });

        this.input.keyboard?.on('keydown-ENTER', () => {
            const callback = this.buttons[this.selectedIndex].getData('callback') as () => void;
            callback();
        });

        this.input.keyboard?.on('keydown-ESC', () => {
            this.resumeGame();
        });
    }

    private resumeGame(): void {
        this.scene.stop();
        this.scene.resume('GameScene');
    }

    private showCodex(): void {
        this.scene.launch('CodexScene');
    }

    private showOptions(): void {
        // Similar to menu options
        const { width, height } = this.scale;

        const optionsOverlay = this.add.container(0, 0);

        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.9);
        bg.fillRect(0, 0, width, height);
        optionsOverlay.add(bg);

        const title = this.add.text(width / 2, 80, 'OPTIONS', {
            fontSize: '24px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);
        optionsOverlay.add(title);

        // Audio toggle
        const audioEnabled = this.registry.get('audioEnabled') as boolean;
        const audioLabel = this.add.text(width / 2 - 100, 180, 'AUDIO:', {
            fontSize: '14px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        });
        optionsOverlay.add(audioLabel);

        const audioValue = this.add.text(width / 2 + 50, 180, audioEnabled ? 'ON' : 'OFF', {
            fontSize: '14px',
            color: audioEnabled ? '#2ecc71' : '#e74c3c',
            fontFamily: '"Press Start 2P", monospace',
        }).setInteractive();

        audioValue.on('pointerdown', () => {
            const current = this.registry.get('audioEnabled') as boolean;
            this.registry.set('audioEnabled', !current);
            audioValue.setText(!current ? 'ON' : 'OFF');
            audioValue.setColor(!current ? '#2ecc71' : '#e74c3c');
        });
        optionsOverlay.add(audioValue);

        // Back button
        const backBtn = this.add.text(width / 2, height - 100, 'BACK', {
            fontSize: '14px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
            backgroundColor: '#e94560',
            padding: { x: 20, y: 10 },
        }).setOrigin(0.5).setInteractive();

        backBtn.on('pointerdown', () => {
            optionsOverlay.destroy();
        });
        optionsOverlay.add(backBtn);
    }

    private restartLevel(): void {
        this.scene.stop();
        this.scene.stop('GameScene');
        this.scene.stop('UIScene');
        this.registry.set('checkpointData', null);
        this.scene.start('GameScene');
        this.scene.launch('UIScene');
    }

    private quitToMenu(): void {
        this.scene.stop();
        this.scene.stop('GameScene');
        this.scene.stop('UIScene');
        this.scene.start('MenuScene');
    }
}
