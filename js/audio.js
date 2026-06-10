export default class AudioManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.music = null;
    this.sfx = null;
    this.enabled = false;
    this.musicOn = false;
    this.next = 0;
    this.step = 0;
    this.beat = .205;
    this.lead = [72,null,74,null,77,null,79,77,74,null,72,null,79,77,74,null];
    this.bass = [36,null,36,null,43,null,43,null,41,null,41,null,43,null,47,null];
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const comp = this.ctx.createDynamicsCompressor();
      this.master = this.ctx.createGain();
      this.music = this.ctx.createGain();
      this.sfx = this.ctx.createGain();
      this.master.gain.value = .8;
      this.music.gain.value = .16;
      this.sfx.gain.value = .34;
      comp.threshold.value = -22;
      comp.ratio.value = 7;
      this.music.connect(this.master);
      this.sfx.connect(this.master);
      this.master.connect(comp);
      comp.connect(this.ctx.destination);
    }
    if (this.ctx.state !== 'running') this.ctx.resume();
    this.enabled = true;
  }

  midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  tone(time, freq, dur, opts = {}) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = opts.type || 'sawtooth';
    o.frequency.setValueAtTime(freq, time);
    if (opts.slide) o.frequency.linearRampToValueAtTime(Math.max(30, freq + opts.slide), time + dur);
    f.type = 'lowpass';
    f.frequency.value = opts.cutoff || 2200;
    f.Q.value = opts.q || .8;
    g.gain.setValueAtTime(.0001, time);
    g.gain.exponentialRampToValueAtTime(opts.gain || .04, time + (opts.attack || .006));
    g.gain.exponentialRampToValueAtTime(.0001, time + dur + (opts.release || .16));
    o.connect(f); f.connect(g); g.connect(opts.dest || this.sfx);
    o.start(time); o.stop(time + dur + (opts.release || .16) + .04);
  }

  noise(time, dur = .04, gain = .02) {
    if (!this.ctx) return;
    const b = this.ctx.createBuffer(1, Math.ceil(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = this.ctx.createBufferSource();
    const hp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    s.buffer = b; hp.type = 'highpass'; hp.frequency.value = 1300;
    g.gain.setValueAtTime(gain, time);
    g.gain.exponentialRampToValueAtTime(.0001, time + dur);
    s.connect(hp); hp.connect(g); g.connect(this.sfx);
    s.start(time); s.stop(time + dur + .02);
  }

  startMusic() {
    if (!this.enabled || !this.ctx) return;
    if (!this.musicOn) { this.musicOn = true; this.next = this.ctx.currentTime + .03; }
  }

  stopMusic() { this.musicOn = false; }

  update() {
    if (!this.enabled || !this.ctx || !this.musicOn) return;
    while (this.next < this.ctx.currentTime + .14) {
      const i = this.step % 16;
      const t = this.next;
      if (this.bass[i] != null) this.tone(t, this.midi(this.bass[i]), .14, { type:'triangle', gain:.04, cutoff:650, dest:this.music, release:.22 });
      if (this.lead[i] != null) this.tone(t, this.midi(this.lead[i]), .10, { type:'square', gain:.022, cutoff:2600, dest:this.music, release:.13 });
      if (i % 4 === 0) this.noise(t, .025, .006);
      this.step++;
      this.next += this.beat;
    }
  }

  s(name) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const map = {
      move: () => this.tone(t, 520, .035, { type:'square', gain:.025, cutoff:2300 }),
      rotate: () => this.tone(t, 470, .045, { type:'triangle', gain:.035, slide:130, cutoff:2400 }),
      drop: () => { this.tone(t, 220, .07, { gain:.048, slide:-60, cutoff:900 }); this.noise(t,.04,.012); },
      lock: () => { this.tone(t, 160, .08, { type:'triangle', gain:.045, cutoff:650 }); this.noise(t,.045,.018); },
      clear: () => { this.tone(t, 660, .06, { type:'square', gain:.045, slide:120 }); this.tone(t+.045, 840, .08, { type:'triangle', gain:.04, slide:90 }); },
      chain: () => { this.tone(t, 610, .08, { gain:.05, slide:180 }); this.tone(t+.05, 930, .11, { type:'triangle', gain:.055, slide:130 }); this.noise(t,.055,.018); },
      settle: () => this.tone(t, 135, .05, { type:'sine', gain:.028, cutoff:500 }),
      start: () => { this.tone(t, 620, .08, { type:'square', gain:.04, slide:100 }); this.tone(t+.065, 880, .11, { type:'triangle', gain:.04, slide:120 }); },
      gameover: () => { this.tone(t, 260, .18, { gain:.055, slide:-90, cutoff:900 }); this.tone(t+.16, 170, .28, { type:'triangle', gain:.06, slide:-70, cutoff:600 }); }
    };
    if (map[name]) map[name]();
  }
}
