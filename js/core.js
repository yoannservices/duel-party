/* ═══════════════════════════════════════════════════════════
   TÊTE-À-TÊTE — moteur (ancien nom : Duel Party) : entrées, sons, musique, menus, enchaînement des manches
   Deux joueurs sur un seul clavier :
     J1 = Z Q S D (+ E)     J2 = flèches (+ Entrée / Maj droite / 0 du pavé)
   Les touches sont lues par POSITION (event.code) : ça marche en AZERTY et en QWERTY.
   ═══════════════════════════════════════════════════════════ */
(() => {
'use strict';
const W = 960, H = 540;
const FONT = '"Trebuchet MS","Segoe UI",system-ui,sans-serif';
const DP = window.DP = {
  W, H, FONT, GAMES: [],
  COL: ['#a44a3a', '#34507f'], DARK: ['#5a2219', '#17284a'], LIGHT: ['#d08a78', '#8ea9d6'], NAME: ['J1', 'J2'],
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
DP.clamp = clamp;
DP.rnd = (a, b) => a + Math.random() * (b - a);
DP.rndi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
DP.pick = a => a[Math.floor(Math.random() * a.length)];
DP.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
DP.lerp = (a, b, t) => a + (b - a) * t;
DP.shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
DP.reg = d => { DP.GAMES.push(d); };
DP.cmp = (a, b) => a > b ? 0 : a < b ? 1 : -1; // gagnant selon deux scores

const cv = document.getElementById('c');
const g = cv.getContext('2d');
let SC = 1;
function resize() {
  const r = Math.min(innerWidth / W, innerHeight / H);
  cv.style.width = Math.floor(W * r) + 'px'; cv.style.height = Math.floor(H * r) + 'px';
  SC = r * Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W * SC); cv.height = Math.round(H * SC);
}
addEventListener('resize', resize); resize();

/* ───────────── dessin ───────────── */
DP.text = (c, s, x, y, size = 24, col = '#fff', align = 'center', weight = '800', maxW) => {
  c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y, maxW);
};
DP.rrect = (c, x, y, w, h, r) => {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
};
DP.floor = (c) => {
  // feutre vert sombre commun à tous les duels (les couleurs passées par chaque duel ne servent plus), sans trame
  const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1f3f35'); gr.addColorStop(1, '#152c25');
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  const vg = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .65);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.28)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
};
DP.blob = (c, x, y, r, i, ang = 0, o = {}) => {
  // pion de bois tourné, sans yeux : socle noyer, col, fût peint, tête peinte ; reste dans le cercle de rayon r
  c.save(); c.translate(x, y);
  if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, r * .92, r * .9, r * .22, 0, 0, 7); c.fill();
  // socle en bois noyer
  const wg = c.createLinearGradient(-r, 0, r, 0);
  wg.addColorStop(0, '#2a1b10'); wg.addColorStop(.5, '#6a4a31'); wg.addColorStop(1, '#2a1b10');
  c.fillStyle = wg; c.beginPath(); c.ellipse(0, r * .8, r * .9, r * .2, 0, 0, 7); c.fill();
  c.lineWidth = 1; c.strokeStyle = '#0d0a08'; c.stroke();
  // fût tourné, peint (dégradé cylindrique)
  const bg = c.createLinearGradient(-r * .44, 0, r * .44, 0);
  bg.addColorStop(0, DP.DARK[i]); bg.addColorStop(.4, DP.COL[i]); bg.addColorStop(.62, DP.LIGHT[i]); bg.addColorStop(1, DP.DARK[i]);
  c.fillStyle = bg; c.beginPath(); c.moveTo(-r * .22, r * .02);
  c.bezierCurveTo(-r * .3, r * .24, -r * .5, r * .42, -r * .44, r * .74);
  c.lineTo(r * .44, r * .74);
  c.bezierCurveTo(r * .5, r * .42, r * .3, r * .24, r * .22, r * .02); c.closePath(); c.fill();
  c.lineWidth = 1; c.strokeStyle = DP.DARK[i]; c.stroke();
  // col en bois noyer clair
  c.fillStyle = '#8a6a48'; DP.rrect(c, -r * .3, -r * .04, r * .6, r * .16, r * .06); c.fill();
  c.lineWidth = 1; c.strokeStyle = '#0d0a08'; c.stroke();
  // tête peinte
  const hr = r * .56, hy = -r * .4;
  const hg = c.createRadialGradient(-hr * .35, hy - hr * .35, hr * .1, 0, hy, hr);
  hg.addColorStop(0, DP.LIGHT[i]); hg.addColorStop(.7, DP.COL[i]); hg.addColorStop(1, DP.DARK[i]);
  c.fillStyle = hg; c.beginPath(); c.arc(0, hy, hr, 0, 7); c.fill();
  c.lineWidth = 1; c.strokeStyle = DP.DARK[i]; c.stroke();
  // reflet de vernis, discret
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-hr * .4, hy - hr * .42, hr * .22, hr * .1, -.6, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-r * .24, r * .32, r * .05, r * .2, 0, 0, 7); c.fill();
  c.restore();
};
DP.tag = (c, x, y, i) => { DP.text(c, DP.NAME[i], x, y, 14, DP.COL[i], 'center', '900'); };
DP.hud = (c, l, r, center, sub) => {
  // bandeau sobre : noir chaud, un filet laiton, deux petits blocs joueur
  c.fillStyle = 'rgba(12,18,15,.86)'; c.fillRect(0, 0, W, 54);
  c.fillStyle = 'rgba(184,151,90,.7)'; c.fillRect(0, 53, W, 1);
  for (let i = 0; i < 2; i++) {
    const x = i ? W - 56 : 16;
    c.fillStyle = DP.COL[i]; DP.rrect(c, x, 12, 40, 30, 4); c.fill();
    DP.text(c, DP.NAME[i], x + 20, 27, 14, '#ece4d2', 'center', '700');
    DP.text(c, i ? r : l, i ? W - 66 : 66, 27, 26, '#ece4d2', i ? 'right' : 'left', '700');
  }
  if (center !== undefined && center !== null) DP.text(c, '' + center, W / 2, 20, 24, '#ece4d2', 'center', '700');
  DP.text(c, sub || matchInfo(), W / 2, 40, 14, '#a7b1a6', 'center', '600');
};
DP.pushOutRect = (o, r) => {
  const cx = clamp(o.x, r.x, r.x + r.w), cy = clamp(o.y, r.y, r.y + r.h);
  const dx = o.x - cx, dy = o.y - cy, d2 = dx * dx + dy * dy;
  if (d2 >= o.r * o.r) return null;
  if (d2 === 0) {
    const l = o.x - r.x, rr = r.x + r.w - o.x, t = o.y - r.y, b = r.y + r.h - o.y, m = Math.min(l, rr, t, b);
    if (m === l) { o.x = r.x - o.r; return { nx: -1, ny: 0 }; }
    if (m === rr) { o.x = r.x + r.w + o.r; return { nx: 1, ny: 0 }; }
    if (m === t) { o.y = r.y - o.r; return { nx: 0, ny: -1 }; }
    o.y = r.y + r.h + o.r; return { nx: 0, ny: 1 };
  }
  const d = Math.sqrt(d2); o.x = cx + dx / d * o.r; o.y = cy + dy / d * o.r;
  return { nx: dx / d, ny: dy / d };
};

