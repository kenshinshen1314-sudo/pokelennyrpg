import './style.css';
import { Game } from './game/Game';
import { CollectionScene } from './game/scenes/CollectionScene';
import { LeaderboardScene } from './game/scenes/LeaderboardScene';

const game = new Game();

(window as any).showCollection = () => {
  console.log('[main] showCollection called');
  const existing = game.scene.getScene('CollectionScene');
  console.log('[main] CollectionScene exists?', !!existing);
  if (!existing) {
    game.scene.add('CollectionScene', CollectionScene, false);
    console.log('[main] added CollectionScene');
  }
  game.scene.start('CollectionScene');
  console.log('[main] started CollectionScene');
};

(window as any).showLeaderboard = () => {
  console.log('[main] showLeaderboard called');
  const existing = game.scene.getScene('LeaderboardScene');
  console.log('[main] LeaderboardScene exists?', !!existing);
  if (!existing) {
    game.scene.add('LeaderboardScene', LeaderboardScene, false);
    console.log('[main] added LeaderboardScene');
  }
  game.scene.start('LeaderboardScene');
  console.log('[main] started LeaderboardScene');
};
