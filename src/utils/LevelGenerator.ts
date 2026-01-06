/**
 * Level Generator - Procedurally generates level layouts
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameConfig';

interface LevelData {
    width: number;
    height: number;
    tiles: number[][];
    entities: EntityPlacement[];
}

interface EntityPlacement {
    type: string;
    x: number;
    y: number;
}

export class LevelGenerator {
    private tileSize: number = GAME_CONFIG.tileSize;

    constructor(_scene: Phaser.Scene) {
    }

    generateLevel(world: number, level: number): LevelData {
        const isBossLevel = level === 4;
        const width = isBossLevel ? 30 : 80 + (world - 1) * 20 + (level - 1) * 10;
        const height = 20;

        const tiles: number[][] = [];
        for (let y = 0; y < height; y++) {
            tiles[y] = new Array(width).fill(0);
        }

        const entities: EntityPlacement[] = [];

        if (isBossLevel) {
            this.generateBossLevel(tiles, entities, width, height);
        } else {
            this.generatePlatformLevel(tiles, entities, width, height, world, level);
        }

        return { width, height, tiles, entities };
    }

    private generateBossLevel(tiles: number[][], entities: EntityPlacement[], w: number, h: number): void {
        // Ground and walls
        for (let x = 0; x < w; x++) {
            tiles[h - 1][x] = 1;
            tiles[h - 2][x] = 1;
        }
        for (let y = 0; y < h; y++) {
            tiles[y][0] = tiles[y][1] = tiles[y][w - 1] = tiles[y][w - 2] = 1;
        }

        // Platforms
        for (let x = 8; x < 12; x++) tiles[h - 6][x] = 1;
        for (let x = 18; x < 22; x++) tiles[h - 6][x] = 1;

        entities.push({ type: 'boss', x: w * this.tileSize / 2, y: (h - 8) * this.tileSize });

        // Add weapons for the fight
        entities.push({ type: 'powerup_tariff', x: 5 * this.tileSize, y: (h - 4) * this.tileSize });

        // Add health
        entities.push({ type: 'health', x: 25 * this.tileSize, y: (h - 4) * this.tileSize });
        entities.push({ type: 'health', x: 15 * this.tileSize, y: (h - 4) * this.tileSize });
    }

    private generatePlatformLevel(tiles: number[][], entities: EntityPlacement[], w: number, h: number, world: number, level: number): void {
        // Ground
        for (let x = 0; x < w; x++) {
            tiles[h - 1][x] = 1;
            tiles[h - 2][x] = 1;
        }

        // Platforms
        for (let i = 0; i < 10 + level * 3; i++) {
            const pw = Phaser.Math.Between(3, 8);
            const px = Phaser.Math.Between(5, w - pw - 5);
            const py = Phaser.Math.Between(5, h - 5);
            if (py < h - 3) {
                for (let x = px; x < px + pw && x < w; x++) tiles[py][x] = 1;
            }
        }

        // Gaps
        let lastGap = 10;
        for (let i = 0; i < 3 + level; i++) {
            const gw = Phaser.Math.Between(2, 4);
            const gx = lastGap + Phaser.Math.Between(10, 20);
            if (gx + gw >= w - 10) break;
            for (let g = 0; g < gw; g++) {
                tiles[h - 1][gx + g] = 0;
                tiles[h - 2][gx + g] = 0;
            }
            lastGap = gx + gw;
        }

        // Entities
        this.placeEntities(entities, tiles, w, h, world, level);

        // Goal
        entities.push({ type: 'goal', x: (w - 3) * this.tileSize, y: this.findGround(tiles, w - 3) * this.tileSize - 32 });
    }

    private placeEntities(e: EntityPlacement[], tiles: number[][], w: number, h: number, world: number, level: number): void {
        // Coins
        for (let i = 0; i < 30 + level * 10; i++) {
            const x = Phaser.Math.Between(5, w - 5);
            const y = Phaser.Math.Between(3, h - 4);
            if (tiles[y][x] === 0) {
                e.push({ type: 'coin', x: x * this.tileSize + 16, y: y * this.tileSize + 16 });
            }
        }

        // Enemies
        for (let i = 0; i < 5 + level * 2; i++) {
            const x = Phaser.Math.Between(15, w - 10);
            const gy = this.findGround(tiles, x);
            if (gy > 0) e.push({ type: 'enemy_goon', x: x * this.tileSize, y: (gy - 1) * this.tileSize });
        }

        for (let i = 0; i < 2 + level; i++) {
            e.push({ type: 'enemy_flyer', x: Phaser.Math.Between(15, w - 15) * this.tileSize, y: Phaser.Math.Between(5, h - 8) * this.tileSize });
        }

        for (let i = 0; i < 2 + level; i++) {
            const x = Phaser.Math.Between(20, w - 10);
            const gy = this.findGround(tiles, x);
            if (gy > 0) e.push({ type: 'enemy_trade_mob', x: x * this.tileSize, y: (gy - 1) * this.tileSize });
        }

        // Power-ups
        // Power-ups - Force Tariff Blaster in all levels for visibility
        const tx = Math.floor(w * 0.2); // Place early
        e.push({ type: 'powerup_tariff', x: tx * this.tileSize, y: (this.findGround(tiles, tx) - 3) * this.tileSize });

        // Add another one later
        const tx2 = Math.floor(w * 0.6);
        e.push({ type: 'powerup_tariff', x: tx2 * this.tileSize, y: (this.findGround(tiles, tx2) - 3) * this.tileSize });

        if (level >= 2) {
            e.push({ type: 'powerup_jetpack', x: Math.floor(w * 0.7) * this.tileSize, y: 5 * this.tileSize });
        }

        if (world === 3) {
            const bx = Math.floor(w * 0.5);
            e.push({ type: 'powerup_boots', x: bx * this.tileSize, y: (this.findGround(tiles, bx) - 3) * this.tileSize });
        }

        // Checkpoints
        for (let i = 1; i <= 2; i++) {
            const cx = Math.floor(w / 3 * i);
            const gy = this.findGround(tiles, cx);
            if (gy > 0) e.push({ type: 'checkpoint', x: cx * this.tileSize, y: (gy - 2) * this.tileSize });
        }

        // Health
        for (let i = 0; i < 2 + world; i++) {
            const x = Phaser.Math.Between(10, w - 10);
            e.push({ type: 'health', x: x * this.tileSize, y: Phaser.Math.Between(5, h - 5) * this.tileSize });
        }

        // Special mechanics
        // Special mechanics - Force H1B Gate in World 1 Level 1 for visibility
        if (true) { // Always place for now
            const gx = Math.floor(w * 0.4); // Place before the end
            e.push({ type: 'h1b_gate', x: gx * this.tileSize, y: (this.findGround(tiles, gx) - 2) * this.tileSize });

            // Place a Wage Badge nearby so it's passable
            e.push({ type: 'wageBadge', x: (gx - 5) * this.tileSize, y: (this.findGround(tiles, gx - 5) - 3) * this.tileSize });
        }

        if (world === 3 && level >= 2) {
            e.push({ type: 'deregulation_fog', x: 0, y: 0 });
        }
    }

    private findGround(tiles: number[][], x: number): number {
        if (x < 0 || x >= tiles[0].length) return -1;
        for (let y = 0; y < tiles.length; y++) {
            if (tiles[y][x] !== 0) return y;
        }
        return tiles.length - 1;
    }
}
