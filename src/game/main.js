import { Game } from './Game';

// Wrapper function for PhaserGame.vue
// Uses the existing Game class from this project
const StartGame = (parent) => {
    // Store parent ID globally so Game constructor can use it
    window.__gameContainerParent = parent;
    return new Game();
}

export default StartGame;
