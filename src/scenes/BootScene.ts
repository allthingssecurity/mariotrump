/**
 * Boot Scene - Initial setup and configuration
 */

import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload(): void {
        // Nothing to preload here - just boot
    }

    create(): void {
        // Set up global game data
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
        this.registry.set('powerUps', {
            tariffBlaster: false,
            buyAmericanBoots: false,
            taxCutJetpack: false,
        });
        this.registry.set('checkpointData', null);
        this.registry.set('levelTime', 0);
        this.registry.set('audioEnabled', true);
        this.registry.set('completedLevels', []);

        // Transition to preload scene
        this.scene.start('PreloadScene');
    }
}
