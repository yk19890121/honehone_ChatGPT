export default class Board {
  constructor(cols = 6, rows = 13) {
    this.cols = cols;
    this.rows = rows;
    this.clear();
  }

  clear() {
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
  }

  inside(x, y) {
    return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
  }

  empty(x, y) {
    if (y < 0) return true;
    return this.inside(x, y) && this.grid[y][x] === null;
  }

  canPlace(cells) {
    return cells.every(({ x, y }) => x >= 0 && x < this.cols && y < this.rows && (y < 0 || this.grid[y][x] === null));
  }

  place(piece) {
    for (const c of piece.cells()) {
      if (c.y >= 0) this.grid[c.y][c.x] = { color: c.color, born: performance.now() };
    }
  }

  each(fn) {
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) fn(this.grid[y][x], x, y);
  }

  findGroups() {
    const seen = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    const groups = [];
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];

    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const start = this.grid[y][x];
        if (!start || seen[y][x]) continue;

        const q = [{ x, y }];
        const group = [];
        seen[y][x] = true;

        for (let i = 0; i < q.length; i++) {
          const cur = q[i];
          group.push(cur);
          for (const [dx, dy] of dirs) {
            const nx = cur.x + dx;
            const ny = cur.y + dy;
            if (!this.inside(nx, ny) || seen[ny][nx]) continue;
            const n = this.grid[ny][nx];
            if (n && n.color === start.color) {
              seen[ny][nx] = true;
              q.push({ x: nx, y: ny });
            }
          }
        }

        if (group.length >= 4) groups.push(group);
      }
    }

    return groups;
  }

  removeGroups(groups) {
    const removed = [];
    for (const g of groups) {
      for (const p of g) {
        const cell = this.grid[p.y][p.x];
        if (!cell) continue;
        removed.push({ ...p, color: cell.color });
        this.grid[p.y][p.x] = null;
      }
    }
    return removed;
  }

  gravity() {
    let moved = false;
    for (let x = 0; x < this.cols; x++) {
      let write = this.rows - 1;
      for (let y = this.rows - 1; y >= 0; y--) {
        const cell = this.grid[y][x];
        if (!cell) continue;
        if (y !== write) {
          this.grid[write][x] = cell;
          this.grid[y][x] = null;
          moved = true;
        }
        write--;
      }
    }
    return moved;
  }
}
