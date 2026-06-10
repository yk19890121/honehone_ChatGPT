import Board from './board.js';
import Piece from './piece.js';
import Renderer, { PALETTE } from './renderer.js';
import ParticleSystem from './particles.js';
import { clamp, pick } from './utils.js';

const COLORS = ['red', 'blue', 'green', 'yellow', 'purple'];
const HIGH_KEY = 'wild-skull-puyo-high-score-v1';

export default class Game {
  constructor(canvas, input, audio) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.audio = audio;
    this.board = new Board(6, 13);
    this.particles = new ParticleSystem();
    this.renderer = new Renderer(canvas, this.ctx, this.particles);
    this.high = Number(localStorage.getItem(HIGH_KEY) || 0);
    this.elapsed = 0;
    this.paused = false;
    this.reset('title');
  }

  pair() { return { a: pick(COLORS), b: pick(COLORS) }; }

  reset(state = 'spawn') {
    this.board.clear();
    this.score = 0;
    this.level = 0;
    this.state = state;
    this.piece = null;
    this.queue = [this.pair(), this.pair(), this.pair()];
    this.spawnDelay = .18;
    this.resolveTimer = 0;
    this.resolveMode = 'scan';
    this.chain = 0;
    this.chainShow = 0;
    this.shake = 0;
    this.slow = 0;
    this.pauseHit = 0;
    this.grounded = 0;
    this.lockDelay = .42;
    this.holdDir = 0;
    this.holdTime = 0;
    this.repeat = 0;
    this.ambient = 0;
  }

  setPaused(v) { this.paused = v; }
  dropInterval() { return clamp(.76 - this.level * .06, .14, .76); }
  addScore(n) { this.score += n; this.level = Math.floor(this.score / 8000); if (this.score > this.high) { this.high = this.score; localStorage.setItem(HIGH_KEY, String(this.high)); } }
  addShake(n) { this.shake = Math.max(this.shake, n); }

  start() {
    this.reset('spawn');
    this.audio.unlock();
    this.audio.startMusic();
    this.audio.s('start');
  }

  spawn() {
    const n = this.queue.shift();
    this.queue.push(this.pair());
    this.piece = new Piece(n.a, n.b);
    if (!this.board.canPlace(this.piece.cells())) { this.gameover(); return; }
    this.state = 'fall';
  }

  gameover() {
    this.state = 'gameover';
    this.piece = null;
    this.audio.s('gameover');
    this.audio.stopMusic();
    this.addShake(11);
    for (let i = 0; i < 22; i++) this.particles.sparkle(540 + i * 9, 318 + (i % 4) * 14, 'rgba(255,190,225,.9)', 1);
  }

  horizontal(dt) {
    const left = this.input.isDown('ArrowLeft') || this.input.isDown('KeyA');
    const right = this.input.isDown('ArrowRight') || this.input.isDown('KeyD');
    const dir = left && !right ? -1 : right && !left ? 1 : 0;
    if (!dir) { this.holdDir = 0; this.holdTime = 0; this.repeat = 0; return; }
    if (dir !== this.holdDir) { this.holdDir = dir; this.holdTime = 0; this.repeat = 0; this.tryMove(dir); return; }
    this.holdTime += dt;
    if (this.holdTime > .15) {
      this.repeat += dt;
      while (this.repeat > .052) { this.repeat -= .052; this.tryMove(dir); }
    }
  }

  tryMove(dir) {
    if (this.piece?.move(dir, 0, this.board)) {
      this.audio.s('move');
      this.addShake(.55);
      this.grounded = Math.max(0, this.grounded - .06);
    }
  }

  activeInput(dt) {
    this.horizontal(dt);
    if ((this.input.pressed('ArrowUp') || this.input.pressed('KeyX')) && this.piece.rotate(1, this.board)) { this.audio.s('rotate'); this.addShake(.8); this.grounded = Math.max(0, this.grounded - .08); }
    if (this.input.pressed('KeyZ') && this.piece.rotate(-1, this.board)) { this.audio.s('rotate'); this.addShake(.8); this.grounded = Math.max(0, this.grounded - .08); }
    if (this.input.pressed('Space')) {
      const d = this.piece.hardDrop(this.board);
      this.addScore(d * 2);
      this.audio.s('drop');
      this.lock();
    }
  }

  falling(dt) {
    if (!this.piece) return;
    this.piece.spawn = clamp(this.piece.spawn + dt * 5.5, 0, 1);
    this.activeInput(dt);
    if (!this.piece) return;
    const soft = this.input.isDown('ArrowDown') || this.input.isDown('KeyS');
    this.piece.fall += dt * (soft ? 12 : 1) / this.dropInterval();
    while (this.piece.fall >= 1) {
      this.piece.fall -= 1;
      if (!this.piece.move(0, 1, this.board)) { this.piece.fall = 0; break; }
      this.grounded = 0;
    }
    const blocked = !this.board.canPlace(this.piece.cells(this.piece.x, this.piece.y + 1, this.piece.rot));
    if (blocked) { this.grounded += dt; if (this.grounded >= this.lockDelay) this.lock(); } else this.grounded = 0;
  }

  lock() {
    if (!this.piece) return;
    const cells = this.piece.cells();
    this.board.place(this.piece);
    for (const c of cells) {
      const p = this.renderer.center(c.x, Math.max(0, c.y));
      this.particles.burst(p.x, p.y, 'rgba(255,255,255,.35)', 6, .55);
    }
    this.piece = null;
    this.audio.s('lock');
    this.addShake(2.2);
    this.chain = 0;
    this.resolveMode = 'scan';
    this.resolveTimer = .10;
    this.state = 'resolve';
  }

  points(count, groups, chain) {
    return (count * 10 + Math.max(0, groups - 1) * 25) * chain * chain;
  }

  resolve(dt) {
    this.resolveTimer -= dt;
    if (this.resolveTimer > 0) return;

    if (this.resolveMode === 'scan') {
      const groups = this.board.findGroups();
      if (!groups.length) { this.chainShow = 0; this.state = 'spawn'; this.spawnDelay = .20; return; }

      this.chain++;
      this.chainShow = this.chain;
      const removed = this.board.removeGroups(groups);
      const gain = this.points(removed.length, groups.length, this.chain);
      this.addScore(gain);
      let cx = 0, cy = 0;
      for (const r of removed) {
        const c = this.renderer.center(r.x, r.y);
        cx += c.x; cy += c.y;
        const p = PALETTE[r.color];
        this.particles.burst(c.x, c.y, p.base, 18, 1.15);
        this.particles.ring(c.x, c.y, p.accent);
        this.particles.sparkle(c.x, c.y, 'rgba(255,255,255,.78)', 2);
      }
      cx /= removed.length; cy /= removed.length;
      this.particles.text(cx, cy - 10, this.chain > 1 ? `${this.chain} CHAIN!` : `${removed.length} POP!`, this.chain > 1 ? '#fff28a' : '#eaffff', this.chain > 1 ? 34 : 28);
      this.particles.text(cx, cy - 48, `+${gain}`, '#b9f5ff', 24);
      this.audio.s(this.chain > 1 ? 'chain' : 'clear');
      this.addShake(4 + this.chain * 1.6);
      this.pauseHit = .03 + this.chain * .007;
      if (this.chain >= 2) this.slow = .18 + this.chain * .04;
      this.resolveMode = 'gravity';
      this.resolveTimer = .28;
      return;
    }

    if (this.resolveMode === 'gravity') {
      const moved = this.board.gravity();
      if (moved) { this.audio.s('settle'); this.addShake(1.6); }
      this.resolveMode = 'scan';
      this.resolveTimer = moved ? .20 : .12;
    }
  }

  ambientTitle(dt) {
    this.ambient += dt;
    if (this.ambient > .075) {
      this.ambient = 0;
      this.particles.sparkle(514 + Math.random() * 252, 140 + Math.random() * 500, 'rgba(180,240,255,.45)', 1);
    }
  }

  update(dt) {
    if (this.paused) return;
    this.elapsed += dt;
    if (this.input.anyPressed()) { this.audio.unlock(); if (this.state !== 'title') this.audio.startMusic(); }
    this.audio.update();
    this.particles.update(dt);
    this.shake = Math.max(0, this.shake - dt * 18);
    this.pauseHit = Math.max(0, this.pauseHit - dt);
    this.slow = Math.max(0, this.slow - dt);

    if (this.state === 'title') { this.ambientTitle(dt); if (this.input.pressed('Enter') || this.input.pressed('Space')) this.start(); return; }
    if (this.state === 'gameover') { if (this.input.pressed('Enter') || this.input.pressed('Space')) this.start(); return; }

    const step = this.pauseHit > 0 ? 0 : dt * (this.slow > 0 ? .42 : 1);
    if (this.state === 'spawn') { this.spawnDelay -= step; if (this.spawnDelay <= 0) this.spawn(); }
    else if (this.state === 'fall') this.falling(step);
    else if (this.state === 'resolve') this.resolve(step);
  }

  render() { this.renderer.render(this); }
}
