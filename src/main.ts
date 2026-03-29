import './style.css';
import { Game } from './game/Game';
import { CollectionScene } from './game/scenes/CollectionScene';
import { LeaderboardScene } from './game/scenes/LeaderboardScene';

const game = new Game();
(window as any).__game = game;

(window as any).showCollection = () => {
  const existing = game.scene.getScene('CollectionScene');
  if (!existing) {
    game.scene.add('CollectionScene', CollectionScene, false);
  }
  const world = game.scene.getScene('WorldMapScene');
  if (world) {
    world.scene.pause();
    world.scene.launch('CollectionScene');
  } else {
    game.scene.start('CollectionScene');
  }
};

(window as any).showLeaderboard = () => {
  const existing = game.scene.getScene('LeaderboardScene');
  if (!existing) {
    game.scene.add('LeaderboardScene', LeaderboardScene, false);
  }
  const world = game.scene.getScene('WorldMapScene');
  if (world) {
    world.scene.pause();
    world.scene.launch('LeaderboardScene');
  } else {
    game.scene.start('LeaderboardScene');
  }
};

(window as any).showShareStats = () => {
  const stats = `LennyRPG - Level ${(window as any).__gameState?.level ?? 1}, XP ${(window as any).__gameState?.xp ?? 0}, Captured ${(window as any).__gameState?.captured ?? 0}/275`;
  if (navigator.share) {
    navigator.share({ title: 'LennyRPG', text: stats, url: window.location.href }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(stats + ' ' + window.location.href).catch(() => {});
    alert('Stats copied to clipboard!');
  } else {
    alert(stats);
  }
};

(window as any).toggleMute = () => {
  const isMuted = (window as any).__gameMuted ?? true;
  (window as any).__gameMuted = !isMuted;
  const btn = document.querySelector('.mute-btn');
  if (btn) {
    btn.textContent = (window as any).__gameMuted ? 'Unmute' : 'Mute';
  }
};

// Global keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.key === 'c' || e.key === 'C') {
    (window as any).showCollection();
  }
});
