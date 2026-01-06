/**
 * MarioTrump - A Satirical Platformer Parody
 * 
 * DISCLAIMER: This is a parody/satire game. No affiliation with Nintendo
 * or any political campaign. All mechanics are fictionalized representations.
 */

import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './scenes/GameScene';
import { UIScene } from './scenes/UIScene';
import { PauseScene } from './scenes/PauseScene';
import { CodexScene } from './scenes/CodexScene';
import { GameOverScene } from './scenes/GameOverScene';
import { VictoryScene } from './scenes/VictoryScene';
import { GAME_CONFIG } from './config/GameConfig';

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: GAME_CONFIG.width,
    height: GAME_CONFIG.height,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    pixelArt: true,
    roundPixels: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: GAME_CONFIG.gravity },
            debug: false,
            tileBias: 16,
        },
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: {
            width: 400,
            height: 300,
        },
        max: {
            width: 1600,
            height: 1200,
        },
    },
    fps: {
        target: 60,
        forceSetTimeOut: false,
    },
    render: {
        antialias: false,
        pixelArt: true,
        roundPixels: true,
    },
    scene: [
        BootScene,
        PreloadScene,
        MenuScene,
        GameScene,
        UIScene,
        PauseScene,
        CodexScene,
        GameOverScene,
        VictoryScene,
    ],
};

// Create game instance
const game = new Phaser.Game(config);

// Global game state manager
declare global {
    interface Window {
        game: Phaser.Game;
        debugMode: boolean;
    }
}

window.game = game;
window.debugMode = false;

// Handle window resize
window.addEventListener('resize', () => {
    game.scale.refresh();
});

// Remove loading screen when game is ready
game.events.on('ready', () => {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        loadingScreen.style.transition = 'opacity 0.5s ease';
        setTimeout(() => {
            loadingScreen.remove();
        }, 500);
    }
});
