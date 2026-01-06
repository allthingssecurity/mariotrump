/**
 * Audio Manager - Handles sound effects using Web Audio API
 */

import Phaser from 'phaser';

export class AudioManager {
    private scene: Phaser.Scene;
    private audioContext: AudioContext | null = null;
    private isEnabled: boolean = true;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.initAudio();
    }

    private initAudio(): void {
        try {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioContextClass) {
                this.audioContext = new AudioContextClass();
            }
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    public playSound(type: 'jump' | 'coin' | 'hit' | 'kill' | 'powerup' | 'shoot' | 'select' | 'confirm' | 'win' | 'die'): void {
        if (!this.isEnabled || !this.audioContext) return;

        // Check registry setting
        if (this.scene.registry.has('audioEnabled') && !this.scene.registry.get('audioEnabled')) {
            return;
        }

        // Resume context if suspended (browser policy)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        switch (type) {
            case 'jump':
                this.playTone(150, 'square', 0.1, 0.1, -100);
                break;
            case 'coin':
                this.playTone(1000, 'sine', 0.1, 0.1, 0, 1500);
                break;
            case 'hit':
                this.playTone(100, 'sawtooth', 0.2, 0.3, -50);
                break;
            case 'kill':
                this.playTone(200, 'square', 0.1, 0.1, -100);
                this.playTone(100, 'square', 0.1, 0.1, -50, 0, 0.1);
                break;
            case 'powerup':
                this.playTone(300, 'sine', 0.1, 0.3, 200);
                this.playTone(500, 'sine', 0.1, 0.3, 200, 0, 0.1);
                break;
            case 'shoot':
                this.playNoise(0.1, 0.1);
                break;
            case 'select':
                this.playTone(440, 'square', 0.05, 0.05);
                break;
            case 'confirm':
                this.playTone(880, 'square', 0.05, 0.1);
                break;
            case 'win':
                this.playMelody([523, 659, 784, 1046], 0.1);
                break;
            case 'die':
                this.playTone(300, 'sawtooth', 0.2, 0.5, -200);
                break;
        }
    }

    public resume(): void {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume().then(() => {
                console.log('AudioContext resumed');
            });
        }
    }

    private playTone(freq: number, type: OscillatorType, vol: number, dur: number, slide: number = 0, jumpTo: number = 0, delay: number = 0): void {
        if (!this.audioContext) return;

        // Try to resume if suspended
        if (this.audioContext.state === 'suspended') {
            this.resume();
        }

        const t = this.audioContext.currentTime + delay;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);

        if (slide !== 0) {
            osc.frequency.linearRampToValueAtTime(freq + slide, t + dur);
        }

        if (jumpTo !== 0) {
            osc.frequency.setValueAtTime(jumpTo, t + dur * 0.5);
        }

        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + dur);

        osc.start(t);
        osc.stop(t + dur);
    }

    private playNoise(vol: number, dur: number): void {
        if (!this.audioContext) return;

        const bufferSize = this.audioContext.sampleRate * dur;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.audioContext.createBufferSource();
        noise.buffer = buffer;

        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(vol, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + dur);

        noise.connect(gain);
        gain.connect(this.audioContext.destination);

        noise.start();
    }

    private playMelody(notes: number[], noteDur: number): void {
        notes.forEach((note, i) => {
            this.playTone(note, 'square', 0.1, noteDur, 0, 0, i * noteDur);
        });
    }
}