/* ───────────── particules, secousses ───────────── */
const parts = [], floaters = [];
let shakeAmt = 0;
DP.burst = (x, y, col, n = 14, sp = 220, life = .7, size = 4, grav = 0) => {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 7, s = sp * (.25 + Math.random() * .75);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: life * (.5 + Math.random() * .5), max: life, col, size: size * (.5 + Math.random()), grav });
  }
};
DP.floater = (x, y, s, col = '#fff', size = 24) => floaters.push({ x, y, s, col, size, t: 0 });
DP.shake = a => { shakeAmt = Math.max(shakeAmt, a); };
function updFx(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.exp(-1.6 * dt); p.vy *= Math.exp(-1.6 * dt);
  }
  for (let i = floaters.length - 1; i >= 0; i--) { const f = floaters[i]; f.t += dt; f.y -= 40 * dt; if (f.t > .9) floaters.splice(i, 1); }
  shakeAmt = Math.max(0, shakeAmt - dt * 30);
}
function drawFx() {
  for (const p of parts) {
    g.globalAlpha = clamp(p.life / p.max, 0, 1); g.fillStyle = p.col;
    g.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  g.globalAlpha = 1;
  for (const f of floaters) { g.globalAlpha = clamp(1.4 - f.t * 1.4, 0, 1); DP.text(g, f.s, f.x, f.y, f.size * (1 + Math.max(0, .25 - f.t)), f.col, 'center', '900'); }
  g.globalAlpha = 1;
}

/* ───────────── physique de petites boules (sumo, colline, patate…) ───────────── */
DP.body = (x, y, r, i, m = 1) => ({ x, y, vx: 0, vy: 0, r, i, m, face: i ? Math.PI : 0, dashCd: 0, dashT: 0 });
DP.stepBody = (b, inp, dt, o = {}) => {
  const acc = o.acc || 1100, fr = o.fr === undefined ? 3.2 : o.fr, max = o.max || 240;
  b.dashCd = Math.max(0, b.dashCd - dt); b.dashT = Math.max(0, b.dashT - dt);
  let ix = inp.x, iy = inp.y; const l = Math.hypot(ix, iy);
  if (l > 0) { ix /= l; iy /= l; b.face = Math.atan2(iy, ix); }
  b.vx += ix * acc * dt; b.vy += iy * acc * dt;
  const f = Math.exp(-fr * dt); b.vx *= f; b.vy *= f;
  if (inp.actP && b.dashCd <= 0 && !o.noDash) {
    const dx = l > 0 ? ix : Math.cos(b.face), dy = l > 0 ? iy : Math.sin(b.face), d = o.dash || 520;
    b.vx += dx * d; b.vy += dy * d; b.dashCd = o.dashCd || 1.3; b.dashT = .25;
    DP.sfx('dash'); DP.burst(b.x - dx * b.r, b.y - dy * b.r, DP.LIGHT[b.i], 8, 160, .35, 4);
  }
  const sp = Math.hypot(b.vx, b.vy), cap = b.dashT > 0 ? 760 : max;
  if (sp > cap) { const ns = Math.max(cap, sp - (sp - cap) * Math.min(1, 7 * dt)); b.vx *= ns / sp; b.vy *= ns / sp; }
  b.x += b.vx * dt; b.y += b.vy * dt;
};
DP.bodyBump = (a, b, rest = .9) => {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), md = a.r + b.r;
  if (d >= md || d === 0) return false;
  const nx = dx / d, ny = dy / d, ov = md - d, tm = a.m + b.m;
  a.x -= nx * ov * b.m / tm; a.y -= ny * ov * b.m / tm; b.x += nx * ov * a.m / tm; b.y += ny * ov * a.m / tm;
  const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (rv < 0) {
    const j = -(1 + rest) * rv / (1 / a.m + 1 / b.m);
    a.vx -= j * nx / a.m; a.vy -= j * ny / a.m; b.vx += j * nx / b.m; b.vy += j * ny / b.m;
  }
  return true;
};

/* ───────────── entrées ───────────── */
const KEYMAP = {
  KeyA: [0, 'left'], KeyD: [0, 'right'], KeyW: [0, 'up'], KeyS: [0, 'down'], KeyE: [0, 'act'],
  ArrowLeft: [1, 'left'], ArrowRight: [1, 'right'], ArrowUp: [1, 'up'], ArrowDown: [1, 'down'],
  Enter: [1, 'act'], NumpadEnter: [1, 'act'], Numpad0: [1, 'act'], ShiftRight: [1, 'act'],
};
const DIRS = ['left', 'right', 'up', 'down', 'act'];
const held = [{}, {}], edge = [{}, {}], stamp = [0, 0];
const mkIn = () => ({ x: 0, y: 0, left: 0, right: 0, up: 0, down: 0, act: 0, leftP: 0, rightP: 0, upP: 0, downP: 0, actP: 0, actAt: 0 });
const IN = [mkIn(), mkIn()];
DP.IN = IN;
let uiOK = false, uiBack = false;
const BOT = /[?&]bot/.test(location.search);
let botT = [0, 0];

