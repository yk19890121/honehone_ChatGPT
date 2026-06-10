import { clamp, rand, TAU } from './utils.js';

export default class ParticleSystem {
  constructor() {
    this.items = [];
    this.texts = [];
  }

  burst(x, y, color, count = 18, power = 1) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU);
      const s = rand(50, 230) * power;
      this.items.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - rand(10, 70),
        size: rand(3, 10),
        life: rand(.38, .85),
        max: rand(.38, .85),
        color,
        shape: Math.random() < .18 ? 'bone' : Math.random() < .55 ? 'spark' : 'orb',
        rot: rand(0, TAU),
        spin: rand(-8, 8),
        gravity: rand(90, 210),
        drag: rand(1.8, 4.5)
      });
    }
  }

  ring(x, y, color) {
    this.items.push({ x, y, vx:0, vy:0, size: 10, life: .42, max: .42, color, shape:'ring', rot:0, spin:0, gravity:0, drag:0 });
  }

  sparkle(x, y, color = 'rgba(255,255,255,.75)', count = 1) {
    for (let i = 0; i < count; i++) {
      this.items.push({
        x: x + rand(-10, 10), y: y + rand(-10, 10),
        vx: rand(-22, 22), vy: rand(-54, -10),
        size: rand(2, 6), life: rand(.55, 1.2), max: rand(.55, 1.2), color,
        shape: 'star', rot: rand(0, TAU), spin: rand(-6, 6), gravity: 28, drag: 2
      });
    }
  }

  text(x, y, label, color = '#fff', size = 28) {
    this.texts.push({ x, y, label, color, size, life: 1.0, max: 1.0, vy: -44, scale: 1 });
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) { this.items.splice(i, 1); continue; }
      if (p.shape === 'ring') { p.size += 250 * dt; continue; }
      const d = Math.exp(-p.drag * dt);
      p.vx *= d;
      p.vy *= d;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      if (t.life <= 0) { this.texts.splice(i, 1); continue; }
      t.y += t.vy * dt;
      t.scale = 1 + (1 - t.life / t.max) * .22;
    }
  }

  drawBone(ctx, s) {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, s * .32);
    ctx.beginPath();
    ctx.moveTo(-s * .55, 0);
    ctx.lineTo(s * .55, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-s * .55, 0, s * .22, 0, TAU);
    ctx.arc(s * .55, 0, s * .22, 0, TAU);
    ctx.fill();
  }

  render(ctx) {
    for (const p of this.items) {
      const a = clamp(p.life / p.max, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 5 * a;
        ctx.shadowBlur = 22;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, TAU);
        ctx.stroke();
        ctx.restore();
        continue;
      }
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.shadowBlur = 16;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      if (p.shape === 'orb') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * .55, 0, TAU);
        ctx.fill();
      } else if (p.shape === 'spark') {
        ctx.lineWidth = Math.max(1.2, p.size * .22);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-p.size, 0); ctx.lineTo(p.size, 0);
        ctx.moveTo(0, -p.size * .7); ctx.lineTo(0, p.size * .7);
        ctx.stroke();
      } else if (p.shape === 'bone') {
        ctx.strokeStyle = p.color;
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        this.drawBone(ctx, p.size);
      } else {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? p.size : p.size * .42;
          const a2 = TAU * i / 8;
          const x = Math.cos(a2) * r, y = Math.sin(a2) * r;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    for (const t of this.texts) {
      const a = clamp(t.life / t.max, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(t.x, t.y);
      ctx.scale(t.scale, t.scale);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${t.size}px ui-sans-serif, system-ui`;
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(4,6,14,.9)';
      ctx.strokeText(t.label, 0, 0);
      ctx.fillStyle = t.color;
      ctx.shadowBlur = 20;
      ctx.shadowColor = t.color;
      ctx.fillText(t.label, 0, 0);
      ctx.restore();
    }
  }
}
