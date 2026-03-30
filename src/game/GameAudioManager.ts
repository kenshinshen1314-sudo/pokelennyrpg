/**
 * GameAudioManager - Manages all game audio
 * Based on the original PokeLenny music system
 */
import { AUDIO_TRACKS } from './assets';
import Phaser from 'phaser';
import { EventBus } from './EventBus';

class GameAudioManagerClass {
    private static instance: GameAudioManagerClass;
    private scene: Phaser.Scene | null = null;
    private isMuted: boolean = true;
    private volume: number = 1.0;

    // Music tracks
    private mapMusic: Phaser.Sound.BaseSound | null = null;
    private mapMusicKey: string | null = null;
    private battleMusic: Phaser.Sound.BaseSound | null = null;
    private victorySound: Phaser.Sound.BaseSound | null = null;
    private defeatSound: Phaser.Sound.BaseSound | null = null;

    // Token system to handle rapid scene transitions
    private pendingBattleMusicToken: number = 0;
    private pendingResultAudioToken: number = 0;
    private isInitialized: boolean = false;

    private constructor() {
        // Setup global event listeners once
        this.setupEventListeners();
    }

    private setupEventListeners(): void {
        // Battle start - pause map music
        EventBus.on('start-battle', () => {
            console.log('[Audio] start-battle event');
            this.pauseMapMusic();
        });

        // Battle starting from encounter dialog
        EventBus.on('battle-starting', () => {
            console.log('[Audio] battle-starting event');
            this.pauseMapMusic();
        });

        // Play battle music
        EventBus.on('play-battle-music', () => {
            console.log('[Audio] play-battle-music event');
            this.playBattleMusic();
        });

        // Stop battle music - check for victory/defeat sounds
        EventBus.on('stop-battle-music', () => {
            console.log('[Audio] stop-battle-music event');
            this.stopBattleMusic();
        });

        // Play victory fanfare
        EventBus.on('play-victory-sound', () => {
            console.log('[Audio] play-victory-sound event');
            this.playVictorySoundInternal();
        });

        // Play defeat sound
        EventBus.on('play-defeat-sound', () => {
            console.log('[Audio] play-defeat-sound event');
            this.playDefeatSoundInternal();
        });

        // Battle ended - resume map music
        EventBus.on('battle-ended', () => {
            console.log('[Audio] battle-ended event');
            this.pendingBattleMusicToken++;
            this.pendingResultAudioToken++;
            this.stopResultSounds();
            this.resumeMapMusic();
        });

        // Battle rejected
        EventBus.on('battle-rejected', () => {
            console.log('[Audio] battle-rejected event');
            this.pendingBattleMusicToken++;
            this.pendingResultAudioToken++;
            this.resumeMapMusic();
        });

        // Force resume map music
        EventBus.on('resume-map-music', () => {
            console.log('[Audio] resume-map-music event');
            this.pendingResultAudioToken++;
            this.pendingBattleMusicToken++;
            this.stopResultSounds();
            this.resumeMapMusic();
        });

        // Toggle mute
        EventBus.on('toggle-mute', (muted: boolean) => {
            console.log('[Audio] toggle-mute event:', muted);
            this.setMute(muted);
        });
    }

    static getInstance(): GameAudioManagerClass {
        if (!GameAudioManagerClass.instance) {
            GameAudioManagerClass.instance = new GameAudioManagerClass();
        }
        return GameAudioManagerClass.instance;
    }

    /**
     * Initialize with a scene
     */
    initialize(scene: Phaser.Scene): void {
        console.log('[Audio] Initializing with scene:', scene.scene.key);

        // Stop all sounds
        this.stopAll();

        this.scene = scene;
        this.isInitialized = true;

        // Read mute preference from localStorage
        const savedMute = localStorage.getItem('lennyrpg-muted');
        this.isMuted = savedMute === 'false' ? false : true;
        console.log('[Audio] Mute state:', this.isMuted);
    }