addEventListener('keydown', e => {
  ensureAudio();
  const m = KEYMAP[e.code];
  if (m) {
    e.preventDefault();
    if (!e.repeat) { held[m[0]][m[1]] = 1; edge[m[0]][m[1]] = 1; if (m[1] === 'act') stamp[m[0]] = e.timeStamp; }
    return;
  }
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); uiOK = true; }
  else if (e.code === 'Escape') { e.preventDefault(); onEscape(); }
  else if (e.code === 'Backspace') { e.preventDefault(); uiBack = true; }
  else if (e.code === 'KeyP') onEscape();
  else if ((e.key || '').toLowerCase() === 'm') { setSound(!soundOn); }
  else if ((e.key || '').toLowerCase() === 'f') { toggleFull(); }
});
addEventListener('keyup', e => { const m = KEYMAP[e.code]; if (m) { e.preventDefault(); held[m[0]][m[1]] = 0; } });
addEventListener('blur', () => { held[0] = {}; held[1] = {}; if (S === 'play') pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && S === 'play') pauseGame(); });
function toggleFull() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* ignoré */ } }

function pollInput(dt) {
  for (let i = 0; i < 2; i++) {
    const I = IN[i];
    if (BOT) {
      botT[i] -= dt;
      if (botT[i] <= 0) {
        botT[i] = .15 + Math.random() * .4;
        held[i] = {}; const r = Math.random();
        if (r < .25) held[i].left = 1; else if (r < .5) held[i].right = 1; else if (r < .65) held[i].up = 1; else if (r < .8) held[i].down = 1;
        if (Math.random() < .5) held[i].act = 1;
        for (const k of DIRS) if (held[i][k] && Math.random() < .6) edge[i][k] = 1;
        if (held[i].act) { edge[i].act = 1; stamp[i] = performance.now(); }
      }
    }
    for (const k of DIRS) { I[k] = held[i][k] ? 1 : 0; I[k + 'P'] = edge[i][k] ? 1 : 0; }
    edge[i] = {};
    I.x = I.right - I.left; I.y = I.down - I.up; I.actAt = stamp[i];
  }
}

/* ───────────── sons ───────────── */
let ac = null, master, sfxG, musG, noiseBuf, soundOn = true;
const cfg = { target: 10, sound: true };
try { Object.assign(cfg, JSON.parse(localStorage.getItem('duelparty:cfg') || '{}')); soundOn = cfg.sound !== false; } catch (e) { /* ignoré */ }
function saveCfg() { try { cfg.sound = soundOn; localStorage.setItem('duelparty:cfg', JSON.stringify(cfg)); } catch (e) { /* ignoré */ } }
function setSound(v) { soundOn = v; if (master) master.gain.value = v ? .6 : 0; saveCfg(); }
function ensureAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = soundOn ? .6 : 0; master.connect(ac.destination);
    sfxG = ac.createGain(); sfxG.gain.value = .85; sfxG.connect(master);
    musG = ac.createGain(); musG.gain.value = .2; musG.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    mus.next = ac.currentTime + .1;
  } catch (e) { ac = null; }
}
function tone(f, d = .12, type = 'square', v = .3, slide = 0, when = 0, dest) {
  if (!ac) return;
  const t = ac.currentTime + when, o = ac.createOscillator(), gn = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
  gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(gn); gn.connect(dest || sfxG); o.start(t); o.stop(t + d + .03);
}
function noise(d = .2, v = .3, hp = 800, when = 0, dest) {
  if (!ac) return;
  const t = ac.currentTime + when, s = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
  gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.001, t + d);
  s.connect(f); f.connect(gn); gn.connect(dest || sfxG); s.start(t, Math.random() * .5); s.stop(t + d + .03);
}
const arpUp = (fs, step = .07, type = 'square', v = .2, d = .12) => fs.forEach((f, i) => tone(f, d, type, v, 0, i * step));
const SFX = {
  blip: () => tone(520, .06, 'square', .18),
  sel: () => { tone(660, .05, 'square', .18); tone(990, .07, 'square', .16, 0, .05); },
  tick: () => tone(440, .12, 'triangle', .45),
  go: () => { tone(880, .25, 'square', .3); tone(1320, .35, 'square', .22, 0, .08); },
  shoot: () => tone(900, .12, 'sawtooth', .13, -650),
  hit: () => { noise(.18, .4, 500); tone(160, .18, 'square', .25, -100); },
  boom: () => { noise(.6, .8, 200); tone(90, .5, 'sawtooth', .4, -60); },
  coin: () => { tone(988, .07, 'square', .18); tone(1319, .14, 'square', .18, 0, .06); },
  dash: () => noise(.15, .25, 1500),
  jump: () => tone(300, .18, 'square', .18, 420),
  pass: () => tone(500, .12, 'square', .25, 300),
  power: () => arpUp([523, 659, 784, 1047], .06),
  fall: () => tone(500, .7, 'sine', .35, -420),
  win: () => arpUp([523, 659, 784, 1047, 1319], .1, 'square', .25, .22),
  lose: () => arpUp([400, 330, 262], .12, 'sawtooth', .2, .25),
  stomp: () => { tone(220, .15, 'square', .3, -120); noise(.1, .4, 300); },
  puck: () => tone(240, .06, 'triangle', .45),
  goal: () => { arpUp([392, 523, 659, 784], .08, 'square', .22, .2); noise(.3, .3, 1000); },
  bang: () => { noise(.35, .85, 300); tone(120, .3, 'sawtooth', .4, -80); },
  beep: () => tone(1000, .05, 'square', .14),
  warn: () => tone(300, .12, 'sawtooth', .12, 120),
  laser: () => { tone(1400, .3, 'sawtooth', .12, -1100); },
  crow: () => { tone(420, .15, 'sawtooth', .25, -120); tone(380, .15, 'sawtooth', .25, -120, .18); },
};
DP.sfx = n => { if (ac && soundOn && SFX[n]) SFX[n](); };

