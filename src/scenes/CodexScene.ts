/**
 * Codex Scene - Policy mechanics reference
 */

import Phaser from 'phaser';
import { CODEX_ENTRIES } from '../config/GameConfig';

export class CodexScene extends Phaser.Scene {
    private entriesContainer!: Phaser.GameObjects.Container;
    private selectedIndex: number = 0;
    private entries: Phaser.GameObjects.Container[] = [];
    private detailPanel!: Phaser.GameObjects.Container;

    constructor() {
        super({ key: 'CodexScene' });
    }

    create(): void {
        const { width, height } = this.scale;

        // Background
        const bg = this.add.graphics();
        bg.fillStyle(0x0f0f1a, 0.95);
        bg.fillRect(0, 0, width, height);

        // Title
        this.add.text(width / 2, 40, 'POLICY CODEX', {
            fontSize: '24px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        // Subtitle
        this.add.text(width / 2, 70, 'Fictionalized Game Mechanics', {
            fontSize: '10px',
            color: '#888888',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);

        // Create entries list
        this.createEntriesList(width, height);

        // Create detail panel
        this.createDetailPanel(width, height);

        // Show first entry
        this.showEntryDetail(0);

        // Input
        this.setupInput();

        // Close button
        const closeBtn = this.add.text(width - 40, 30, 'X', {
            fontSize: '20px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5).setInteractive();

        closeBtn.on('pointerover', () => closeBtn.setColor('#ffffff'));
        closeBtn.on('pointerout', () => closeBtn.setColor('#e94560'));
        closeBtn.on('pointerdown', () => this.closeCodex());

        // Instructions
        this.add.text(width / 2, height - 30, 'UP/DOWN to navigate • ENTER to select • ESC to close', {
            fontSize: '8px',
            color: '#555555',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);
    }

    private createEntriesList(_width: number, height: number): void {
        this.entriesContainer = this.add.container(20, 100);

        const listWidth = 250;
        const listHeight = height - 160;

        // List background
        const listBg = this.add.graphics();
        listBg.fillStyle(0x16213e, 0.8);
        listBg.fillRoundedRect(0, 0, listWidth, listHeight, 8);
        listBg.lineStyle(2, 0xe94560, 0.5);
        listBg.strokeRoundedRect(0, 0, listWidth, listHeight, 8);
        this.entriesContainer.add(listBg);

        // Create entry items
        CODEX_ENTRIES.forEach((entry, index) => {
            const entryContainer = this.createEntryItem(10, 10 + index * 45, entry, index);
            this.entries.push(entryContainer);
            this.entriesContainer.add(entryContainer);
        });



        // Highlight first entry
        this.highlightEntry(0);
    }

    private createEntryItem(x: number, y: number, entry: any, index: number): Phaser.GameObjects.Container {
        const container = this.add.container(x, y);

        const bg = this.add.graphics();
        bg.fillStyle(0x1a1a2e, 0.8);
        bg.fillRoundedRect(0, 0, 230, 40, 4);

        const title = this.add.text(10, 12, entry.title, {
            fontSize: '10px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
        });

        container.add([bg, title]);
        container.setSize(230, 40);
        container.setInteractive();

        container.setData('bg', bg);
        container.setData('title', title);
        container.setData('index', index);

        container.on('pointerover', () => {
            this.selectedIndex = index;
            this.highlightEntry(index);
        });

        container.on('pointerdown', () => {
            this.showEntryDetail(index);
        });

        return container;
    }

    private highlightEntry(index: number): void {
        this.entries.forEach((entry, i) => {
            const bg = entry.getData('bg') as Phaser.GameObjects.Graphics;
            const title = entry.getData('title') as Phaser.GameObjects.Text;

            bg.clear();

            if (i === index) {
                bg.fillStyle(0xe94560, 0.8);
                bg.fillRoundedRect(0, 0, 230, 40, 4);
                title.setColor('#ffffff');
            } else {
                bg.fillStyle(0x1a1a2e, 0.8);
                bg.fillRoundedRect(0, 0, 230, 40, 4);
                title.setColor('#888888');
            }
        });
    }

    private createDetailPanel(width: number, height: number): void {
        const panelX = 290;
        const panelWidth = width - panelX - 20;
        const panelHeight = height - 160;

        this.detailPanel = this.add.container(panelX, 100);

        // Panel background
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0x16213e, 0.8);
        panelBg.fillRoundedRect(0, 0, panelWidth, panelHeight, 8);
        panelBg.lineStyle(2, 0xe94560, 0.5);
        panelBg.strokeRoundedRect(0, 0, panelWidth, panelHeight, 8);
        this.detailPanel.add(panelBg);

        // Placeholder content
        const placeholder = this.add.text(panelWidth / 2, panelHeight / 2, 'Select an entry', {
            fontSize: '12px',
            color: '#555555',
            fontFamily: '"Press Start 2P", monospace',
        }).setOrigin(0.5);
        this.detailPanel.add(placeholder);
    }

    private showEntryDetail(index: number): void {
        const entry = CODEX_ENTRIES[index];
        const panelWidth = this.scale.width - 290 - 20;
        const panelHeight = this.scale.height - 160;

        // Clear existing content
        this.detailPanel.removeAll(true);

        // Panel background
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0x16213e, 0.8);
        panelBg.fillRoundedRect(0, 0, panelWidth, panelHeight, 8);
        panelBg.lineStyle(2, 0xe94560, 0.5);
        panelBg.strokeRoundedRect(0, 0, panelWidth, panelHeight, 8);
        this.detailPanel.add(panelBg);

        // Title
        const title = this.add.text(20, 20, entry.title, {
            fontSize: '14px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        });
        this.detailPanel.add(title);

        // Decorative line
        const line = this.add.graphics();
        line.lineStyle(2, 0xe94560, 0.5);
        line.lineBetween(20, 50, panelWidth - 20, 50);
        this.detailPanel.add(line);

        // Description
        const description = this.add.text(20, 70, entry.description, {
            fontSize: '10px',
            color: '#ffffff',
            fontFamily: '"Press Start 2P", monospace',
            wordWrap: { width: panelWidth - 40 },
            lineSpacing: 8,
        });
        this.detailPanel.add(description);

        // Inspiration note
        const inspirationLabel = this.add.text(20, 170, 'INSPIRATION:', {
            fontSize: '8px',
            color: '#e94560',
            fontFamily: '"Press Start 2P", monospace',
        });
        this.detailPanel.add(inspirationLabel);

        const inspiration = this.add.text(20, 190, entry.inspiration, {
            fontSize: '9px',
            color: '#888888',
            fontFamily: '"Press Start 2P", monospace',
            wordWrap: { width: panelWidth - 40 },
            lineSpacing: 6,
        });
        this.detailPanel.add(inspiration);

        // Disclaimer
        const disclaimer = this.add.text(20, panelHeight - 60,
            'This is a fictionalized game mechanic.\nNot a factual representation.', {
            fontSize: '7px',
            color: '#555555',
            fontFamily: '"Press Start 2P", monospace',
            lineSpacing: 4,
        });
        this.detailPanel.add(disclaimer);
    }

    private setupInput(): void {
        this.input.keyboard?.on('keydown-UP', () => {
            this.selectedIndex = (this.selectedIndex - 1 + CODEX_ENTRIES.length) % CODEX_ENTRIES.length;
            this.highlightEntry(this.selectedIndex);
            this.showEntryDetail(this.selectedIndex);
        });

        this.input.keyboard?.on('keydown-DOWN', () => {
            this.selectedIndex = (this.selectedIndex + 1) % CODEX_ENTRIES.length;
            this.highlightEntry(this.selectedIndex);
            this.showEntryDetail(this.selectedIndex);
        });

        this.input.keyboard?.on('keydown-ENTER', () => {
            this.showEntryDetail(this.selectedIndex);
        });

        this.input.keyboard?.on('keydown-ESC', () => {
            this.closeCodex();
        });
    }

    private closeCodex(): void {
        this.scene.stop();

        // Resume the appropriate scene
        if (this.scene.isActive('PauseScene')) {
            // Keep pause scene active
        } else if (this.scene.isPaused('GameScene')) {
            this.scene.resume('GameScene');
        } else if (this.scene.isPaused('MenuScene')) {
            this.scene.resume('MenuScene');
        }
    }
}