    /**
     * Play map music (menu, overworld, etc.)
     */
    playMapMusic(trackName: string): void {
        if (!this.scene || !this.scene.sound) {
            console.warn('[Audio] Not initialized');
            return;
        }

        console.log('[Audio] playMapMusic:', trackName);

        // Stop current map music
        this.stopMapMusic();

        // Check if muted
        if (this.isMuted) {
            console.log('[Audio] Muted, not playing map music');
            return;
        }

        // Load and play
        const track = (AUDIO_TRACKS as Record<string, {key: string, path: string}>)[trackName];
        const key = track?.key || trackName + '-music';
        const path = track?.path || `audio/music/${trackName}-theme.wav`;

        if (this.scene.cache.audio.exists(key)) {
            this.startMapMusic(key, trackName);
        } else {
            this.scene.load.audio(key, `assets/${path}`);
            this.scene.load.once('complete', () => {
                this.startMapMusic(key, trackName);
            });
            this.scene.load.start();
        }
    }

    private startMapMusic(key: string, trackName: string): void {
        if (!this.scene || this.isMuted) return;

        try {
            this.mapMusic = this.scene.sound.add(key, { loop: true, volume: 0.4 });
            this.mapMusicKey = trackName;
            this.mapMusic.play();
            console.log('[Audio] Playing map music:', trackName);
        } catch (e) {
            console.warn('[Audio] Failed to play map music:', e);
        }
    }

    private stopMapMusic(): void {
        if (this.mapMusic) {
            try {
                this.mapMusic.stop();
                this.mapMusic.destroy();
            } catch (e) {}
            this.mapMusic = null;
            this.mapMusicKey = null;
        }
    }

    private pauseMapMusic(): void {
        if (this.mapMusic && this.mapMusic.isPlaying) {
            this.mapMusic.pause();
        }
    }

    private resumeMapMusic(): void {
        if (this.mapMusic && !this.mapMusic.isPlaying && !this.isMuted) {
            this.mapMusic.resume();
        }
    }

    /**
     * Play victory fanfare (public method for external calls)
     */
    playVictorySound(): void {
        this.playVictorySoundInternal();
    }

    /**
     * Play defeat sound (public method for external calls)
     */
    playDefeatSound(): void {
        this.playDefeatSoundInternal();
    }

    /**
     * Play battle music
     */
    private playBattleMusic(): void {
        if (!this.scene || !this.scene.sound) return;

        const requestToken = ++this.pendingBattleMusicToken;
        const key = AUDIO_TRACKS.battle?.key || 'battle-music';
        const path = AUDIO_TRACKS.battle?.path || 'audio/music/battle-theme.wav';

        const loadAndPlay = () => {
            if (requestToken !== this.pendingBattleMusicToken) return;
            if (!this.scene) return;

            try {
                // Stop any existing battle music
                if (this.battleMusic) {
                    this.battleMusic.stop();
                    this.battleMusic.destroy();
                }

                this.battleMusic = this.scene.sound.add(key, { loop: true, volume: 0.5 });
                this.battleMusic.play();
                console.log('[Audio] Playing battle music');
            } catch (e) {
                console.warn('[Audio] Failed to play battle music:', e);
            }
        };

        if (this.scene.cache.audio.exists(key)) {
            loadAndPlay();
        } else {
            this.scene.load.audio(key, `assets/${path}`);
            this.scene.load.once('complete', loadAndPlay);
            this.scene.load.start();
        }
    }

    /**
     * Stop battle music
     */
    private stopBattleMusic(): void {
        this.pendingBattleMusicToken++;

        // Stop battle music
        if (this.battleMusic && this.battleMusic.isPlaying) {
            try {
                this.battleMusic.stop();
                this.battleMusic.destroy();
                this.battleMusic = null;
            } catch (e) {}
        }

        // Check if victory/defeat sounds are playing
        const victoryPlaying = this.victorySound?.isPlaying;
        const defeatPlaying = this.defeatSound?.isPlaying;

        if (victoryPlaying || defeatPlaying) {
            console.log('[Audio] Result sound playing, not resuming map music yet');

            // Resume map music after result sound finishes
            const soundToWatch = victoryPlaying ? this.victorySound : this.defeatSound;
            if (soundToWatch) {
                soundToWatch.once('complete', () => {
                    this.resumeMapMusic();
                });
            }
        } else {
            // No result sounds, resume map music immediately
            this.resumeMapMusic();
        }
    }