const mus = { mood: 'menu', step: 0, next: 0, root: 45, arp: [] };
const PENT = [0, 3, 5, 7, 10, 12, 15], PROG = [0, 0, -4, -2];
function newTune() { mus.arp = Array.from({ length: 16 }, () => Math.random() < .6 ? DP.rndi(0, 4) : -1); mus.root = DP.pick([43, 45, 46, 48, 50]); }
newTune();
function musicTick() {
  if (!ac || !soundOn) return;
  if (mus.mood === 'off') { mus.next = Math.max(mus.next, ac.currentTime); return; }
  const play = mus.mood === 'play', bpm = play ? 128 : 88, sd = 60 / bpm / 4;
  if (mus.next < ac.currentTime) mus.next = ac.currentTime + .05;
  while (mus.next < ac.currentTime + .12) {
    const s = mus.step % 16, bar = Math.floor(mus.step / 16) % 4, root = mus.root + PROG[bar], t = mus.next - ac.currentTime;
    const f = n => 440 * Math.pow(2, (n - 69) / 12);
    if (play) {
      if (s % 4 === 0) tone(150, .14, 'sine', .9, -110, t, musG);
      if (s === 4 || s === 12) noise(.1, .3, 1200, t, musG);
      if (s % 2 === 1) noise(.03, .12, 6000, t, musG);
      if (s % 2 === 0) tone(f(root + (s % 8 === 6 ? 12 : 0)), sd * 1.8, 'sawtooth', .22, 0, t, musG);
    }
    const a = mus.arp[s];
    if (a >= 0) tone(f(root + 24 + PENT[a]), sd * 1.5, 'square', play ? .1 : .07, 0, t, musG);
    mus.step++; mus.next += sd;
  }
}

/* ───────────── état du jeu ───────────── */
let S = 'menu', st = 0, pausedFrom = null;
let inst = null, ctx = null, result = null;
const M = { target: cfg.target, scores: [0, 0], round: 0, hist: [], bag: [], last: null, cur: null, next: null, practice: false, value: 1, wins: [[], []] };
let menuSel = 0, pickSel = 0, cnLast = 3, time = 0;
const TARGETS = [5, 10, 15, 20, 0];
const stats = { matches: 0, w: [0, 0], rounds: 0 };
try { Object.assign(stats, JSON.parse(localStorage.getItem('duelparty:stats') || '{}')); } catch (e) { /* ignoré */ }
function saveStats() { try { localStorage.setItem('duelparty:stats', JSON.stringify(stats)); } catch (e) { /* ignoré */ } }

function matchInfo() {
  if (M.practice) return 'ENTRAÎNEMENT';
  return `MANCHE ${M.round} · ${M.scores[0]} – ${M.scores[1]}` + (M.value > 1 ? ' · ×2' : '');
}
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const anyAct = () => IN[0].actP || IN[1].actP || uiOK;

function drawNext() {
  if (!M.bag.length) {
    M.bag = DP.shuffle(DP.GAMES.slice());
    if (M.last && M.bag[M.bag.length - 1] === M.last) M.bag.unshift(M.bag.pop());
  }
  const d = M.bag.pop(); M.last = d; return d;
}
function startMatch() {
  M.scores = [0, 0]; M.round = 0; M.hist = []; M.bag = []; M.practice = false; M.wins = [[], []]; M.last = null; M.next = null;
  nextRound();
}
function nextRound() {
  M.round++; M.value = M.round % 4 === 0 ? 2 : 1;
  const d = M.next || drawNext(); M.next = null; begin(d);
}
function begin(def) {
  M.cur = def; parts.length = 0; floaters.length = 0; shakeAmt = 0;
  ctx = { W, H, in: IN, t: 0, over: false, finish };
  newTune();
  inst = def.create(ctx);
  S = 'intro'; st = 0;
}
function finish(w, msg) {
  if (!ctx || ctx.over) return;
  ctx.over = true; result = { w, msg: msg || '' };
  if (!M.practice && w >= 0) { M.scores[w] += M.value; M.wins[w].push(M.cur.id); }
  if (!M.practice) { M.hist.push(w); stats.rounds++; }
  S = 'result'; st = 0;
  DP.sfx(w < 0 ? 'blip' : 'win'); DP.shake(8);
}
function afterResult() {
  if (M.practice) { S = 'pick'; st = 0; return; }
  if (M.target > 0 && Math.max(M.scores[0], M.scores[1]) >= M.target) { endMatch(); return; }
  M.next = drawNext(); S = 'score'; st = 0;
}
function endMatch() {
  S = 'win'; st = 0;
  const w = M.scores[0] === M.scores[1] ? -1 : M.scores[0] > M.scores[1] ? 0 : 1;
  stats.matches++; if (w >= 0) stats.w[w]++; saveStats();
  DP.sfx('win');
}
function pauseGame() { if (S === 'play' || S === 'intro' || S === 'count' || S === 'result' || S === 'score') { pausedFrom = S; S = 'pause'; } }
/* le menu « Projets » du site (assets/site.js) ne s'affiche que dans un menu du jeu, jamais pendant un duel */
window.__menuOpen = () => S === 'menu' || S === 'pick' || S === 'pause' || S === 'win';
function onEscape() {
  if (S === 'pause') { S = pausedFrom; }
  else if (S === 'pick' || S === 'win') { S = 'menu'; menuSel = 0; }
  else pauseGame();
}

