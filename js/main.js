import Input from './input.js';
import AudioManager from './audio.js';
import Game from './game.js';

const canvas = document.getElementById('gameCanvas');
const input = new Input(window);
const audio = new AudioManager();
const game = new Game(canvas, input, audio);

let last = performance.now();

function loop(now) {
  const dt = Math.min(.033, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.render();
  input.endFrame();
  requestAnimationFrame(loop);
}

window.addEventListener('pointerdown', () => audio.unlock(), { passive: true });
document.addEventListener('visibilitychange', () => {
  game.setPaused(document.hidden);
  if (!document.hidden) last = performance.now();
});

requestAnimationFrame(loop);
