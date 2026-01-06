/**
 * Sprite Generator - Procedurally generates all game sprites
 */

import Phaser from 'phaser';

export class SpriteGenerator {
    private scene: Phaser.Scene;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    /**
     * Generate the main player sprite - "President T." caricature
     * Generic features: suit, red tie, exaggerated hair shape
     */
    generatePlayerSprite(key: string, width: number, height: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Body (Blue Suit)
        graphics.fillStyle(0x002244); // Dark blue suit
        graphics.fillRect(6, 18, 20, 22);

        // White Shirt
        graphics.fillStyle(0xffffff);
        graphics.fillTriangle(16, 18, 12, 26, 20, 26);

        // Red Tie (Long)
        graphics.fillStyle(0xff0000); // Bright red
        graphics.fillTriangle(14, 20, 18, 20, 16, 38);

        // Head (Tan skin)
        graphics.fillStyle(0xffccaa);
        graphics.fillRoundedRect(10, 6, 12, 14, 4);

        // Hair (Blonde, specific shape)
        graphics.fillStyle(0xffdd44); // Blonde
        graphics.fillRoundedRect(8, 2, 16, 8, 2); // Top
        graphics.fillTriangle(8, 6, 8, 12, 6, 8); // Side swoop left
        graphics.fillTriangle(24, 6, 24, 12, 26, 8); // Side swoop right

        // Face details
        graphics.fillStyle(0xcc9977); // Nose shadow
        graphics.fillRect(15, 12, 2, 3);

        // Eyes
        graphics.fillStyle(0x000000);
        graphics.fillRect(12, 10, 2, 2);
        graphics.fillRect(18, 10, 2, 2);

        // Mouth (pouting/speaking)
        graphics.fillStyle(0xaa6644);
        graphics.fillRect(14, 16, 4, 1);

        // Arms (Blue suit)
        graphics.fillStyle(0x002244);
        graphics.fillRect(2, 20, 6, 14); // Left arm
        graphics.fillRect(24, 20, 6, 14); // Right arm

        // Hands (Tan)
        graphics.fillStyle(0xffccaa);
        graphics.fillCircle(5, 36, 3);
        graphics.fillCircle(27, 36, 3);

        // Pointing finger (Right hand)
        graphics.fillRect(26, 32, 2, 6);

        // Legs (Blue pants)
        graphics.fillStyle(0x002244);
        graphics.fillRect(8, 40, 6, 8);
        graphics.fillRect(18, 40, 6, 8);

        // Shoes (Black)
        graphics.fillStyle(0x000000);
        graphics.fillRect(6, 46, 10, 4);
        graphics.fillRect(18, 46, 10, 4);

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    /**
     * Generate tile sprites
     */
    generateTileSprite(key: string, color: number, size: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Main fill
        graphics.fillStyle(color);
        graphics.fillRect(0, 0, size, size);

        // Border/highlight
        graphics.lineStyle(2, this.lightenColor(color, 30));
        graphics.strokeRect(1, 1, size - 2, size - 2);

        // Texture details
        graphics.lineStyle(1, this.darkenColor(color, 30));
        graphics.lineBetween(0, size / 2, size, size / 2);
        graphics.lineBetween(size / 2, 0, size / 2, size);

        // Corner shading
        graphics.fillStyle(this.darkenColor(color, 20), 0.5);
        graphics.fillTriangle(size, 0, size, size, size - 8, size);

        graphics.generateTexture(key, size, size);
        graphics.destroy();
    }

    /**
     * Generate enemy sprites
     */
    generateGoonSprite(key: string, width: number, height: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Body
        graphics.fillStyle(0x555555);
        graphics.fillRoundedRect(4, 8, 24, 20, 4);

        // Head
        graphics.fillStyle(0xcccccc);
        graphics.fillCircle(16, 8, 8);

        // Eyes (angry)
        graphics.fillStyle(0xff0000);
        graphics.fillCircle(12, 7, 3);
        graphics.fillCircle(20, 7, 3);

        // Legs
        graphics.fillStyle(0x333333);
        graphics.fillRect(8, 26, 5, 6);
        graphics.fillRect(19, 26, 5, 6);

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    generateFlyerSprite(key: string, width: number, height: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Body
        graphics.fillStyle(0x6666ff);
        graphics.fillEllipse(16, 16, 20, 16);

        // Wings
        graphics.fillStyle(0x9999ff);
        graphics.fillTriangle(0, 16, 8, 8, 8, 24);
        graphics.fillTriangle(32, 16, 24, 8, 24, 24);

        // Eyes
        graphics.fillStyle(0xffffff);
        graphics.fillCircle(12, 14, 4);
        graphics.fillCircle(20, 14, 4);
        graphics.fillStyle(0x000000);
        graphics.fillCircle(12, 14, 2);
        graphics.fillCircle(20, 14, 2);

        // Propeller
        graphics.fillStyle(0x333333);
        graphics.fillRect(14, 2, 4, 4);
        graphics.fillRect(6, 4, 20, 2);

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    generateTankerSprite(key: string, width: number, height: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Large body
        graphics.fillStyle(0x884422);
        graphics.fillRoundedRect(4, 8, 40, 32, 8);

        // Armor plates
        graphics.fillStyle(0xaa6633);
        graphics.fillRect(8, 12, 32, 6);
        graphics.fillRect(8, 28, 32, 6);

        // Head
        graphics.fillStyle(0xcc8844);
        graphics.fillCircle(24, 10, 10);

        // Angry eyes
        graphics.fillStyle(0xff0000);
        graphics.fillCircle(20, 8, 4);
        graphics.fillCircle(28, 8, 4);

        // Horn/spike
        graphics.fillStyle(0xffcc00);
        graphics.fillTriangle(24, 0, 20, 6, 28, 6);

        // Legs (stubby)
        graphics.fillStyle(0x663311);
        graphics.fillRect(8, 40, 10, 8);
        graphics.fillRect(30, 40, 10, 8);

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    generateTradeMobSprite(key: string, width: number, height: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Body (like a box/cargo)
        graphics.fillStyle(0x8b4513);
        graphics.fillRect(4, 8, 24, 20);

        // "TRADE" label
        graphics.fillStyle(0xffffff);
        graphics.fillRect(6, 12, 20, 8);

        // Eyes on top
        graphics.fillStyle(0xffff00);
        graphics.fillCircle(10, 6, 4);
        graphics.fillCircle(22, 6, 4);
        graphics.fillStyle(0x000000);
        graphics.fillCircle(10, 6, 2);
        graphics.fillCircle(22, 6, 2);

        // Legs
        graphics.fillStyle(0x654321);
        graphics.fillRect(6, 28, 6, 4);
        graphics.fillRect(20, 28, 6, 4);

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    generateBossSprite(key: string, width: number, height: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Large imposing body
        graphics.fillStyle(0x2c3e50);
        graphics.fillRoundedRect(8, 20, 80, 60, 12);

        // Suit jacket
        graphics.fillStyle(0x1a252f);
        graphics.fillRoundedRect(12, 24, 72, 52, 8);

        // Head
        graphics.fillStyle(0xffd5b4);
        graphics.fillEllipse(48, 18, 30, 24);

        // Hair (exaggerated)
        graphics.fillStyle(0xf5d742);
        graphics.fillEllipse(48, 6, 36, 16);

        // Eyes (intimidating)
        graphics.fillStyle(0x000000);
        graphics.fillCircle(38, 18, 5);
        graphics.fillCircle(58, 18, 5);

        // Eyebrows (angry)
        graphics.lineStyle(4, 0x654321);
        graphics.lineBetween(32, 12, 42, 14);
        graphics.lineBetween(64, 12, 54, 14);

        // Big red tie
        graphics.fillStyle(0xe94560);
        graphics.fillTriangle(42, 30, 54, 30, 48, 75);

        // Arms
        graphics.fillStyle(0x2c3e50);
        graphics.fillRect(0, 30, 12, 40);
        graphics.fillRect(84, 30, 12, 40);

        // Fists
        graphics.fillStyle(0xffd5b4);
        graphics.fillCircle(6, 72, 8);
        graphics.fillCircle(90, 72, 8);

        // "DEAL" on chest
        graphics.fillStyle(0xffd700);
        graphics.fillRect(30, 55, 36, 12);

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    /**
     * Generate pickup sprites
     */
    generateCoinSprite(key: string, size: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Coin body
        graphics.fillStyle(0xffd700);
        graphics.fillCircle(size / 2, size / 2, size / 2 - 1);

        // Inner circle
        graphics.lineStyle(2, 0xffaa00);
        graphics.strokeCircle(size / 2, size / 2, size / 2 - 3);

        // $ symbol
        graphics.fillStyle(0xcc8800);
        graphics.fillRect(size / 2 - 1, size / 4, 2, size / 2);

        graphics.generateTexture(key, size, size);
        graphics.destroy();
    }

    generateHealthSprite(key: string, size: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Heart shape
        graphics.fillStyle(0xff4444);

        const cx = size / 2;
        const cy = size / 2;
        const r = size / 4;

        graphics.fillCircle(cx - r / 2, cy - r / 2, r);
        graphics.fillCircle(cx + r / 2, cy - r / 2, r);
        graphics.fillTriangle(
            cx - r, cy,
            cx + r, cy,
            cx, cy + r * 1.5
        );

        graphics.generateTexture(key, size, size);
        graphics.destroy();
    }

    generateTokenSprite(key: string, size: number, color: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Hexagon token
        graphics.fillStyle(color);

        const cx = size / 2;
        const cy = size / 2;
        const r = size / 2 - 2;

        graphics.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3 - Math.PI / 6;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            if (i === 0) {
                graphics.moveTo(x, y);
            } else {
                graphics.lineTo(x, y);
            }
        }
        graphics.closePath();
        graphics.fillPath();

        // Inner detail
        graphics.lineStyle(2, this.lightenColor(color, 40));
        graphics.strokeCircle(cx, cy, r / 2);

        graphics.generateTexture(key, size, size);
        graphics.destroy();
    }

    generateKeySprite(key: string, size: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Key head
        graphics.fillStyle(0xffd700);
        graphics.fillCircle(size / 3, size / 3, size / 3);

        // Key hole
        graphics.fillStyle(0x000000);
        graphics.fillCircle(size / 3, size / 3, size / 8);

        // Key shaft
        graphics.fillStyle(0xffd700);
        graphics.fillRect(size / 3, size / 3, size / 2, size / 6);

        // Key teeth
        graphics.fillRect(size * 0.7, size / 3, size / 8, size / 4);
        graphics.fillRect(size * 0.8, size / 3, size / 8, size / 5);

        graphics.generateTexture(key, size, size);
        graphics.destroy();
    }

    generatePowerUpSprite(key: string, size: number, color: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        if (key.includes('tariff')) {
            // Tariff Blaster - Looks like a document with a red stamp
            // Paper
            graphics.fillStyle(0xffffff);
            graphics.fillRect(4, 4, size - 8, size - 8);

            // Text lines
            graphics.fillStyle(0x000000);
            graphics.fillRect(8, 8, size - 16, 2);
            graphics.fillRect(8, 12, size - 16, 2);

            // Red Stamp
            graphics.lineStyle(2, 0xff0000);
            graphics.strokeRect(6, 14, size - 12, size - 20);
            graphics.fillStyle(0xff0000);
            graphics.fillRect(10, 18, size - 20, size - 28);

        } else if (key.includes('boots')) {
            // Boots
            graphics.fillStyle(color);
            graphics.fillRect(8, 16, 10, 12);
            graphics.fillRect(18, 16, 10, 12);
            graphics.fillRect(8, 28, 14, 4);
            graphics.fillRect(18, 28, 14, 4);
        } else {
            // Default Star for others
            graphics.fillStyle(color);
            const cx = size / 2;
            const cy = size / 2;
            const outerR = size / 2 - 2;
            const innerR = size / 4;

            graphics.beginPath();
            for (let i = 0; i < 10; i++) {
                const angle = (i * Math.PI) / 5 - Math.PI / 2;
                const r = i % 2 === 0 ? outerR : innerR;
                const x = cx + r * Math.cos(angle);
                const y = cy + r * Math.sin(angle);
                if (i === 0) graphics.moveTo(x, y);
                else graphics.lineTo(x, y);
            }
            graphics.closePath();
            graphics.fillPath();
        }

        graphics.generateTexture(key, size, size);
        graphics.destroy();
    }

    /**
     * Generate projectile sprites
     */
    generateProjectileSprite(key: string, size: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Circular projectile
        graphics.fillStyle(0xffaa00);
        graphics.fillCircle(size / 2, size / 2, size / 2 - 1);

        // Inner glow
        graphics.fillStyle(0xffff00);
        graphics.fillCircle(size / 2, size / 2, size / 4);

        graphics.generateTexture(key, size, size);
        graphics.destroy();
    }

    /**
     * Generate effect sprites
     */
    generateFogSprite(key: string, width: number, height: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Multiple overlapping circles for fog effect
        for (let i = 0; i < 10; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const r = Phaser.Math.Between(10, 30);
            const alpha = Phaser.Math.FloatBetween(0.1, 0.3);

            graphics.fillStyle(0x888888, alpha);
            graphics.fillCircle(x, y, r);
        }

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    generateGhostSprite(key: string, width: number, height: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Ghost body
        graphics.fillStyle(0x9999ff, 0.7);
        graphics.fillEllipse(width / 2, height / 3, width - 4, height / 2);

        // Ghost tail (wavy)
        graphics.fillTriangle(4, height / 2, width / 3, height, width / 6, height / 2);
        graphics.fillTriangle(width / 3, height / 2, width * 2 / 3, height, width / 2, height / 2);
        graphics.fillTriangle(width * 2 / 3, height / 2, width - 4, height, width * 5 / 6, height / 2);

        // Eyes
        graphics.fillStyle(0x000000);
        graphics.fillEllipse(width / 3, height / 3, 6, 8);
        graphics.fillEllipse(width * 2 / 3, height / 3, 6, 8);

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    /**
     * Generate UI sprites
     */
    generateHeartSprite(key: string, size: number, empty: boolean = false): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        const color = empty ? 0x333333 : 0xff4444;
        graphics.fillStyle(color);

        const cx = size / 2;
        const cy = size / 2;
        const r = size / 4;

        graphics.fillCircle(cx - r / 2, cy - r / 3, r);
        graphics.fillCircle(cx + r / 2, cy - r / 3, r);
        graphics.fillTriangle(
            cx - r, cy,
            cx + r, cy,
            cx, cy + r * 1.2
        );

        if (empty) {
            graphics.lineStyle(2, 0x666666);
            graphics.strokeCircle(cx - r / 2, cy - r / 3, r);
            graphics.strokeCircle(cx + r / 2, cy - r / 3, r);
        }

        graphics.generateTexture(key, size, size);
        graphics.destroy();
    }

    generateCheckpointSprite(key: string, width: number, height: number, active: boolean = false): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Flag pole
        graphics.fillStyle(0x8b4513);
        graphics.fillRect(width / 2 - 2, 0, 4, height);

        // Flag
        const flagColor = active ? 0x2ecc71 : 0xe94560;
        graphics.fillStyle(flagColor);
        graphics.fillTriangle(width / 2 + 2, 4, width - 2, 12, width / 2 + 2, 20);

        // Base
        graphics.fillStyle(0x666666);
        graphics.fillRect(width / 4, height - 8, width / 2, 8);

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    generateLadderSprite(key: string, width: number, height: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Side rails
        graphics.fillStyle(0x8b4513);
        graphics.fillRect(2, 0, 4, height);
        graphics.fillRect(width - 6, 0, 4, height);

        // Rungs
        const numRungs = 4;
        for (let i = 0; i < numRungs; i++) {
            const y = (height / numRungs) * i + 4;
            graphics.fillRect(6, y, width - 12, 3);
        }

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    generateGateSprite(key: string, width: number, height: number, open: boolean = false): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        if (open) {
            graphics.fillStyle(0x3498db, 0.3);
            graphics.fillRect(0, 0, width, height);
            graphics.lineStyle(2, 0x3498db, 0.5);
            graphics.strokeRect(2, 2, width - 4, height - 4);
        } else {
            // Solid gate
            graphics.fillStyle(0x2c3e50);
            graphics.fillRect(0, 0, width, height);

            // Bars
            graphics.fillStyle(0x95a5a6);
            for (let i = 1; i < 4; i++) {
                graphics.fillRect(i * (width / 4), 0, 4, height);
            }

            // "VISA" Sign
            graphics.fillStyle(0xe74c3c);
            graphics.fillRect(4, 10, width - 8, 12);

            // Lock
            graphics.fillStyle(0xf1c40f);
            graphics.fillCircle(width / 2, height / 2 + 10, 8);
        }

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    generateButtonSprite(key: string, size: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Button background
        graphics.fillStyle(0x333333, 0.8);
        graphics.fillCircle(size / 2, size / 2, size / 2 - 2);

        // Border
        graphics.lineStyle(3, 0xffffff, 0.5);
        graphics.strokeCircle(size / 2, size / 2, size / 2 - 4);

        // Arrow or symbol based on key
        graphics.fillStyle(0xffffff);
        if (key.includes('left')) {
            graphics.fillTriangle(size * 0.6, size / 2, size * 0.3, size / 4, size * 0.3, size * 0.75);
        } else if (key.includes('right')) {
            graphics.fillTriangle(size * 0.4, size / 2, size * 0.7, size / 4, size * 0.7, size * 0.75);
        } else if (key.includes('jump')) {
            graphics.fillTriangle(size / 2, size * 0.25, size * 0.25, size * 0.75, size * 0.75, size * 0.75);
        } else {
            graphics.fillCircle(size / 2, size / 2, size / 6);
        }

        graphics.generateTexture(key, size, size);
        graphics.destroy();
    }

    /**
     * Generate background sprites
     */
    generateBackground(key: string, width: number, height: number, theme: string): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Gradient background based on theme
        let topColor: number, bottomColor: number;

        switch (theme) {
            case 'urban':
                topColor = 0x1a1a2e;
                bottomColor = 0x2c3e50;
                break;
            case 'political':
                topColor = 0x0f0f1a;
                bottomColor = 0x1a1a2e;
                break;
            case 'resort':
                topColor = 0x0f3460;
                bottomColor = 0x1a5276;
                break;
            default:
                topColor = 0x1a1a2e;
                bottomColor = 0x2c3e50;
        }

        // Create gradient effect
        const steps = 10;
        for (let i = 0; i < steps; i++) {
            const t = i / steps;
            const color = this.lerpColor(topColor, bottomColor, t);
            graphics.fillStyle(color);
            graphics.fillRect(0, (height / steps) * i, width, height / steps + 1);
        }

        // Add buildings/structures based on theme
        if (theme === 'urban') {
            this.drawCityBuildings(graphics, width, height);
        } else if (theme === 'political') {
            this.drawCapitolBuildings(graphics, width, height);
        } else if (theme === 'resort') {
            this.drawResortBuildings(graphics, width, height);
        }

        // Stars
        graphics.fillStyle(0xffffff);
        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height / 2);
            const size = Phaser.Math.Between(1, 2);
            graphics.fillCircle(x, y, size);
        }

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    private drawCityBuildings(graphics: Phaser.GameObjects.Graphics, width: number, height: number): void {
        const buildingColors = [0x333344, 0x444455, 0x3a3a4a];

        for (let i = 0; i < 8; i++) {
            const x = (width / 8) * i;
            const w = Phaser.Math.Between(60, 100);
            const h = Phaser.Math.Between(100, 250);
            const y = height - h;

            graphics.fillStyle(Phaser.Utils.Array.GetRandom(buildingColors));
            graphics.fillRect(x, y, w, h);

            // Windows
            graphics.fillStyle(0xffffcc, 0.3);
            for (let wy = y + 10; wy < height - 10; wy += 20) {
                for (let wx = x + 10; wx < x + w - 10; wx += 15) {
                    if (Math.random() > 0.3) {
                        graphics.fillRect(wx, wy, 8, 12);
                    }
                }
            }
        }
    }

    private drawCapitolBuildings(graphics: Phaser.GameObjects.Graphics, width: number, height: number): void {
        // Central dome building
        graphics.fillStyle(0x4a4a5a);
        graphics.fillRect(width / 2 - 100, height - 150, 200, 150);

        // Dome
        graphics.fillStyle(0x5a5a6a);
        graphics.fillEllipse(width / 2, height - 150, 120, 80);

        // Pillars
        graphics.fillStyle(0x6a6a7a);
        for (let i = 0; i < 6; i++) {
            graphics.fillRect(width / 2 - 80 + i * 30, height - 120, 10, 70);
        }

        // Side buildings
        graphics.fillStyle(0x3a3a4a);
        graphics.fillRect(100, height - 100, 150, 100);
        graphics.fillRect(width - 250, height - 100, 150, 100);
    }

    private drawResortBuildings(graphics: Phaser.GameObjects.Graphics, width: number, height: number): void {
        // Palm trees
        graphics.fillStyle(0x8b4513);
        for (let i = 0; i < 4; i++) {
            const x = 100 + i * 180;
            graphics.fillRect(x, height - 120, 15, 120);

            // Fronds
            graphics.fillStyle(0x228b22);
            for (let j = 0; j < 5; j++) {
                const angle = (j - 2) * 0.4;
                graphics.fillTriangle(
                    x + 7, height - 120,
                    x + 7 + Math.cos(angle) * 60, height - 120 - Math.sin(angle) * 40 - 20,
                    x + 7 + Math.cos(angle) * 50, height - 120 - Math.sin(angle) * 30 - 10
                );
            }
            graphics.fillStyle(0x8b4513);
        }

        // Resort building
        graphics.fillStyle(0xfff8dc);
        graphics.fillRect(width / 2 - 80, height - 100, 160, 100);

        // Roof
        graphics.fillStyle(0xcd853f);
        graphics.fillTriangle(width / 2 - 100, height - 100, width / 2, height - 150, width / 2 + 100, height - 100);
    }

    generateParallaxLayer(key: string, width: number, height: number, color: number): void {
        const graphics = this.scene.make.graphics({ x: 0, y: 0 });

        // Hills/waves
        graphics.fillStyle(color, 0.5);

        graphics.beginPath();
        graphics.moveTo(0, height);

        for (let x = 0; x <= width; x += 20) {
            const y = height - 50 + Math.sin(x * 0.02) * 30 + Math.sin(x * 0.01) * 20;
            graphics.lineTo(x, y);
        }

        graphics.lineTo(width, height);
        graphics.closePath();
        graphics.fillPath();

        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    // Helper functions
    private lightenColor(color: number, amount: number): number {
        const r = Math.min(255, ((color >> 16) & 0xff) + amount);
        const g = Math.min(255, ((color >> 8) & 0xff) + amount);
        const b = Math.min(255, (color & 0xff) + amount);
        return (r << 16) | (g << 8) | b;
    }

    private darkenColor(color: number, amount: number): number {
        const r = Math.max(0, ((color >> 16) & 0xff) - amount);
        const g = Math.max(0, ((color >> 8) & 0xff) - amount);
        const b = Math.max(0, (color & 0xff) - amount);
        return (r << 16) | (g << 8) | b;
    }

    private lerpColor(color1: number, color2: number, t: number): number {
        const r1 = (color1 >> 16) & 0xff;
        const g1 = (color1 >> 8) & 0xff;
        const b1 = color1 & 0xff;

        const r2 = (color2 >> 16) & 0xff;
        const g2 = (color2 >> 8) & 0xff;
        const b2 = color2 & 0xff;

        const r = Math.round(r1 + (r2 - r1) * t);
        const g = Math.round(g1 + (g2 - g1) * t);
        const b = Math.round(b1 + (b2 - b1) * t);

        return (r << 16) | (g << 8) | b;
    }
}
