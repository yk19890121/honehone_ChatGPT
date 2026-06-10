const OFFSETS = [[0,-1],[1,0],[0,1],[-1,0]];

export default class Piece {
  constructor(a, b) {
    this.x = 2;
    this.y = 1;
    this.rot = 0;
    this.a = a;
    this.b = b;
    this.fall = 0;
    this.spawn = 0;
  }

  cells(x = this.x, y = this.y, rot = this.rot) {
    const [dx, dy] = OFFSETS[rot];
    return [
      { x, y, color: this.a, pivot: true },
      { x: x + dx, y: y + dy, color: this.b, pivot: false }
    ];
  }

  move(dx, dy, board) {
    if (board.canPlace(this.cells(this.x + dx, this.y + dy, this.rot))) {
      this.x += dx;
      this.y += dy;
      return true;
    }
    return false;
  }

  rotate(dir, board) {
    const next = (this.rot + dir + 4) % 4;
    const kicks = [{x:0,y:0},{x:1,y:0},{x:-1,y:0},{x:0,y:-1},{x:0,y:1},{x:2,y:0},{x:-2,y:0}];
    for (const k of kicks) {
      if (board.canPlace(this.cells(this.x + k.x, this.y + k.y, next))) {
        this.x += k.x;
        this.y += k.y;
        this.rot = next;
        return true;
      }
    }
    return false;
  }

  hardDrop(board) {
    let d = 0;
    while (this.move(0, 1, board)) d++;
    return d;
  }
}