/* ───────────── mise à jour ───────────── */
function update(dt) {
  time += dt;
  const dirUp = IN[0].upP || IN[1].upP, dirDown = IN[0].downP || IN[1].downP, dirL = IN[0].leftP || IN[1].leftP, dirR = IN[0].rightP || IN[1].rightP;
  mus.mood = S === 'menu' || S === 'pick' || S === 'win' || S === 'score' || S === 'pause' ? 'menu'
    : (M.cur && M.cur.music === 'none' && (S === 'play' || S === 'result')) ? 'off' : 'play';
  if (S === 'menu') {
    if (dirUp) { menuSel = (menuSel + 3) % 4; DP.sfx('blip'); }
    if (dirDown) { menuSel = (menuSel + 1) % 4; DP.sfx('blip'); }
    if (menuSel === 1 && (dirL || dirR)) {
      const i = TARGETS.indexOf(cfg.target); cfg.target = TARGETS[(i + (dirR ? 1 : TARGETS.length - 1)) % TARGETS.length]; M.target = cfg.target; saveCfg(); DP.sfx('blip');
    }
    if (menuSel === 3 && (dirL || dirR)) { setSound(!soundOn); DP.sfx('blip'); }
    if (anyAct()) {
      DP.sfx('sel');
      if (menuSel === 0) startMatch();
      else if (menuSel === 1) { const i = TARGETS.indexOf(cfg.target); cfg.target = TARGETS[(i + 1) % TARGETS.length]; M.target = cfg.target; saveCfg(); }
      else if (menuSel === 2) { S = 'pick'; st = 0; }
      else setSound(!soundOn);
    }
  } else if (S === 'pick') {
    const n = DP.GAMES.length;
    if (dirL) { pickSel = (pickSel + n - 1) % n; DP.sfx('blip'); }
    if (dirR) { pickSel = (pickSel + 1) % n; DP.sfx('blip'); }
    if (dirUp) { pickSel = (pickSel + n - 4) % n; DP.sfx('blip'); }
    if (dirDown) { pickSel = (pickSel + 4) % n; DP.sfx('blip'); }
    if (uiBack) { S = 'menu'; }
    if (anyAct()) { M.practice = true; M.value = 1; DP.sfx('sel'); begin(DP.GAMES[pickSel]); }
  } else if (S === 'intro') {
    st += dt;
    if (st >= 2.8 || (st > .8 && anyAct())) { S = 'count'; st = 0; cnLast = 4; }
  } else if (S === 'count') {
    st += dt;
    const n = 3 - Math.floor(st / .6);
    if (n !== cnLast && n > 0) { cnLast = n; DP.sfx('tick'); }
    if (st >= 1.8) { S = 'play'; st = 0; DP.sfx('go'); }
  } else if (S === 'play') {
    st += dt; ctx.t = st; inst.update(dt);
    if (uiBack) { /* ignoré en jeu */ }
  } else if (S === 'result') {
    st += dt; inst.update(dt * .3);
    if (st > 2.6 || (st > 1.2 && anyAct())) afterResult();
  } else if (S === 'score') {
    st += dt;
    if (st > 4.5 || (st > .9 && anyAct())) nextRound();
  } else if (S === 'win') {
    st += dt;
    if (Math.random() < .5) DP.burst(DP.rnd(100, 860), DP.rnd(-10, 120), DP.pick(['#ff5470', '#3fa9ff', '#ffd166', '#6ee7a8', '#fff']), 1, 90, 2.4, 7, 220);
    if (st > 1.2 && anyAct()) startMatch();
  } else if (S === 'pause') {
    if (uiBack) { S = M.practice ? 'pick' : 'menu'; }
  }
  updFx(dt);
  uiOK = false; uiBack = false;
}

