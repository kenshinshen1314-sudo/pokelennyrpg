/**
 * GlobalMusicManager - Singleton music manager that persists across scenes
 * Handles music playback for different game scenes
 */
import { AUDIO_TRACKS } from './assets';
import Phaser from 'phaser';
import { EventBus } from './EventBus';

interface TrackConfig {
    key: string;
    path: string;
    volume: number;
    loop: boolean;
}

class GlobalMusicManagerClass {
    private static instance: GlobalMusicManagerClass;
    private scene: Phaser.Scene | null = null;
    private currentTrack: Phaser.Sound.BaseSound | null = null;
    private isMuted: boolean = true;
    private tracks: Record<string, TrackConfig>;
    private volume: number = 1.0;
    private initialized: boolean = false;
    private eventListenersSetup: boolean = false;

    private constructor() {
        this.tracks = {
            menu: { ...AUDIO_TRACKS.menu, volume: 0.5, loop: true },
            overworld: { ...AUDIO_TRACKS.overworld, volume: 0.4, loop: true },
            desert: { ...AUDIO_TRACKS.desert, volume: 0.4, loop: true },
            town: { ...AUDIO_TRACKS.town, volume: 0.4, loop: true },
            battle: { ...AUDIO_TRACKS.battle, volume: 0.5, loop: true },
            battleIntense: { ...AUDIO_TRACKS.battleIntense, volume: 0.5, loop: true },
            bossBattle: { ...AUDIO_TRACKS.bossBattle, volume: 0.5, loop: true },
            victoryFanfare: { ...AUDIO_TRACKS.victoryFanfare, volume: 0.6, loop: false },
            defeat: { ...AUDIO_TRACKS.defeat, volume: 0.5, loop: false }
        };

        // Setup global event listeners only once
        this.setupGlobalEventListeners();
    }

    private setupGlobalEventListeners(): void {
        if (this.eventListenersSetup) return;
        this.eventListenersSetup = true;

        // Forward all events to GameAudioManager for unified handling
        EventBus.on('toggle-mute', (isMuted: boolean) => {
            console.log(`[GlobalMusicManager] Forwarding toggle-mute to GameAudioManager: ${isMuted}`);
            // Import dynamically to avoid circular dependency
            import('./GameAudioManager').then(({ GameAudioManager }) => {
                GameAudioManager.setMute(isMuted);
            });
        });

        EventBus.on('play-music', (trackName: string) => {
            console.log(`[GlobalMusicManager] Forwarding play-music: ${trackName}`);
            import('./GameAudioManager').then(({ GameAudioManager }) => {
                if (trackName === 'victoryFanfare' || trackName === 'victory') {
                    GameAudioManager.playVictorySound();
                } else if (trackName === 'defeat') {
                    GameAudioManager.playDefeatSound();
                }
            });
        });

        // Also listen to GameAudioManager's specific events for sync
        EventBus.on('play-victory-sound', () => {
            console.log(`[GlobalMusicManager] Forwarding play-victory-sound`);
            import('./GameAudioManager').then(({ GameAudioManager }) => {
                GameAudioManager.playVictorySound();
            });
        });

        EventBus.on('play-defeat-sound', () => {
            console.log(`[GlobalMusicManager] Forwarding play-defeat-sound`);
            import('./GameAudioManager').then(({ GameAudioManager }) => {
                GameAudioManager.playDefeatSound();
            });
        });
    }

    static getInstance(): GlobalMusicManagerClass {
        if (!GlobalMusicManagerClass.instance) {
            GlobalMusicManagerClass.instance = new GlobalMusicManagerClass();
        }
        return GlobalMusicManagerClass.instance;
    }

    /**
     * Initialize with a scene
     */
    initialize(scene: Phaser.Scene): void {
        console.log(`[GlobalMusicManager] Initializing with scene: ${scene.scene.key}`);

        // Stop all sounds from any previous scene
        this.stopAllSounds();

        this.scene = scene;
        this.initialized = true;

        // Read mute preference from localStorage
        const savedMute = localStorage.getItem('lennyrpg-muted');
        this.isMuted = savedMute === 'false' ? false : true;
        console.log(`[GlobalMusicManager] Mute state: ${this.isMuted}`);
    }

    private stopAllSounds(): void {
        // Stop the main track
        this.stopCurrentTrack();

        // Also stop all sounds managed by Phaser to ensure one-shots stop
        if (this.scene && this.scene.sound) {
            this.scene.sound.stopAll();
        }
    }

