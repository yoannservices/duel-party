/* ═══════════════════════════════════════════════════════════
   DUEL PARTY — moteur : entrées, sons, musique, menus, enchaînement des manches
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
  COL: ['#ff5470', '#3fa9ff'], DARK: ['#8e2036', '#1a5f9e'], LIGHT: ['#ffa3b4', '#a6d8ff'], NAME: ['J1', 'J2'],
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
DP.floor = (c, c1 = '#10162e', c2 = '#182046', grid = 'rgba(255,255,255,.035)') => {
  const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  c.strokeStyle = grid; c.lineWidth = 1; c.beginPath();
  for (let x = 0; x <= W; x += 40) { c.moveTo(x + .5, 0); c.lineTo(x + .5, H); }
  for (let y = 0; y <= H; y += 40) { c.moveTo(0, y + .5); c.lineTo(W, y + .5); }
  c.stroke();
};
DP.blob = (c, x, y, r, i, ang = 0, o = {}) => {
  c.save(); c.translate(x, y);
  if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, r * .88, r * .9, r * .3, 0, 0, 7); c.fill();
  const gr = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.1);
  gr.addColorStop(0, DP.LIGHT[i]); gr.addColorStop(1, DP.COL[i]);
  c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.lineWidth = Math.max(2, r * .09); c.strokeStyle = DP.DARK[i]; c.stroke();
  const ex = Math.cos(ang), ey = Math.sin(ang);
  for (const s of [-1, 1]) {
    const px = s * r * .34 + ex * r * .1, py = -r * .1 + ey * r * .08;
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(px, py, r * .24, r * .3, 0, 0, 7); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(px + ex * r * .1, py + ey * r * .13, r * .12, 0, 7); c.fill();
  }
  c.restore();
};
DP.tag = (c, x, y, i) => { DP.text(c, DP.NAME[i], x, y, 13, DP.COL[i], 'center', '900'); };
DP.hud = (c, l, r, center, sub) => {
  c.fillStyle = 'rgba(8,10,24,.78)'; c.fillRect(0, 0, W, 54);
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 54, W, 1);
  for (let i = 0; i < 2; i++) {
    const x = i ? W - 58 : 14;
    c.fillStyle = DP.COL[i]; DP.rrect(c, x, 10, 44, 34, 9); c.fill();
    DP.text(c, DP.NAME[i], x + 22, 27, 18, '#fff', 'center', '900');
    DP.text(c, i ? r : l, i ? W - 68 : 68, 27, 26, '#fff', i ? 'right' : 'left');
  }
  if (center !== undefined && center !== null) DP.text(c, '' + center, W / 2, 21, 28, '#fff');
  DP.text(c, sub || matchInfo(), W / 2, 43, 12, '#8d9bc4', 'center', '700');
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

/* ───────────── affichage ───────────── */
function wrap(c, s, maxW) {
  const out = []; let line = '';
  for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
function keycap(x, y, w, h, label, col) {
  g.fillStyle = '#1b2344'; DP.rrect(g, x, y, w, h, 7); g.fill();
  g.lineWidth = 2; g.strokeStyle = col; g.stroke();
  DP.text(g, label, x + w / 2, y + h / 2 + 1, label.length > 2 ? 14 : 19, '#fff');
}
const KEYS = [['Z', 'Q', 'S', 'D', 'E'], ['↑', '←', '↓', '→', 'Entrée']];
function drawControls(cx, y, def, i) {
  const col = DP.COL[i], hasMove = def.move, hasAct = def.act, k = KEYS[i];
  const cap = 38, gap = 4, clusterW = 3 * cap + 2 * gap, actW = i ? 84 : cap;
  const total = (hasMove ? clusterW : 0) + (hasMove && hasAct ? 26 : 0) + (hasAct ? actW : 0);
  let x = cx - total / 2;
  DP.text(g, DP.NAME[i] === 'J1' ? 'JOUEUR 1' : 'JOUEUR 2', cx, y - 38, 20, col, 'center', '900');
  if (hasMove) {
    keycap(x + cap + gap, y, cap, cap, k[0], col);
    keycap(x, y + cap + gap, cap, cap, k[1], col); keycap(x + cap + gap, y + cap + gap, cap, cap, k[2], col); keycap(x + 2 * (cap + gap), y + cap + gap, cap, cap, k[3], col);
    DP.text(g, def.move, cx, y + 2 * cap + 22, 15, '#aab8dc', 'center', '700');
    x += clusterW + 26;
  }
  if (hasAct) {
    keycap(x, y + cap + gap, actW, cap, k[4], col);
    DP.text(g, `${k[4]} : ${def.act}`, cx, y + 2 * cap + (hasMove ? 44 : 22), 15, '#aab8dc', 'center', '700');
  }
}
function drawMenuBg() {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1020'); gr.addColorStop(1, '#1a1442');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,140,255,.08)'; g.lineWidth = 1; g.beginPath();
  const o = (time * 20) % 40;
  for (let x = -40; x < W + 40; x += 40) { g.moveTo(x + o, 0); g.lineTo(x + o - 120, H); }
  for (let y = 0; y < H; y += 40) { g.moveTo(0, y + o); g.lineTo(W, y + o); }
  g.stroke();
}
function drawMenu() {
  drawMenuBg();
  for (let k = 0; k < 8; k++) {
    const i = k % 2, x = 80 + k * 115 + Math.sin(time * .8 + k) * 20, y = 90 + Math.cos(time * 1.1 + k * 1.7) * 28 + (k % 3) * 8;
    DP.blob(g, x, y, 22 + (k % 3) * 4, i, Math.sin(time + k) * .6 + (i ? Math.PI : 0), { alpha: .9 });
  }
  g.save(); g.shadowColor = 'rgba(255,84,112,.7)'; g.shadowBlur = 30;
  const tg = g.createLinearGradient(220, 0, 740, 0); tg.addColorStop(0, DP.COL[0]); tg.addColorStop(1, DP.COL[1]);
  g.font = `900 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tg; g.fillText('DUEL PARTY', W / 2, 165); g.restore();
  DP.text(g, `${DP.GAMES.length} duels qui s'enchaînent · 2 joueurs · 1 clavier`, W / 2, 222, 20, '#c8d2f5', 'center', '700');
  const items = ['▶  Lancer le match', `Victoire à :   ◀  ${cfg.target ? cfg.target + ' points' : 'sans limite'}  ▶`, 'Choisir un duel', `Son :   ◀  ${soundOn ? 'OUI' : 'NON'}  ▶`];
  items.forEach((t, i) => {
    const y = 285 + i * 50, sel = i === menuSel;
    if (sel) { g.fillStyle = 'rgba(255,255,255,.12)'; DP.rrect(g, 290, y - 21, 380, 42, 12); g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffd166'; g.stroke(); }
    DP.text(g, t, W / 2, y + 1, sel ? 25 : 22, sel ? '#fff' : '#9aa7d0');
  });
  g.fillStyle = 'rgba(0,0,0,.35)'; DP.rrect(g, 90, 456, 780, 40, 12); g.fill();
  DP.text(g, 'J1 :  Z Q S D  +  E', 270, 477, 18, DP.COL[0], 'center', '900');
  DP.text(g, 'J2 :  ← ↑ ↓ →  +  Entrée', 690, 477, 18, DP.COL[1], 'center', '900');
  const tot = stats.matches ? `Victoires : J1 ${stats.w[0]} – ${stats.w[1]} J2  ·  ${stats.matches} matchs joués` : 'Haut / bas pour choisir · touche d\'action pour valider';
  DP.text(g, tot, W / 2, 514, 13, '#8d9bc4', 'center', '700');
  DP.text(g, 'M : son · F : plein écran · Échap : pause', W / 2, 531, 11, '#5f6c93', 'center', '700');
}
function drawPick() {
  drawMenuBg();
  DP.text(g, 'CHOISIR UN DUEL', W / 2, 44, 36, '#fff');
  const cw = 214, ch = 78, gx = 14, x0 = (W - (4 * cw + 3 * gx)) / 2, y0 = 84;
  DP.GAMES.forEach((d, k) => {
    const x = x0 + (k % 4) * (cw + gx), y = y0 + Math.floor(k / 4) * (ch + 12), sel = k === pickSel;
    g.fillStyle = sel ? 'rgba(255,209,102,.18)' : 'rgba(255,255,255,.06)'; DP.rrect(g, x, y, cw, ch, 12); g.fill();
    g.lineWidth = sel ? 3 : 1; g.strokeStyle = sel ? '#ffd166' : 'rgba(255,255,255,.14)'; g.stroke();
    DP.text(g, d.icon, x + 34, y + ch / 2 + 2, 34);
    DP.text(g, d.name, x + 64, y + ch / 2, 19, sel ? '#fff' : '#b5c0e6', 'left', '800', cw - 72);
  });
  const d = DP.GAMES[pickSel];
  g.fillStyle = 'rgba(0,0,0,.4)'; DP.rrect(g, 70, 452, 820, 70, 14); g.fill();
  g.font = `700 17px ${FONT}`;
  wrap(g, d.desc, 780).forEach((l, i, a) => DP.text(g, l, W / 2, 487 + (i - (a.length - 1) / 2) * 22, 17, '#dfe6ff', 'center', '700'));
  DP.text(g, 'Flèches / ZQSD : choisir · touche d\'action : jouer · Retour arrière : menu', W / 2, 532, 12, '#6f7ca6', 'center', '700');
}
function drawIntro() {
  inst.draw(g);
  g.fillStyle = 'rgba(8,10,24,.82)'; g.fillRect(0, 0, W, H);
  const e = easeOut(st / .4), d = M.cur;
  g.save(); g.globalAlpha = e; g.translate(0, (1 - e) * 36);
  DP.text(g, M.practice ? 'ENTRAÎNEMENT' : `MANCHE ${M.round}`, W / 2, 62, 20, '#8d9bc4');
  if (M.value > 1 && !M.practice) {
    g.fillStyle = '#ffd166'; DP.rrect(g, W / 2 - 110, 82, 220, 30, 15); g.fill();
    DP.text(g, 'MANCHE DOUBLE  ×2', W / 2, 98, 17, '#2b2000', 'center', '900');
  }
  DP.text(g, d.icon, W / 2, 160, 66);
  DP.text(g, d.name.toUpperCase(), W / 2, 228, 54, '#fff');
  g.font = `700 20px ${FONT}`;
  wrap(g, d.desc, 720).forEach((l, i) => DP.text(g, l, W / 2, 275 + i * 26, 20, '#c8d2f5', 'center', '700'));
  drawControls(255, 372, d, 0); drawControls(705, 372, d, 1);
  DP.text(g, 'Touche d\'action : passer', W / 2, 518, 14, '#6f7ca6', 'center', '700');
  g.restore();
}
function drawCount() {
  inst.draw(g);
  g.fillStyle = 'rgba(8,10,24,.45)'; g.fillRect(0, 0, W, H);
  const n = 3 - Math.floor(st / .6), p = (st % .6) / .6;
  g.save(); g.translate(W / 2, H / 2); const s = 1.5 - .5 * easeOut(p * 2); g.scale(s, s); g.globalAlpha = 1 - p * .6;
  DP.text(g, '' + clamp(n, 1, 3), 0, 0, 170, '#fff', 'center', '900');
  g.restore();
}
function drawResult() {
  inst.draw(g);
  const e = easeOut(st / .35), w = result.w;
  g.fillStyle = `rgba(8,10,24,${.62 * e})`; g.fillRect(0, 150, W, 250);
  g.save(); g.translate(W / 2, 255); g.scale(.6 + .4 * e, .6 + .4 * e); g.globalAlpha = e;
  const col = w < 0 ? '#ffd166' : DP.COL[w];
  g.shadowColor = col; g.shadowBlur = 24;
  DP.text(g, w < 0 ? 'ÉGALITÉ' : `${DP.NAME[w]} GAGNE !`, 0, 0, 78, col, 'center', '900');
  g.shadowBlur = 0;
  if (result.msg) DP.text(g, result.msg, 0, 64, 24, '#e4eaff', 'center', '700');
  if (w >= 0 && !M.practice) DP.text(g, `+${M.value} point${M.value > 1 ? 's' : ''}`, 0, 105, 24, '#ffd166', 'center', '900');
  g.restore();
}
function drawScore() {
  drawMenuBg();
  DP.text(g, `APRÈS ${M.round} MANCHE${M.round > 1 ? 'S' : ''}`, W / 2, 46, 24, '#8d9bc4');
  for (let i = 0; i < 2; i++) {
    const cx = i ? 730 : 230;
    DP.blob(g, cx, 150, 44, i, i ? Math.PI : 0, { sy: 1 + Math.sin(time * 5 + i) * .03 });
    DP.text(g, '' + M.scores[i], cx, 262, 100, DP.COL[i], 'center', '900');
    if (M.target > 0) {
      const bw = 300, bx = cx - bw / 2;
      g.fillStyle = 'rgba(255,255,255,.1)'; DP.rrect(g, bx, 328, bw, 18, 9); g.fill();
      const f = clamp(M.scores[i] / M.target, 0, 1);
      if (f > 0) { g.fillStyle = DP.COL[i]; DP.rrect(g, bx, 328, Math.max(18, bw * f), 18, 9); g.fill(); }
      DP.text(g, `objectif ${M.target}`, cx, 364, 13, '#7d8ab3', 'center', '700');
    }
  }
  DP.text(g, 'VS', W / 2, 190, 44, '#5f6c93', 'center', '900');
  const hs = M.hist.slice(-16), x0 = W / 2 - hs.length * 13;
  hs.forEach((w, k) => { g.fillStyle = w < 0 ? '#5f6c93' : DP.COL[w]; g.beginPath(); g.arc(x0 + k * 26 + 13, 292, 8, 0, 7); g.fill(); });
  if (M.next) {
    g.fillStyle = 'rgba(0,0,0,.4)'; DP.rrect(g, 250, 400, 460, 84, 16); g.fill();
    DP.text(g, 'PROCHAIN DUEL', W / 2, 420, 14, '#8d9bc4', 'center', '900');
    DP.text(g, `${M.next.icon}  ${M.next.name}`, W / 2, 454, 32, '#fff');
    if ((M.round + 1) % 4 === 0) DP.text(g, 'manche double ×2 !', W / 2, 500, 16, '#ffd166', 'center', '900');
  }
  if (Math.floor(time * 2) % 2 === 0) DP.text(g, 'Touche d\'action pour continuer', W / 2, 520, 13, '#6f7ca6', 'center', '700');
}
function drawWin() {
  drawMenuBg();
  const w = M.scores[0] === M.scores[1] ? -1 : M.scores[0] > M.scores[1] ? 0 : 1;
  const col = w < 0 ? '#ffd166' : DP.COL[w];
  g.save(); g.shadowColor = col; g.shadowBlur = 30;
  DP.text(g, w < 0 ? 'MATCH NUL' : `${DP.NAME[w]} REMPORTE LE MATCH !`, W / 2, 90, 58, col, 'center', '900'); g.restore();
  DP.text(g, `${M.scores[0]}  –  ${M.scores[1]}`, W / 2, 180, 90, '#fff', 'center', '900');
  if (w >= 0) DP.blob(g, W / 2, 285, 40 + Math.sin(time * 6) * 3, w, w ? Math.PI : 0);
  const best = [0, 1].map(i => { const c = {}; M.wins[i].forEach(id => c[id] = (c[id] || 0) + 1); const e = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; const d = e && DP.GAMES.find(x => x.id === e[0]); return d ? `${d.icon} ${d.name} (${e[1]})` : '—'; });
  DP.text(g, `Duel favori J1 : ${best[0]}`, 250, 360, 16, DP.COL[0], 'center', '800');
  DP.text(g, `Duel favori J2 : ${best[1]}`, 710, 360, 16, DP.COL[1], 'center', '800');
  DP.text(g, `${M.round} manche${M.round > 1 ? 's' : ''} jouée${M.round > 1 ? 's' : ''}  ·  total des matchs : J1 ${stats.w[0]} – ${stats.w[1]} J2`, W / 2, 410, 16, '#8d9bc4', 'center', '700');
  if (Math.floor(time * 2) % 2 === 0) DP.text(g, 'Touche d\'action : REVANCHE', W / 2, 470, 24, '#fff');
  DP.text(g, 'Échap : menu', W / 2, 510, 14, '#6f7ca6', 'center', '700');
}
function drawPause() {
  g.fillStyle = 'rgba(8,10,24,.75)'; g.fillRect(0, 0, W, H);
  DP.text(g, 'PAUSE', W / 2, 200, 80, '#fff', 'center', '900');
  DP.text(g, 'Échap ou P : reprendre', W / 2, 290, 24, '#c8d2f5');
  DP.text(g, 'Retour arrière : quitter la partie', W / 2, 330, 20, '#8d9bc4', 'center', '700');
  DP.text(g, `M : son ${soundOn ? 'activé' : 'coupé'}  ·  F : plein écran`, W / 2, 370, 16, '#6f7ca6', 'center', '700');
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
    inst.draw(g);
    if (S === 'play' && st < .6) { g.globalAlpha = 1 - st / .6; DP.text(g, 'GO !', W / 2, H / 2, 140, '#fff', 'center', '900'); g.globalAlpha = 1; }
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