/* ───────────── affichage : table de jeu de club, le soir ───────────── */
const WOOD = { ink: '#0d0a08', walnut: '#3a2a1f', walnutDk: '#241a11', brass: '#b8975a', brassHi: '#dcc48f', paper: '#ece4d2', mute: '#a7b1a6', felt: '#1f3f35', feltDk: '#152c25' };
const SERIF = 'Georgia,"Times New Roman",serif';
const FACE = '#2b2723'; // fond unique des jetons
const REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const motion = () => (REDUCE ? 0 : time); // animations figées si le système demande moins de mouvement
function wrap(c, s, maxW) {
  const out = []; let line = '';
  for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
// filet laiton fin (un seul trait, jamais épais)
function brassRule(x, y, w, h, a = .8, r = 0) {
  g.save(); g.globalAlpha = a; g.strokeStyle = WOOD.brass; g.lineWidth = 1; g.beginPath();
  if (r) DP.rrect(g, x + .5, y + .5, w - 1, h - 1, r); else g.rect(x + .5, y + .5, w - 1, h - 1);
  g.stroke(); g.restore();
}
function panel(x, y, w, h, r = 6) {
  g.fillStyle = 'rgba(12,18,15,.82)'; DP.rrect(g, x, y, w, h, r); g.fill();
  brassRule(x, y, w, h, .75, r);
}
// titre en empattements (adulte) ; s'utilise à la place de DP.text pour les titres
function serif(s, x, y, size, col, weight = '400', maxW) {
  g.font = `${weight} ${size}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y, maxW);
}
function drawBoard() { // feutre vert sombre, filet laiton
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, WOOD.felt); gr.addColorStop(1, WOOD.feltDk);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  brassRule(14, 14, W - 28, H - 28, .6);
}
// icônes des duels : traits fins, dessinés en unités de s
DP.glyph = (c, id, x, y, s, col = WOOD.paper) => {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
  c.lineWidth = Math.max(1.5, s * .1); c.strokeStyle = col; c.fillStyle = col;
  const line = pts => { c.beginPath(); pts.forEach(([px, py], k) => (k ? c.lineTo(px * s, py * s) : c.moveTo(px * s, py * s))); c.stroke(); };
  const ring = (px, py, rr) => { c.beginPath(); c.arc(px * s, py * s, rr * s, 0, 7); c.stroke(); };
  const dot = (px, py, rr) => { c.beginPath(); c.arc(px * s, py * s, rr * s, 0, 7); c.fill(); };
  switch (id) {
    case 'arena': ring(0, 0, .6); line([[-1, 0], [-.3, 0]]); line([[.3, 0], [1, 0]]); line([[0, -1], [0, -.3]]); line([[0, .3], [0, 1]]); dot(0, 0, .12); break;
    case 'sumo': ring(-.4, 0, .5); ring(.45, 0, .5); break;
    case 'coins': ring(0, 0, .8); ring(0, 0, .42); break;
    case 'potato': ring(-.2, .25, .6); line([[.2, -.15], [.5, -.6], [.85, -.8]]); dot(.85, -.8, .12); break;
    case 'runner': line([[-.95, .45], [.95, .45]]); line([[-.5, .45], [-.5, -.1]]); line([[.5, .45], [.5, -.1]]); dot(0, -.6, .18); break;
    case 'hockey': c.beginPath(); c.ellipse(-.2 * s, .5 * s, .7 * s, .2 * s, 0, 0, 7); c.stroke(); line([[.4, -.9], [-.05, .15]]); break;
    case 'western': c.beginPath(); c.ellipse(0, .2 * s, .9 * s, .25 * s, 0, 0, 7); c.stroke(); line([[-.5, .2], [-.4, -.6], [.4, -.6], [.5, .2]]); break;
    case 'tron': ring(.2, .2, .5); line([[-.9, .2], [-.25, .2]]); line([[-.9, -.5], [-.5, -.5], [-.5, -.85]]); break;
    case 'hill': line([[-.8, .5], [-.8, -.3], [-.4, .1], [0, -.5], [.4, .1], [.8, -.3], [.8, .5], [-.8, .5]]); break;
    case 'meteor': dot(.35, -.35, .25); line([[.2, -.2], [-.8, .8]]); line([[.05, .05], [-.45, .75]]); break;
    case 'paint': c.beginPath(); c.rect(-.8 * s, -.7 * s, 1.2 * s, .5 * s); c.stroke(); line([[.4, -.45], [.8, -.45], [.8, -.85]]); dot(-.2, .45, .12); break;
    case 'stomp': line([[-.5, -.8], [-.5, .2], [.7, .4], [.7, .7], [-.6, .7], [-.6, -.8]]); break;
    case 'maze': { const pts = []; for (let t = 0; t <= 3 * Math.PI; t += .25) { const rr = .9 * t / (3 * Math.PI); pts.push([rr * Math.cos(t), rr * Math.sin(t)]); } line(pts); break; }
    default: dot(0, 0, .4);
  }
  c.restore();
};
// un seul filet laiton en retrait sur les écrans de jeu
function woodFrame() { brassRule(10, 10, W - 20, H - 20, .45); }

const KEYS = [['Z', 'Q', 'S', 'D', 'E'], ['↑', '←', '↓', '→', 'Entrée']];
function keycap(x, y, w, h, label, col) {
  g.fillStyle = '#211c18'; DP.rrect(g, x, y, w, h, 6); g.fill();
  g.lineWidth = 1; g.strokeStyle = col; DP.rrect(g, x + .5, y + .5, w - 1, h - 1, 6); g.stroke();
  DP.text(g, label, x + w / 2, y + h / 2 + 1, label.length > 2 ? 14 : 18, WOOD.paper);
}
function drawControls(cx, y, def, i) {
  const col = DP.LIGHT[i], hasMove = def.move, hasAct = def.act, k = KEYS[i];
  const cap = 38, gap = 4, clusterW = 3 * cap + 2 * gap, actW = i ? 84 : cap;
  const total = (hasMove ? clusterW : 0) + (hasMove && hasAct ? 26 : 0) + (hasAct ? actW : 0);
  let x = cx - total / 2;
  DP.text(g, DP.NAME[i] === 'J1' ? 'JOUEUR 1' : 'JOUEUR 2', cx, y - 38, 16, col, 'center', '700');
  if (hasMove) {
    keycap(x + cap + gap, y, cap, cap, k[0], col);
    keycap(x, y + cap + gap, cap, cap, k[1], col); keycap(x + cap + gap, y + cap + gap, cap, cap, k[2], col); keycap(x + 2 * (cap + gap), y + cap + gap, cap, cap, k[3], col);
    DP.text(g, def.move, cx, y + 2 * cap + 22, 14, WOOD.mute, 'center', '600');
    x += clusterW + 26;
  }
  if (hasAct) {
    keycap(x, y + cap + gap, actW, cap, k[4], col);
    DP.text(g, `${k[4]} : ${def.act}`, cx, y + 2 * cap + (hasMove ? 44 : 22), 14, WOOD.mute, 'center', '600');
  }
}

function drawMenu() {
  drawBoard();
  serif('Tête-à-tête', W / 2, 150, 72, WOOD.paper, '400', 640);
  g.save(); g.globalAlpha = .8; g.strokeStyle = WOOD.brass; g.lineWidth = 1; g.beginPath();
  g.moveTo(W / 2 - 90, 196.5); g.lineTo(W / 2 + 90, 196.5); g.stroke(); g.restore();
  DP.text(g, `${DP.GAMES.length} duels · 2 joueurs · 1 clavier`, W / 2, 226, 16, WOOD.mute, 'center', '600');
  // les deux pions, de part et d'autre du titre
  DP.blob(g, 150, 152, 34, 0, 0);
  DP.blob(g, 810, 152, 34, 1, Math.PI);
  const items = ['Jouer', `Victoire à :   ‹  ${cfg.target ? cfg.target + ' points' : 'sans limite'}  ›`, 'Choisir un duel', `Son :   ‹  ${soundOn ? 'activé' : 'coupé'}  ›`];
  items.forEach((t, i) => {
    const y = 288 + i * 44, sel = i === menuSel;
    if (sel) panel(300, y - 18, 360, 36, 6);
    DP.text(g, t, W / 2, y, 18, sel ? WOOD.paper : WOOD.mute, 'center', sel ? '700' : '600');
  });
  const tot = stats.matches ? `Victoires : J1 ${stats.w[0]} – ${stats.w[1]} J2  ·  ${stats.matches} matchs joués` : 'Haut / bas pour choisir · touche d\'action pour valider';
  DP.text(g, tot, W / 2, 476, 14, WOOD.mute, 'center', '600');
  DP.text(g, 'J1 : Z Q S D + E', 300, 506, 14, DP.LIGHT[0], 'center', '700');
  DP.text(g, 'J2 : ← ↑ ↓ → + Entrée', 660, 506, 14, DP.LIGHT[1], 'center', '700');
  DP.text(g, 'M : son · F : plein écran · Échap : pause', W / 2, 530, 14, WOOD.mute, 'center', '600');
}
function drawPick() {
  drawBoard();
  serif('Choisir un duel', W / 2, 40, 30, WOOD.paper, '400');
  brassRule(380, 60, 200, 1, .8);
  const cols = 6, pitch = 150, R = 44;
  DP.GAMES.forEach((d, k) => {
    // 6 par rangée : 6, 6, puis le 13e seul, centré
    const row = Math.floor(k / cols), inRow = Math.min(cols, DP.GAMES.length - row * cols), col = k - row * cols;
    const x = W / 2 + (col - (inRow - 1) / 2) * pitch, y = 112 + row * 122, sel = k === pickSel;
    g.fillStyle = sel ? '#3a3029' : FACE; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    g.lineWidth = 1; g.strokeStyle = WOOD.brass; g.globalAlpha = sel ? 1 : .6; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke();
    g.globalAlpha = .3; g.beginPath(); g.arc(x, y, R - 7, 0, 7); g.stroke(); g.globalAlpha = 1;
    DP.glyph(g, d.id, x, y, R * .42, sel ? WOOD.brassHi : WOOD.brass);
    if (sel) { g.lineWidth = 2; g.strokeStyle = WOOD.brassHi; g.beginPath(); g.arc(x, y, R + 5, 0, 7); g.stroke(); }
    DP.text(g, d.name, x, y + R + 18, 14, sel ? WOOD.paper : WOOD.mute, 'center', sel ? '700' : '600', 150);
  });
  const d = DP.GAMES[pickSel];
  panel(70, 446, 820, 72, 8);
  g.font = `600 16px ${FONT}`;
  wrap(g, d.desc, 780).forEach((l, i, a) => DP.text(g, l, W / 2, 482 + (i - (a.length - 1) / 2) * 22, 16, WOOD.paper, 'center', '600'));
  DP.text(g, 'Flèches / ZQSD : choisir · touche d\'action : jouer · Retour arrière : menu', W / 2, 532, 14, WOOD.mute, 'center', '600');
}
function drawIntro() {
  inst.draw(g);
  g.fillStyle = 'rgba(12,20,16,.9)'; g.fillRect(0, 0, W, H);
  const e = easeOut(st / .4), d = M.cur;
  g.save(); g.globalAlpha = e; g.translate(0, (1 - e) * 30);
  DP.text(g, M.practice ? 'ENTRAÎNEMENT' : `MANCHE ${M.round}`, W / 2, 60, 16, WOOD.mute, 'center', '700');
  if (M.value > 1 && !M.practice) {
    panel(W / 2 - 110, 80, 220, 30, 15);
    DP.text(g, 'MANCHE DOUBLE  ×2', W / 2, 95, 14, WOOD.brassHi, 'center', '700');
  }
  g.fillStyle = FACE; g.beginPath(); g.arc(W / 2, 170, 46, 0, 7); g.fill();
  g.lineWidth = 1; g.strokeStyle = WOOD.brass; g.beginPath(); g.arc(W / 2, 170, 46, 0, 7); g.stroke();
  DP.glyph(g, d.id, W / 2, 170, 24, WOOD.brassHi);
  DP.blob(g, 130, 230, 30, 0, 0);
  DP.blob(g, 830, 230, 30, 1, Math.PI);
  serif(d.name, W / 2, 246, 40, WOOD.paper, '400', 760);
  g.font = `600 16px ${FONT}`;
  wrap(g, d.desc, 720).forEach((l, i) => DP.text(g, l, W / 2, 290 + i * 24, 16, WOOD.mute, 'center', '600'));
  drawControls(255, 372, d, 0); drawControls(705, 372, d, 1);
  DP.text(g, 'Touche d\'action : passer', W / 2, 518, 14, WOOD.mute, 'center', '600');
  g.restore();
}
function drawCount() {
  inst.draw(g);
  g.fillStyle = 'rgba(12,20,16,.6)'; g.fillRect(0, 0, W, H);
  const n = 3 - Math.floor(st / .6), p = (st % .6) / .6;
  g.save(); g.translate(W / 2, H / 2); const s = 1.1 - .1 * easeOut(p * 2); g.scale(s, s); g.globalAlpha = 1 - p * .5;
  g.lineWidth = 1; g.strokeStyle = WOOD.brass; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.stroke();
  serif('' + clamp(n, 1, 3), 0, 8, 150, WOOD.brassHi, '400');
  g.restore();
}
function drawResult() {
  inst.draw(g);
  const e = easeOut(st / .35), w = result.w;
  g.fillStyle = `rgba(12,20,16,${.85 * e})`; g.fillRect(0, 150, W, 250);
  g.save(); g.globalAlpha = e; g.strokeStyle = WOOD.brass; g.lineWidth = 1; g.beginPath();
  g.moveTo(120, 150.5); g.lineTo(840, 150.5); g.moveTo(120, 399.5); g.lineTo(840, 399.5); g.stroke(); g.restore();
  g.save(); g.translate(0, 0); g.globalAlpha = e;
  serif(w < 0 ? 'Égalité' : `${DP.NAME[w]} gagne`, W / 2, 262, 64, w < 0 ? WOOD.brassHi : DP.LIGHT[w], '400');
  if (result.msg) DP.text(g, result.msg, W / 2, 322, 18, WOOD.mute, 'center', '600');
  if (w >= 0 && !M.practice) DP.text(g, `+${M.value} point${M.value > 1 ? 's' : ''}`, W / 2, 356, 18, WOOD.brassHi, 'center', '700');
  g.restore();
}
function drawScore() {
  drawBoard();
  serif(`Après ${M.round} manche${M.round > 1 ? 's' : ''}`, W / 2, 40, 22, WOOD.mute, '400');
  for (let i = 0; i < 2; i++) {
    const cx = i ? 730 : 230;
    DP.blob(g, cx, 130, 34, i, i ? Math.PI : 0, { sy: 1 + Math.sin(motion() * 3 + i) * .01 });
    serif('' + M.scores[i], cx, 224, 80, WOOD.paper, '400');
    // boulier : une bille par point (20 au plus), sur une tige laiton
    g.strokeStyle = WOOD.brass; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 160, 272.5); g.lineTo(cx + 160, 272.5); g.stroke();
    for (let k = 0; k < Math.min(M.scores[i], 20); k++) {
      g.fillStyle = DP.COL[i]; g.beginPath(); g.arc(cx - 152 + k * 16, 272, 6, 0, 7); g.fill();
    }
    if (M.target > 0) {
      const f = clamp(M.scores[i] / M.target, 0, 1);
      g.fillStyle = 'rgba(236,228,210,.12)'; g.fillRect(cx - 150, 304, 300, 4);
      g.fillStyle = DP.LIGHT[i]; g.fillRect(cx - 150, 304, 300 * f, 4);
      DP.text(g, `objectif ${M.target}`, cx, 328, 14, WOOD.mute, 'center', '600');
    }
  }
  serif('contre', W / 2, 200, 22, WOOD.mute, '400');
  const hs = M.hist.slice(-16), x0 = W / 2 - hs.length * 10;
  hs.forEach((w, k) => { g.fillStyle = w < 0 ? WOOD.mute : DP.COL[w]; g.beginPath(); g.arc(x0 + k * 20 + 10, 378, 5, 0, 7); g.fill(); });
  if (M.next) {
    panel(250, 404, 460, 84, 8);
    DP.text(g, 'PROCHAIN DUEL', W / 2, 422, 14, WOOD.mute, 'center', '700');
    DP.glyph(g, M.next.id, W / 2 - 170, 458, 16, WOOD.brassHi);
    DP.text(g, M.next.name, W / 2 + 14, 458, 24, WOOD.paper, 'center', '700', 340);
    if ((M.round + 1) % 4 === 0) DP.text(g, 'manche double ×2', W / 2, 478, 14, WOOD.brassHi, 'center', '700');
  }
  if (REDUCE || Math.floor(time * 2) % 2 === 0) DP.text(g, 'Touche d\'action pour continuer', W / 2, 516, 14, WOOD.mute, 'center', '600');
}
function drawWin() {
  drawBoard();
  const w = M.scores[0] === M.scores[1] ? -1 : M.scores[0] > M.scores[1] ? 0 : 1;
  serif(w < 0 ? 'Match nul' : `${DP.NAME[w]} remporte le match`, W / 2, 84, 40, WOOD.paper, '400', 800);
  serif(`${M.scores[0]} – ${M.scores[1]}`, W / 2, 180, 80, WOOD.brassHi, '400');
  // podium sobre : le gagnant monte d'une marche ; égalité = même hauteur
  const best = [0, 1].map(i => { const c = {}; M.wins[i].forEach(id => c[id] = (c[id] || 0) + 1); const e = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; const d = e && DP.GAMES.find(x => x.id === e[0]); return d ? `${d.name} (${e[1]})` : '—'; });
  for (let i = 0; i < 2; i++) {
    const cx = i ? 720 : 240, top = w < 0 ? 318 : (w === i ? 280 : 330), hgt = 430 - top;
    const pg = g.createLinearGradient(0, top, 0, 430); pg.addColorStop(0, WOOD.walnut); pg.addColorStop(1, WOOD.walnutDk);
    g.fillStyle = pg; DP.rrect(g, cx - 135, top, 270, hgt, 4); g.fill();
    brassRule(cx - 135, top, 270, hgt, .8, 4);
    serif(w < 0 ? 'ex æquo' : (w === i ? '1er' : '2e'), cx, top + 26, 22, WOOD.brassHi, '400');
    DP.text(g, `Duel favori ${DP.NAME[i]} : ${best[i]}`, cx, top + hgt - 18, 14, WOOD.paper, 'center', '600', 250);
    DP.blob(g, cx, top - 34, 34, i, i ? Math.PI : 0);
  }
  DP.text(g, `${M.round} manche${M.round > 1 ? 's' : ''} jouée${M.round > 1 ? 's' : ''}  ·  total des matchs : J1 ${stats.w[0]} – ${stats.w[1]} J2`, W / 2, 462, 15, WOOD.mute, 'center', '600');
  if (REDUCE || Math.floor(time * 2) % 2 === 0) DP.text(g, 'Touche d\'action : revanche', W / 2, 494, 22, WOOD.paper, 'center', '700');
  DP.text(g, 'Échap : menu', W / 2, 520, 14, WOOD.mute, 'center', '600');
}
function drawPause() {
  g.fillStyle = 'rgba(10,16,13,.78)'; g.fillRect(0, 0, W, H);
  panel(250, 130, 460, 250, 8);
  serif('Pause', W / 2, 196, 56, WOOD.paper, '400');
  DP.text(g, 'Échap ou P : continuer', W / 2, 268, 18, WOOD.paper, 'center', '700');
  DP.text(g, 'Retour arrière : quitter la partie', W / 2, 306, 16, WOOD.mute, 'center', '600');
  DP.text(g, `M : son ${soundOn ? 'activé' : 'coupé'}  ·  F : plein écran`, W / 2, 344, 14, WOOD.mute, 'center', '600');
}
function draw() {
  g.setTransform(SC, 0, 0, SC, 0, 0);
  g.clearRect(0, 0, W, H);
  g.save();
  if (shakeAmt > 0.3 && S !== 'pause') g.translate((Math.random() - .5) * shakeAmt, (Math.random() - .5) * shakeAmt);
  const base = S === 'pause' ? pausedFrom : S;
  if (base === 'menu') drawMenu();
  else if (base === 'pick') drawPick();
  else if (base === 'intro') drawIntro();
  else if (base === 'count') drawCount();
  else if (base === 'play') {
    inst.draw(g); woodFrame();
    if (S === 'play' && st < .6) { g.globalAlpha = 1 - st / .6; DP.text(g, 'GO !', W / 2, H / 2, 120, WOOD.paper, 'center', '700'); g.globalAlpha = 1; }
  } else if (base === 'result') drawResult();
  else if (base === 'score') drawScore();
  else if (base === 'win') drawWin();
  drawFx();
  g.restore();
  if (S === 'pause') drawPause();
}

/* ───────────── boucle ───────────── */
let last = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(.033, (ts - last) / 1000 || .016); last = ts;
  pollInput(dt);
  if (S !== 'pause') update(dt); else { uiOK = false; if (uiBack) { S = M.practice ? 'pick' : 'menu'; } uiBack = false; }
  draw(); musicTick();
}
DP.start = () => {
  const mp = location.search.match(/[?&]points=(\d+)/); if (mp) M.target = +mp[1];
  const m = location.search.match(/[?&]game=([a-z0-9-]+)/);
  if (m) { const k = DP.GAMES.findIndex(d => d.id === m[1]); if (k >= 0) { pickSel = k; M.practice = true; begin(DP.GAMES[k]); } }
  if (/[?&]quick/.test(location.search) && inst) { S = 'play'; st = 0; }
  requestAnimationFrame(frame);
};
DP._dbg = () => ({ S, st, scores: M.scores, result, round: M.round });
cv.tabIndex = 0;
})();
