import { clamp, easeOutBack, format, roundedRect, TAU } from './utils.js';

export const PALETTE = {
  red:    { base:'#ff5d66', light:'#ffd0d5', dark:'#8b1c2f', glow:'rgba(255,93,102,.62)', accent:'#ffb35f' },
  blue:   { base:'#56a8ff', light:'#d8f2ff', dark:'#174575', glow:'rgba(86,168,255,.62)', accent:'#8cf5ff' },
  green:  { base:'#50db77', light:'#dcffe4', dark:'#115f3a', glow:'rgba(80,219,119,.62)', accent:'#b1ff7f' },
  yellow: { base:'#ffd84b', light:'#fff8c1', dark:'#8b6306', glow:'rgba(255,216,75,.66)', accent:'#fff78c' },
  purple: { base:'#b76cff', light:'#efdbff', dark:'#52208b', glow:'rgba(183,108,255,.66)', accent:'#ff9ced' }
};

export default class Renderer {
  constructor(canvas, ctx, particles) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.particles = particles;
    this.cell = 42;
    this.boardX = 514;
    this.boardY = 118;
    this.boardW = this.cell * 6;
    this.boardH = this.cell * 13;
    this.motifs = Array.from({ length: 18 }, (_, i) => ({
      x: 64 + (i % 6) * 230 + (i * 37) % 58,
      y: 120 + Math.floor(i / 6) * 176 + (i * 29) % 50,
      s: .7 + ((i * 13) % 36) / 100,
      a: .034 + ((i * 17) % 18) / 1000
    }));
    this.dust = Array.from({ length: 64 }, (_, i) => ({
      x: (i * 113) % 1280,
      y: (i * 73) % 720,
      r: 1 + ((i * 11) % 20) / 10,
      sp: 5 + (i % 13),
      a: .035 + ((i * 19) % 12) / 100
    }));
  }

  pal(c) { return PALETTE[c] || PALETTE.red; }
  center(col, row) { return { x: this.boardX + col * this.cell + this.cell / 2, y: this.boardY + row * this.cell + this.cell / 2 }; }

  drawBackground(g) {
    const ctx = this.ctx;
    const bg = ctx.createLinearGradient(0, 0, 0, 720);
    bg.addColorStop(0, '#19081f'); bg.addColorStop(.58, '#070a16'); bg.addColorStop(1, '#03040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1280, 720);

    const halo = ctx.createRadialGradient(640, 315, 30, 640, 315, 500);
    halo.addColorStop(0, 'rgba(115,66,255,.18)');
    halo.addColorStop(.45, 'rgba(60,190,255,.10)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 1280, 720);

    for (const m of this.motifs) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.scale(m.s, m.s);
      ctx.globalAlpha = m.a + Math.sin(g.elapsed * .8 + m.x * .02) * .008;
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(143,247,255,.9)';
      ctx.shadowBlur = 18;
      ctx.shadowColor = 'rgba(143,247,255,.35)';
      this.drawSkullMotif();
      ctx.restore();
    }

    for (const d of this.dust) {
      const y = (d.y + g.elapsed * d.sp) % 720;
      const pulse = .65 + Math.sin(g.elapsed * 2 + d.x * .02) * .35;
      ctx.fillStyle = `rgba(255,255,255,${d.a * pulse})`;
      ctx.beginPath(); ctx.arc(d.x, y, d.r, 0, TAU); ctx.fill();
    }

    const fog = ctx.createLinearGradient(0, 520, 0, 720);
    fog.addColorStop(0, 'rgba(50,20,120,0)'); fog.addColorStop(1, 'rgba(255,80,170,.18)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 520, 1280, 200);
  }

  drawSkullMotif() {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(-18,-10);
    ctx.bezierCurveTo(-18,-29,-8,-36,0,-36);
    ctx.bezierCurveTo(8,-36,18,-29,18,-10);
    ctx.lineTo(18,9);
    ctx.bezierCurveTo(18,22,8,30,0,30);
    ctx.bezierCurveTo(-8,30,-18,22,-18,9);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-7,-8,4.8,6,0,0,TAU); ctx.ellipse(7,-8,4.8,6,0,0,TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10,8); ctx.lineTo(10,8); ctx.moveTo(-6,8); ctx.lineTo(-6,18); ctx.moveTo(0,8); ctx.lineTo(0,20); ctx.moveTo(6,8); ctx.lineTo(6,18); ctx.stroke();
  }

  drawTitle(g) {
    const ctx = this.ctx;
    const s = 1 + Math.sin(g.elapsed * 2.4) * .025;
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.translate(640, 60); ctx.scale(s, s); ctx.translate(-640, -60);
    ctx.font = '900 52px ui-sans-serif, system-ui';
    ctx.lineWidth = 13;
    ctx.strokeStyle = 'rgba(8,8,18,.96)';
    ctx.shadowBlur = 30; ctx.shadowColor = 'rgba(153,94,255,.55)';
    ctx.strokeText('WILD SKULL PUYO', 640, 60);
    const grad = ctx.createLinearGradient(0, 28, 0, 92);
    grad.addColorStop(0, '#fff9d8'); grad.addColorStop(.35, '#b9f8ff'); grad.addColorStop(.68, '#ff9ed8'); grad.addColorStop(1, '#8fc6ff');
    ctx.fillStyle = grad; ctx.fillText('WILD SKULL PUYO', 640, 60);
    ctx.restore();

    ctx.save();
    ctx.textAlign = 'center'; ctx.font = '800 14px ui-sans-serif, system-ui';
    ctx.fillStyle = 'rgba(218,245,255,.78)'; ctx.fillText('SKULLS • CHAINS • CHAOS', 640, 100);
    ctx.restore();
  }

  panel(x, y, w, h, title) {
    const ctx = this.ctx;
    ctx.save();
    roundedRect(ctx, x, y, w, h, 24);
    const bg = ctx.createLinearGradient(x, y, x, y+h);
    bg.addColorStop(0, 'rgba(31,38,65,.92)'); bg.addColorStop(1, 'rgba(7,10,22,.94)');
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(195,245,255,.15)'; ctx.shadowBlur = 20; ctx.shadowColor = 'rgba(95,235,255,.13)'; ctx.stroke();
    roundedRect(ctx, x+8, y+8, w-16, 52, 17);
    const head = ctx.createLinearGradient(x, y, x+w, y);
    head.addColorStop(0, 'rgba(116,245,255,.15)'); head.addColorStop(1, 'rgba(255,120,214,.13)');
    ctx.fillStyle = head; ctx.fill();
    ctx.fillStyle = '#effcff'; ctx.font = '900 17px ui-sans-serif, system-ui'; ctx.textBaseline = 'middle'; ctx.fillText(title, x+24, y+34);
    ctx.restore();
  }

  drawBoard() {
    const ctx = this.ctx;
    ctx.save();
    roundedRect(ctx, this.boardX - 22, this.boardY - 22, this.boardW + 44, this.boardH + 44, 30);
    const frame = ctx.createLinearGradient(this.boardX, this.boardY - 22, this.boardX, this.boardY + this.boardH + 22);
    frame.addColorStop(0, 'rgba(52,64,100,.95)'); frame.addColorStop(1, 'rgba(12,14,30,.97)');
    ctx.fillStyle = frame; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(211,250,255,.20)'; ctx.shadowBlur = 22; ctx.shadowColor = 'rgba(100,240,255,.22)'; ctx.stroke();

    roundedRect(ctx, this.boardX, this.boardY, this.boardW, this.boardH, 14);
    const well = ctx.createLinearGradient(this.boardX, this.boardY, this.boardX, this.boardY + this.boardH);
    well.addColorStop(0, 'rgba(8,13,24,.99)'); well.addColorStop(1, 'rgba(3,5,11,.99)');
    ctx.fillStyle = well; ctx.fill();

    for (let y = 0; y < 13; y++) for (let x = 0; x < 6; x++) {
      const px = this.boardX + x * this.cell + 2, py = this.boardY + y * this.cell + 2, s = this.cell - 4;
      roundedRect(ctx, px, py, s, s, 10);
      const slot = ctx.createLinearGradient(px, py, px, py+s);
      slot.addColorStop(0, 'rgba(20,28,45,.94)'); slot.addColorStop(1, 'rgba(6,8,17,.94)');
      ctx.fillStyle = slot; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.restore();
  }

  drawSkull(x, y, color, opt = {}) {
    const ctx = this.ctx;
    const p = this.pal(color);
    const size = this.cell * .89;
    const sc = opt.scale ?? 1;
    const alpha = opt.alpha ?? 1;
    const ghost = opt.ghost ?? false;
    const wink = opt.wink ?? false;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.beginPath(); ctx.ellipse(0, size*.34, size*.35, size*.12, 0, 0, TAU); ctx.fill();
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, size*.68);
    glow.addColorStop(0, ghost ? 'rgba(255,255,255,.16)' : p.glow); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, size*.72, 0, TAU); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-size*.35, -size*.10);
    ctx.bezierCurveTo(-size*.36, -size*.43, -size*.17, -size*.54, 0, -size*.54);
    ctx.bezierCurveTo(size*.17, -size*.54, size*.36, -size*.43, size*.35, -size*.10);
    ctx.lineTo(size*.30, size*.15);
    ctx.bezierCurveTo(size*.27, size*.35, size*.14, size*.44, 0, size*.44);
    ctx.bezierCurveTo(-size*.14, size*.44, -size*.27, size*.35, -size*.30, size*.15);
    ctx.closePath();
    const skull = ctx.createRadialGradient(-size*.12, -size*.30, size*.04, 0, 0, size*.65);
    skull.addColorStop(0, ghost ? 'rgba(255,255,255,.38)' : p.light);
    skull.addColorStop(.42, ghost ? 'rgba(255,255,255,.20)' : p.base);
    skull.addColorStop(1, ghost ? 'rgba(255,255,255,.07)' : p.dark);
    ctx.fillStyle = skull; ctx.shadowBlur = ghost ? 0 : 14; ctx.shadowColor = p.glow; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = ghost ? 'rgba(255,255,255,.24)' : 'rgba(15,8,30,.42)'; ctx.stroke();

    ctx.beginPath(); ctx.moveTo(-size*.28, -size*.26); ctx.quadraticCurveTo(0, -size*.40, size*.28, -size*.26);
    ctx.lineWidth = size*.13; ctx.lineCap = 'round'; ctx.strokeStyle = ghost ? 'rgba(255,255,255,.22)' : p.accent; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size*.20, -size*.22); ctx.lineTo(size*.38, -size*.06); ctx.lineTo(size*.26, size*.01); ctx.closePath(); ctx.fillStyle = ghost ? 'rgba(255,255,255,.18)' : p.accent; ctx.fill();

    ctx.fillStyle = ghost ? 'rgba(20,22,36,.40)' : 'rgba(7,10,21,.88)';
    ctx.beginPath(); ctx.ellipse(-size*.13, -size*.07, size*.10, size*.13, -.09, 0, TAU); ctx.ellipse(size*.13, -size*.07, size*.10, size*.13, .09, 0, TAU); ctx.fill();
    if (wink) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(size*.06, -size*.07); ctx.lineTo(size*.20, -size*.07); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.beginPath(); ctx.arc(-size*.10, -size*.12, size*.021, 0, TAU); ctx.arc(size*.16, -size*.11, size*.018, 0, TAU); ctx.fill();

    ctx.fillStyle = ghost ? 'rgba(20,22,36,.35)' : 'rgba(7,10,21,.74)';
    ctx.beginPath(); ctx.moveTo(0, size*.005); ctx.lineTo(-size*.06, size*.13); ctx.lineTo(size*.06, size*.13); ctx.closePath(); ctx.fill();

    roundedRect(ctx, -size*.17, size*.17, size*.34, size*.12, size*.035);
    ctx.fillStyle = ghost ? 'rgba(20,22,36,.32)' : 'rgba(8,9,16,.88)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.38)'; ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i*size*.06, size*.18); ctx.lineTo(i*size*.06, size*.29); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-size*.13, size*.225); ctx.quadraticCurveTo(0, size*.30, size*.13, size*.20); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.stroke();

    ctx.strokeStyle = ghost ? 'rgba(255,255,255,.10)' : 'rgba(55,16,72,.42)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-size*.03, -size*.34); ctx.lineTo(size*.03, -size*.24); ctx.lineTo(-size*.02, -size*.18); ctx.lineTo(size*.05, -size*.11); ctx.stroke();
    ctx.restore();
  }

  mascot(x, y, scale, color, variant, time) {
    const ctx = this.ctx;
    const p = this.pal(color);
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    const aura = ctx.createRadialGradient(0, -50, 20, 0, -40, 150); aura.addColorStop(0, p.glow); aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = .35; ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -30, 150, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.beginPath(); ctx.ellipse(0, 112, 72, 16, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(246,252,255,.92)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.shadowBlur = 16; ctx.shadowColor = p.glow;
    ctx.beginPath(); ctx.moveTo(0, 17); ctx.lineTo(0, 78); ctx.stroke();
    for (let i = 0; i < 4; i++) { const yy = 21 + i * 12; ctx.beginPath(); ctx.moveTo(-20, yy); ctx.quadraticCurveTo(-4, yy+4, 0, yy+3); ctx.quadraticCurveTo(4, yy+4, 20, yy); ctx.stroke(); }
    const arm = Math.sin(time * 4) * 5;
    if (variant === 'flex') {
      ctx.beginPath(); ctx.moveTo(-22,30); ctx.quadraticCurveTo(-74,4,-88,44); ctx.quadraticCurveTo(-100,72,-72,76); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22,30); ctx.quadraticCurveTo(66,-12,92+arm,22); ctx.quadraticCurveTo(108,48,90,74); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-22,30); ctx.quadraticCurveTo(-75,14,-98,58); ctx.quadraticCurveTo(-104,75,-82,84); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22,30); ctx.quadraticCurveTo(72,9,100,36); ctx.quadraticCurveTo(114,52,108,72); ctx.stroke();
    }
    ctx.fillStyle = '#fff'; [[-75,76],[92,74],[-83,84],[108,72]].forEach(([hx, hy], i) => { if ((variant === 'flex' && i < 2) || (variant !== 'flex' && i >= 2)) { ctx.beginPath(); ctx.arc(hx, hy, 9, 0, TAU); ctx.fill(); } });
    this.drawSkull(0, -32, color, { scale: 2.35, wink: variant !== 'flex' });
    ctx.restore();
  }

  drawPieces(g) {
    g.board.each((cell, x, y) => { if (cell) { const c = this.center(x, y); this.drawSkull(c.x, c.y, cell.color); } });
    if (!g.piece) return;

    let d = 0;
    while (g.board.canPlace(g.piece.cells(g.piece.x, g.piece.y + d + 1, g.piece.rot))) d++;
    for (const cell of g.piece.cells(g.piece.x, g.piece.y + d, g.piece.rot)) {
      const c = this.center(cell.x, cell.y);
      this.drawSkull(c.x, c.y, cell.color, { alpha: .26, ghost: true });
    }

    const scale = .92 + easeOutBack(g.piece.spawn) * .08 + Math.sin(g.elapsed * 8) * .01;
    for (const cell of g.piece.cells()) {
      const c = this.center(cell.x, cell.y + g.piece.fall);
      this.drawSkull(c.x, c.y, cell.color, { scale });
    }
  }

  next(g) {
    const n = g.queue[0];
    if (!n) return;
    this.drawSkull(958, 234, n.a, { scale: .94 + Math.sin(g.elapsed * 3) * .02 });
    this.drawSkull(958, 188, n.b, { scale: .94 + Math.sin(g.elapsed * 3 + .3) * .02 });
    if (g.queue[1]) { this.ctx.globalAlpha = .65; this.drawSkull(1044, 220, g.queue[1].a, { scale: .66 }); this.drawSkull(1044, 184, g.queue[1].b, { scale: .66 }); this.ctx.globalAlpha = 1; }
  }

  hud(g) {
    const ctx = this.ctx;
    this.panel(822, 134, 282, 154, 'NEXT');
    this.panel(822, 306, 282, 218, 'SCORE');
    this.panel(174, 526, 256, 138, 'CONTROLS');
    this.next(g);
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(190,240,255,.78)'; ctx.font = '800 14px ui-sans-serif, system-ui'; ctx.fillText('SCORE', 848, 372);
    ctx.fillStyle = '#fff'; ctx.font = '900 36px ui-sans-serif, system-ui'; ctx.fillText(format(g.score), 848, 392);
    ctx.fillStyle = 'rgba(190,240,255,.78)'; ctx.font = '800 14px ui-sans-serif, system-ui'; ctx.fillText('HIGH SCORE', 848, 450);
    ctx.fillStyle = '#dffcff'; ctx.font = '900 26px ui-sans-serif, system-ui'; ctx.fillText(format(g.high), 848, 470);
    ctx.fillStyle = 'rgba(190,240,255,.78)'; ctx.font = '800 14px ui-sans-serif, system-ui'; ctx.fillText('LEVEL', 848, 500);
    ctx.fillStyle = '#ffe986'; ctx.font = '900 24px ui-sans-serif, system-ui'; ctx.fillText(String(g.level + 1), 848, 520);
    ctx.fillStyle = '#eafcff'; ctx.font = '700 14px ui-sans-serif, system-ui';
    ['← → / A D  Move','↑ / X       Rotate','Z           Reverse','↓ / S       Soft drop','Space       Hard drop','Enter       Restart'].forEach((l, i) => ctx.fillText(l, 200, 578 + i * 18));
    ctx.restore();

    if (g.chainShow > 1) {
      ctx.save(); ctx.translate(640, 132); const s = .92 + Math.sin(g.elapsed * 15) * .05; ctx.scale(s, s);
      roundedRect(ctx, -120, -30, 240, 60, 22);
      const b = ctx.createLinearGradient(-120, 0, 120, 0); b.addColorStop(0, '#ffb44d'); b.addColorStop(.5, '#fff178'); b.addColorStop(1, '#ff82d8');
      ctx.fillStyle = b; ctx.shadowBlur = 28; ctx.shadowColor = 'rgba(255,232,120,.55)'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,20,0,.45)'; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 29px ui-sans-serif, system-ui'; ctx.fillStyle = '#3b1700'; ctx.fillText(`${g.chainShow} CHAIN!`, 0, 0);
      ctx.restore();
    }
  }

  overlay(g) {
    const ctx = this.ctx;
    if (g.state === 'title' || g.state === 'gameover') {
      ctx.save(); ctx.fillStyle = g.state === 'title' ? 'rgba(3,5,12,.28)' : 'rgba(3,3,10,.58)'; ctx.fillRect(0, 0, 1280, 720);
      roundedRect(ctx, g.state === 'title' ? 340 : 408, g.state === 'title' ? 240 : 246, g.state === 'title' ? 600 : 464, g.state === 'title' ? 194 : 200, 30);
      const y = g.state === 'title' ? 240 : 246;
      const h = g.state === 'title' ? 194 : 200;
      const panel = ctx.createLinearGradient(0, y, 0, y + h); panel.addColorStop(0, 'rgba(28,36,66,.88)'); panel.addColorStop(1, 'rgba(10,12,25,.94)');
      ctx.fillStyle = panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(205,245,255,.18)'; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (g.state === 'title') {
        ctx.font = '900 42px ui-sans-serif, system-ui'; ctx.fillStyle = '#fff'; ctx.fillText('PRESS ENTER', 640, 292);
        ctx.font = '700 18px ui-sans-serif, system-ui'; ctx.fillStyle = 'rgba(224,245,255,.86)'; ctx.fillText('Match 4+ skulls. Build chains. Shake the arena.', 640, 338);
        ctx.font = '600 15px ui-sans-serif, system-ui'; ctx.fillStyle = 'rgba(177,220,255,.82)'; ctx.fillText('Audio starts after the first key or click.', 640, 376);
      } else {
        ctx.font = '900 42px ui-sans-serif, system-ui'; ctx.fillStyle = '#fff4f7'; ctx.fillText('BONE CRUSHED!', 640, 300);
        ctx.font = '800 20px ui-sans-serif, system-ui'; ctx.fillStyle = '#ffd8ea'; ctx.fillText(`FINAL SCORE: ${format(g.score)}`, 640, 350);
        ctx.font = '600 16px ui-sans-serif, system-ui'; ctx.fillStyle = 'rgba(255,230,240,.84)'; ctx.fillText('Press Enter to try again.', 640, 390);
      }
      ctx.restore();
    }
  }

  render(g) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 1280, 720);
    ctx.save();
    if (g.shake > 0) ctx.translate((Math.random()-.5) * g.shake * 2.2, (Math.random()-.5) * g.shake * 2.2);
    this.drawBackground(g);
    this.drawTitle(g);
    this.mascot(168, 342, 1.02, 'red', 'flex', g.elapsed);
    this.mascot(1110, 350, 1.02, 'purple', 'mischief', g.elapsed);
    this.drawBoard();
    this.hud(g);
    this.drawPieces(g);
    this.particles.render(ctx);
    this.overlay(g);
    ctx.restore();
  }
}
