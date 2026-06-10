export default class Input {
  constructor(target = window) {
    this.down = new Set();
    this.pressedSet = new Set();
    this.releasedSet = new Set();
    this.block = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']);

    target.addEventListener('keydown', (e) => {
      if (this.block.has(e.code)) e.preventDefault();
      if (!this.down.has(e.code)) this.pressedSet.add(e.code);
      this.down.add(e.code);
    });

    target.addEventListener('keyup', (e) => {
      if (this.block.has(e.code)) e.preventDefault();
      this.down.delete(e.code);
      this.releasedSet.add(e.code);
    });
  }

  isDown(code) { return this.down.has(code); }
  pressed(code) { return this.pressedSet.has(code); }
  released(code) { return this.releasedSet.has(code); }
  anyPressed() { return this.pressedSet.size > 0; }
  endFrame() { this.pressedSet.clear(); this.releasedSet.clear(); }
}