    /**
     * Play background music for a scene
     */
    play(trackName: string): void {
        if (!this.scene) {
            console.warn('[GlobalMusicManager] Not initialized');
            return;
        }

        const trackConfig = this.tracks[trackName];
        if (!trackConfig) {
            console.warn(`[GlobalMusicManager] Track "${trackName}" not found`);
            return;
        }

        console.log(`[GlobalMusicManager] play() called with: ${trackName}, muted: ${this.isMuted}`);

        // Stop any current track immediately (important for scene transitions)
        this.stopCurrentTrack();

        // If muted, don't play but keep track name for when unmuted
        if (this.isMuted) {
            console.log(`[GlobalMusicManager] Muted, not playing "${trackName}"`);
            return;
        }

        // Load and play the track
        this.loadAndPlay(trackConfig, trackName);
    }

    private loadAndPlay(trackConfig: TrackConfig, trackName: string): void {
        if (!this.scene) return;

        // Check if audio is already loaded
        if (this.scene.cache.audio.exists(trackConfig.key)) {
            this.playTrack(trackConfig, trackName);
        } else {
            // Load the audio first
            this.scene.load.audio(trackConfig.key, `assets/${trackConfig.path}`);
            this.scene.load.once('complete', () => {
                this.playTrack(trackConfig, trackName);
            });
            this.scene.load.start();
        }
    }

    private playTrack(trackConfig: TrackConfig, trackName: string): void {
        if (!this.scene) return;

        try {
            // Remove any existing sound with same key to avoid conflicts
            const existingSound = this.scene.sound.get(trackConfig.key);
            if (existingSound) {
                existingSound.stop();
                existingSound.destroy();
            }

            // Create new sound
            const sound = this.scene.sound.add(trackConfig.key, {
                loop: trackConfig.loop,
                volume: trackConfig.volume * this.volume
            });

            sound.on('complete', () => {
                console.log(`[GlobalMusicManager] Track "${trackName}" completed`);
                if (!trackConfig.loop) {
                    sound.destroy();
                    if (this.currentTrack === sound) {
                        this.currentTrack = null;
                    }
                }
            });

            sound.play();
            this.currentTrack = sound;
            console.log(`[GlobalMusicManager] Now playing: ${trackName}`);
        } catch (e) {
            console.warn(`[GlobalMusicManager] Failed to play:`, e);
        }
    }

    private stopCurrentTrack(): void {
        if (this.currentTrack) {
            try {
                this.currentTrack.stop();
                this.currentTrack.destroy();
            } catch (e) {
                // Ignore errors when stopping
            }
            this.currentTrack = null;
        }
    }

    /**
     * Play one-shot sound effect (victory/defeat fanfares)
     */
    playMusic(trackName: string): void {
        if (!this.scene) {
            console.warn('[GlobalMusicManager] Not initialized');
            return;
        }

        const trackConfig = this.tracks[trackName];
        if (!trackConfig) {
            console.warn(`[GlobalMusicManager] Track "${trackName}" not found`);
            return;
        }

        console.log(`[GlobalMusicManager] playMusic() one-shot: ${trackName}`);

        // Load and play
        if (this.scene.cache.audio.exists(trackConfig.key)) {
            this.playOneShot(trackConfig);
        } else {
            this.scene.load.audio(trackConfig.key, `assets/${trackConfig.path}`);
            this.scene.load.once('complete', () => {
                this.playOneShot(trackConfig);
            });
            this.scene.load.start();
        }
    }

    private playOneShot(trackConfig: TrackConfig): void {
        if (!this.scene) return;

        try {
            const sound = this.scene.sound.add(trackConfig.key, {
                loop: false,
                volume: trackConfig.volume * this.volume
            });

            sound.on('complete', () => {
                sound.destroy();
            });

            sound.play();
            console.log(`[GlobalMusicManager] One-shot playing: ${trackConfig.key}`);
        } catch (e) {
            console.warn(`[GlobalMusicManager] Failed to play one-shot:`, e);
        }
    }

    /**
     * Set mute state
     */
    setMute(muted: boolean): void {
        console.log(`[GlobalMusicManager] setMute(${muted})`);
        this.isMuted = muted;

        if (muted) {
            // Mute - pause/stop current track
            if (this.currentTrack && this.currentTrack.isPlaying) {
                this.currentTrack.pause();
            }
        } else {
            // Unmute - resume current track
            if (this.currentTrack) {
                this.currentTrack.resume();
            }
        }
    }

    /**
     * Check if music is playing
     */
    isPlaying(): boolean {
        return this.currentTrack?.isPlaying ?? false;
    }

    /**
     * Reset - call when game is destroyed
     */
    reset(): void {
        this.stopCurrentTrack();
        this.scene = null;
        this.initialized = false;
    }
}

export const GlobalMusicManager = GlobalMusicManagerClass.getInstance();