    /**
     * Play victory fanfare (internal)
     */
    private playVictorySoundInternal(): void {
        if (!this.scene || !this.scene.sound) return;

        const requestToken = ++this.pendingResultAudioToken;
        const key = AUDIO_TRACKS.victoryFanfare?.key || 'victory-fanfare';
        const path = AUDIO_TRACKS.victoryFanfare?.path || 'audio/music/victory-fanfare.wav';

        const loadAndPlay = () => {
            if (requestToken !== this.pendingResultAudioToken) return;
            if (!this.scene) return;

            try {
                // Stop battle music
                if (this.battleMusic && this.battleMusic.isPlaying) {
                    this.battleMusic.stop();
                    this.battleMusic.destroy();
                    this.battleMusic = null;
                }

                // Stop existing victory sound
                if (this.victorySound) {
                    this.victorySound.stop();
                    this.victorySound.destroy();
                }

                this.victorySound = this.scene.sound.add(key, { loop: false, volume: 0.6 });
                this.victorySound.play();
                console.log('[Audio] Playing victory sound');

                // Auto stop after 5 seconds
                this.scene.time.delayedCall(5000, () => {
                    if (this.victorySound?.isPlaying) {
                        this.victorySound.stop();
                    }
                });
            } catch (e) {
                console.warn('[Audio] Failed to play victory sound:', e);
            }
        };

        if (this.scene.cache.audio.exists(key)) {
            loadAndPlay();
        } else {
            this.scene.load.audio(key, `assets/${path}`);
            this.scene.load.once('complete', loadAndPlay);
            this.scene.load.start();
        }
    }

    /**
     * Play defeat sound (internal)
     */
    private playDefeatSoundInternal(): void {
        if (!this.scene || !this.scene.sound) return;

        const requestToken = ++this.pendingResultAudioToken;
        const key = AUDIO_TRACKS.defeat?.key || 'defeat-music';
        const path = AUDIO_TRACKS.defeat?.path || 'audio/music/defeat-theme.wav';

        const loadAndPlay = () => {
            if (requestToken !== this.pendingResultAudioToken) return;
            if (!this.scene) return;

            try {
                // Stop battle music
                if (this.battleMusic && this.battleMusic.isPlaying) {
                    this.battleMusic.stop();
                    this.battleMusic.destroy();
                    this.battleMusic = null;
                }

                // Stop existing defeat sound
                if (this.defeatSound) {
                    this.defeatSound.stop();
                    this.defeatSound.destroy();
                }

                this.defeatSound = this.scene.sound.add(key, { loop: false, volume: 0.5 });
                this.defeatSound.play();
                console.log('[Audio] Playing defeat sound');

                // Auto stop after 5 seconds
                this.scene.time.delayedCall(5000, () => {
                    if (this.defeatSound?.isPlaying) {
                        this.defeatSound.stop();
                    }
                });
            } catch (e) {
                console.warn('[Audio] Failed to play defeat sound:', e);
            }
        };

        if (this.scene.cache.audio.exists(key)) {
            loadAndPlay();
        } else {
            this.scene.load.audio(key, `assets/${path}`);
            this.scene.load.once('complete', loadAndPlay);
            this.scene.load.start();
        }
    }

    private stopResultSounds(): void {
        if (this.victorySound?.isPlaying) {
            try {
                this.victorySound.stop();
                this.victorySound.destroy();
                this.victorySound = null;
            } catch (e) {}
        }
        if (this.defeatSound?.isPlaying) {
            try {
                this.defeatSound.stop();
                this.defeatSound.destroy();
                this.defeatSound = null;
            } catch (e) {}
        }
    }

    /**
     * Set mute state (public method)
     */
    public setMute(muted: boolean): void {
        this.isMuted = muted;
        console.log('[Audio] setMute:', muted);

        // Apply to all sounds
        if (this.scene?.sound) {
            this.scene.sound.mute = muted;
        }

        if (muted) {
            this.pauseMapMusic();
        } else {
            this.resumeMapMusic();
        }
    }

    /**
     * Stop all sounds
     */
    stopAll(): void {
        this.stopMapMusic();

        if (this.battleMusic) {
            try { this.battleMusic.stop(); this.battleMusic.destroy(); } catch (e) {}
            this.battleMusic = null;
        }

        this.stopResultSounds();
    }

    /**
     * Reset
     */
    reset(): void {
        this.stopAll();
        this.scene = null;
        this.isInitialized = false;
    }
}

export const GameAudioManager = GameAudioManagerClass.getInstance();