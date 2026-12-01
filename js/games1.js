/* ═══ DUELS 1/3 : Arène · Sumo · Pièces · Patate chaude ═══ */
(() => {
'use strict';
const { W, H, COL, clamp, rnd, rndi, dist } = DP;

/* ───────────── ARÈNE ───────────── */
DP.reg({
  id: 'arena', name: 'Arène', icon: '🔫', move: 'Bouger / viser', act: 'Tirer (maintenu = viser fixe)',
  desc: 'Tire sur ton rival : les balles rebondissent une fois. Ramasse les bonus ! 3 vies, et la tempête referme l\'arène.',
  create(ctx) {
    const F = { x: 30, y: 70, w: 900, h: 450 }, cx = 480, cy = 295;
    const walls = [];
    for (let k = 0, tries = 0; k < 2 && tries < 40; tries++) {
      const w = rndi(36, 100), h = rndi(36, 110), x = rndi(190, 420), y = rndi(110, 280);
      const r = { x, y, w, h };
      if (walls.some(o => o.x < x + w + 30 && o.x + o.w + 30 > x && o.y < y + h + 30 && o.y + o.h + 30 > y)) continue;
      if (x + w > 450) continue;
      const mx = W - x - w, my = 2 * cy - y - h;
      walls.push(r, { x: mx, y, w, h }, { x, y: my, w, h }, { x: mx, y: my, w, h }); k++;
    }
    const P = [0, 1].map(i => ({ i, x: i ? 870 : 90, y: cy, r: 15, hp: 3, ang: i ? Math.PI : 0, cd: 0, shield: 0, triple: 0, speedT: 0, inv: 0, kx: 0, ky: 0, storm: 0 }));
    const bullets = [], pows = [];
    let t = 0, pt = 4, over = false;
    const spawnPow = () => {
      for (let k = 0; k < 20; k++) {
        const o = { x: rnd(F.x + 60, F.x + F.w - 60), y: rnd(F.y + 50, F.y + F.h - 50), r: 12 };
        if (!walls.some(w => DP.pushOutRect({ x: o.x, y: o.y, r: 24 }, w))) { o.type = DP.pick(['T', 'S', 'F', 'H']); pows.push(o); return; }
      }
    };
    const shoot = (p, a) => { bullets.push({ x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, vx: Math.cos(a) * 440, vy: Math.sin(a) * 440, o: p.i, b: 1, life: 3 }); };
    const zone = () => { const m = t > 30 ? Math.min(190, (t - 30) * 11) : 0; return { x: F.x + m, y: F.y + m * .55, w: F.w - 2 * m, h: F.h - 2 * m * .55, m }; };
    return {
      update(dt) {
        if (ctx.over) return;
        t += dt; const Z = zone();
        for (const p of P) {
          const I = ctx.in[p.i]; p.cd -= dt; p.inv -= dt; p.triple -= dt; p.speedT -= dt;
          const sp = p.speedT > 0 ? 270 : 200;
          if ((I.x || I.y) && !I.act) p.ang = Math.atan2(I.y, I.x);
          const l = Math.hypot(I.x, I.y) || 1;
          p.x += (I.x / l * sp + p.kx) * dt; p.y += (I.y / l * sp + p.ky) * dt;
          p.kx *= Math.exp(-6 * dt); p.ky *= Math.exp(-6 * dt);
          p.x = clamp(p.x, F.x + p.r, F.x + F.w - p.r); p.y = clamp(p.y, F.y + p.r, F.y + F.h - p.r);
          for (const w of walls) DP.pushOutRect(p, w);
          if (I.act && p.cd <= 0) {
            if (p.triple > 0) { shoot(p, p.ang - .26); shoot(p, p.ang); shoot(p, p.ang + .26); p.cd = .5; } else { shoot(p, p.ang); p.cd = .36; }
            DP.sfx('shoot');
          }
          if (p.x < Z.x || p.x > Z.x + Z.w || p.y < Z.y || p.y > Z.y + Z.h) {
            p.storm += dt; if (p.storm > .9) { p.storm = 0; p.hp--; DP.sfx('hit'); DP.shake(5); DP.burst(p.x, p.y, '#ff3366', 10, 150, .4); }
          } else p.storm = 0;
        }
        for (let b = bullets.length - 1; b >= 0; b--) {
          const u = bullets[b]; u.x += u.vx * dt; u.y += u.vy * dt; u.life -= dt;
          let dead = u.life <= 0;
          const bounce = (nx, ny) => { const d = u.vx * nx + u.vy * ny; u.vx -= 2 * d * nx; u.vy -= 2 * d * ny; u.b--; if (u.b < 0) dead = true; DP.burst(u.x, u.y, '#fff', 4, 90, .25, 3); };
          if (u.x < F.x + 4) { u.x = F.x + 4; bounce(1, 0); } else if (u.x > F.x + F.w - 4) { u.x = F.x + F.w - 4; bounce(-1, 0); }
          if (u.y < F.y + 4) { u.y = F.y + 4; bounce(0, 1); } else if (u.y > F.y + F.h - 4) { u.y = F.y + F.h - 4; bounce(0, -1); }
          const o = { x: u.x, y: u.y, r: 4 };
          for (const w of walls) { const n = DP.pushOutRect(o, w); if (n) { u.x = o.x; u.y = o.y; bounce(n.nx, n.ny); break; } }
          for (const p of P) {
            if (dead || p.i === u.o || p.inv > 0 || p.hp <= 0 || dist(u.x, u.y, p.x, p.y) > p.r + 5) continue;
            dead = true; const a = Math.atan2(u.vy, u.vx);
            if (p.shield > 0) { p.shield = 0; p.inv = .4; DP.burst(p.x, p.y, '#7de3ff', 14, 200, .4); DP.sfx('blip'); }
            else { p.hp--; p.inv = .9; p.kx = Math.cos(a) * 320; p.ky = Math.sin(a) * 320; DP.burst(p.x, p.y, COL[p.i], 16, 230, .5); DP.shake(7); DP.sfx('hit'); }
          }
          if (dead) bullets.splice(b, 1);
        }
        pt -= dt; if (pt <= 0 && pows.length < 2) { spawnPow(); pt = rnd(4.5, 7); } else if (pt <= 0) pt = 2;
        for (let k = pows.length - 1; k >= 0; k--) for (const p of P) {
          if (p.hp <= 0 || !pows[k] || dist(p.x, p.y, pows[k].x, pows[k].y) > p.r + 13) continue;
          const ty = pows[k].type; pows.splice(k, 1); DP.sfx('power');
          DP.burst(p.x, p.y, '#ffd166', 14, 200, .5);
          if (ty === 'T') { p.triple = 8; DP.floater(p.x, p.y - 24, 'TRIPLE !', '#ffd166'); }
          else if (ty === 'S') { p.shield = 1; DP.floater(p.x, p.y - 24, 'BOUCLIER', '#7de3ff'); }
          else if (ty === 'F') { p.speedT = 8; DP.floater(p.x, p.y - 24, 'VITESSE', '#6ee7a8'); }
          else { p.hp = Math.min(3, p.hp + 1); DP.floater(p.x, p.y - 24, '+1 ♥', '#ff7a93'); }
          break;
        }
        if (!over) {
          const d0 = P[0].hp <= 0, d1 = P[1].hp <= 0;
          if (d0 || d1) { over = true; DP.sfx('boom'); const dd = d0 ? P[0] : P[1]; DP.burst(dd.x, dd.y, COL[dd.i], 40, 380, .9, 6); ctx.finish(d0 && d1 ? -1 : d0 ? 1 : 0, d0 && d1 ? 'Double K.O.' : 'K.O. !'); }
        }
      },
      draw(g) {
        DP.floor(g, '#121a2e', '#1d2542');
        const Z = zone();
        g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(F.x, F.y, F.w, F.h);
        g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.strokeRect(F.x, F.y, F.w, F.h);
        for (const w of walls) {
          g.fillStyle = '#394a78'; g.fillRect(w.x, w.y, w.w, w.h);
          g.fillStyle = '#5873b8'; g.fillRect(w.x, w.y, w.w, 6);
          g.strokeStyle = '#1b2748'; g.lineWidth = 2; g.strokeRect(w.x, w.y, w.w, w.h);
        }
        for (const o of pows) {
          const c = { T: '#ffd166', S: '#7de3ff', F: '#6ee7a8', H: '#ff7a93' }[o.type];
          g.save(); g.translate(o.x, o.y + Math.sin(t * 4 + o.x) * 2); g.shadowColor = c; g.shadowBlur = 14;
          g.fillStyle = c; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.restore();
          DP.text(g, o.type === 'H' ? '♥' : o.type, o.x, o.y + 1, 14, '#222', 'center', '900');
        }
        for (const u of bullets) { g.save(); g.shadowColor = COL[u.o]; g.shadowBlur = 12; g.fillStyle = '#fff'; g.beginPath(); g.arc(u.x, u.y, 4.5, 0, 7); g.fill(); g.fillStyle = COL[u.o]; g.beginPath(); g.arc(u.x, u.y, 3, 0, 7); g.fill(); g.restore(); }
        for (const p of P) {
          if (p.hp <= 0) continue;
          g.save(); g.translate(p.x, p.y);
          if (p.inv > 0 && Math.floor(t * 20) % 2) g.globalAlpha = .4;
          g.rotate(p.ang); g.fillStyle = DP.DARK[p.i]; g.fillRect(4, -5, 24, 10); g.fillStyle = '#fff'; g.fillRect(24, -5, 4, 10);
          g.rotate(-p.ang);
          g.fillStyle = COL[p.i]; g.strokeStyle = DP.DARK[p.i]; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, p.r, 0, 7); g.fill(); g.stroke();
          g.fillStyle = DP.LIGHT[p.i]; g.beginPath(); g.arc(-4, -4, 5, 0, 7); g.fill();
          if (p.shield > 0) { g.strokeStyle = '#7de3ff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, p.r + 6, 0, 7); g.stroke(); }
          if (p.triple > 0) DP.text(g, '×3', 0, -p.r - 10, 12, '#ffd166', 'center', '900');
          g.restore();
        }
        if (Z.m > 0) {
          g.fillStyle = 'rgba(255,40,90,.28)';
          g.fillRect(F.x, F.y, F.w, Z.y - F.y); g.fillRect(F.x, Z.y + Z.h, F.w, F.y + F.h - Z.y - Z.h);
          g.fillRect(F.x, Z.y, Z.x - F.x, Z.h); g.fillRect(Z.x + Z.w, Z.y, F.x + F.w - Z.x - Z.w, Z.h);
          g.strokeStyle = '#ff3366'; g.lineWidth = 3; g.strokeRect(Z.x, Z.y, Z.w, Z.h);
        }
        const hearts = n => '♥'.repeat(Math.max(0, n)) + '♡'.repeat(3 - Math.max(0, n));
        DP.hud(g, hearts(P[0].hp), hearts(P[1].hp), t > 30 ? '⚠ TEMPÊTE' : '');
      },
    };
  },
});

/* ───────────── SUMO ───────────── */
DP.reg({
  id: 'sumo', name: 'Sumo', icon: '🥋', move: 'Se déplacer', act: 'Charge (poussée)',
  desc: 'Pousse ton rival hors de la plateforme ! Elle rétrécit avec le temps. Parfois, le sol est glissant…',
  create(ctx) {
    const cx = 480, cy = 305; let R = 220, t = 0;
    const ice = Math.random() < .4;
    const B = [DP.body(cx - 110, cy, 26, 0), DP.body(cx + 110, cy, 26, 1)];
    return {
      update(dt) {
        t += dt; if (t > 5) R = Math.max(100, R - (t > 25 ? 16 : 8) * dt);
        for (const b of B) {
          if (b.fall) { b.fall += dt; b.x += b.vx * dt; b.y += b.vy * dt; continue; }
          b.m = b.dashT > 0 ? 1.9 : 1;
          DP.stepBody(b, ctx.in[b.i], dt, { acc: ice ? 1100 : 1500, fr: ice ? .75 : 2.8, max: 250, dash: 650, dashCd: 1.2 });
        }
        if (!B[0].fall && !B[1].fall && DP.bodyBump(B[0], B[1], 1.0)) {
          DP.sfx('hit'); DP.shake(5); DP.burst((B[0].x + B[1].x) / 2, (B[0].y + B[1].y) / 2, '#fff', 10, 200, .35);
        }
        for (const b of B) if (!b.fall && dist(b.x, b.y, cx, cy) > R + 6) { b.fall = .001; DP.sfx('fall'); }
        if (!ctx.over) {
          const f0 = B[0].fall > .9, f1 = B[1].fall > .9;
          if (f0 || f1) ctx.finish(f0 && f1 ? -1 : f0 ? 1 : 0, 'Éjecté !');
        }
      },
      draw(g) {
        const gr = g.createRadialGradient(cx, cy, 50, cx, cy, 520); gr.addColorStop(0, '#2a1b4d'); gr.addColorStop(1, '#07040f');
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${.15 + (i % 5) * .08})`; g.fillRect((i * 97) % W, (i * 61 + 30) % H, 2, 2); }
        g.save(); g.shadowColor = ice ? '#7de3ff' : '#ff8a3d'; g.shadowBlur = 40;
        const pg = g.createRadialGradient(cx - 40, cy - 40, 20, cx, cy, R);
        pg.addColorStop(0, ice ? '#d9f4ff' : '#c7b9a0'); pg.addColorStop(1, ice ? '#7cc4e6' : '#8a7a63');
        g.fillStyle = pg; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.restore();
        g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3;
        for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(cx, cy, R * k / 4, 0, 7); g.stroke(); }
        g.strokeStyle = ice ? '#fff' : '#5c4d36'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
        if (t > 4 && t < 6) DP.text(g, 'La plateforme rétrécit !', W / 2, 100, 22, '#ffd166');
        for (const b of B) {
          const s = b.fall ? Math.max(.05, 1 - b.fall * 1.1) : 1;
          DP.blob(g, b.x, b.y, b.r * s, b.i, b.face, { alpha: b.fall ? s : 1 });
          if (!b.fall) {
            DP.tag(g, b.x, b.y - b.r - 12, b.i);
            if (b.dashCd > 0) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(b.x - 18, b.y + b.r + 8, 36, 5); g.fillStyle = '#fff'; g.fillRect(b.x - 18, b.y + b.r + 8, 36 * (1 - b.dashCd / 1.2), 5); }
          }
        }
        DP.hud(g, B[0].dashCd <= 0 ? '⚡ prêt' : '…', B[1].dashCd <= 0 ? '⚡ prêt' : '…', ice ? 'SUMO SUR GLACE' : 'SUMO');
      },
    };
  },
});

/* ───────────── CHASSE AUX PIÈCES ───────────── */
DP.reg({
  id: 'coins', name: 'Chasse aux pièces', icon: '🪙', move: 'Se déplacer', act: 'Sprint',
  desc: 'Ramasse un max de pièces en 40 secondes. La pièce dorée vaut 5 ! Évite les mines : elles te font perdre 3 pièces.',
  create(ctx) {
    const F = { x: 30, y: 70, w: 900, h: 450 };
    const P = [0, 1].map(i => Object.assign(DP.body(i ? 800 : 160, 295, 18, i), { score: 0, stun: 0 }));
    const coins = [], mines = [];
    let t = 0, goldT = 6, combo = [0, 0], sudden = false;
    const addCoin = (x, y, gold) => coins.push({ x, y, gold, r: gold ? 14 : 10, v: gold ? 5 : 1, ph: Math.random() * 6 });
    const randPos = () => ({ x: rnd(F.x + 40, F.x + F.w - 40), y: rnd(F.y + 40, F.y + F.h - 40) });
    for (let i = 0; i < 9; i++) { const p = randPos(); addCoin(p.x, p.y, false); }
    const newMine = m => { const a = rnd(0, 6.28), s = rnd(80, 130); m.x = rnd(F.x + 200, F.x + F.w - 200); m.y = rnd(F.y + 60, F.y + F.h - 60); m.vx = Math.cos(a) * s; m.vy = Math.sin(a) * s; m.r = 15; return m; };
    for (let i = 0; i < 3; i++) mines.push(newMine({}));
    return {
      update(dt) {
        if (ctx.over) return;
        t += dt;
        for (const p of P) {
          p.stun -= dt; combo[p.i] -= dt;
          if (p.stun > 0) { p.vx *= .9; p.vy *= .9; p.x += p.vx * dt; p.y += p.vy * dt; }
          else DP.stepBody(p, ctx.in[p.i], dt, { acc: 2600, fr: 7, max: 240, dash: 420, dashCd: 1.4 });
          p.x = clamp(p.x, F.x + p.r, F.x + F.w - p.r); p.y = clamp(p.y, F.y + p.r, F.y + F.h - p.r);
          for (let k = coins.length - 1; k >= 0; k--) {
            const c = coins[k]; if (dist(p.x, p.y, c.x, c.y) < p.r + c.r) {
              coins.splice(k, 1); p.score += c.v; combo[p.i] = 1;
              DP.sfx(c.gold ? 'power' : 'coin'); DP.burst(c.x, c.y, '#ffd166', c.gold ? 18 : 7, 150, .4);
              DP.floater(c.x, c.y - 8, '+' + c.v, c.gold ? '#fff2a8' : '#ffd166', c.gold ? 34 : 22);
            }
          }
          for (const m of mines) if (p.stun <= 0 && dist(p.x, p.y, m.x, m.y) < p.r + m.r) {
            const lost = Math.min(3, p.score); p.score -= lost; p.stun = .8;
            const a = Math.atan2(p.y - m.y, p.x - m.x); p.vx = Math.cos(a) * 380; p.vy = Math.sin(a) * 380;
            for (let k = 0; k < lost; k++) addCoin(clamp(p.x + rnd(-40, 40), F.x + 20, F.x + F.w - 20), clamp(p.y + rnd(-40, 40), F.y + 20, F.y + F.h - 20), false);
            DP.sfx('boom'); DP.shake(9); DP.burst(m.x, m.y, '#ff6b3d', 26, 320, .7, 5);
            if (lost) DP.floater(p.x, p.y - 28, '-' + lost, '#ff5470', 30);
            newMine(m);
          }
        }
        DP.bodyBump(P[0], P[1], .5);
        for (const m of mines) {
          m.x += m.vx * dt; m.y += m.vy * dt;
          if (m.x < F.x + m.r || m.x > F.x + F.w - m.r) { m.vx *= -1; m.x = clamp(m.x, F.x + m.r, F.x + F.w - m.r); }
          if (m.y < F.y + m.r || m.y > F.y + F.h - m.r) { m.vy *= -1; m.y = clamp(m.y, F.y + m.r, F.y + F.h - m.r); }
        }
        goldT -= dt; if (goldT <= 0) { const p = randPos(); addCoin(p.x, p.y, true); goldT = rnd(6, 9); DP.sfx('blip'); }
        while (coins.length < 9) { const p = randPos(); addCoin(p.x, p.y, false); }
        if (!sudden && t >= 40 && !ctx.over) {
          if (P[0].score !== P[1].score) ctx.finish(DP.cmp(P[0].score, P[1].score), `${P[0].score} – ${P[1].score}`);
          else { sudden = true; DP.floater(W / 2, 200, 'MORT SUBITE !', '#ffd166', 44); }
        }
        if (sudden && !ctx.over) {
          if (P[0].score !== P[1].score) ctx.finish(DP.cmp(P[0].score, P[1].score), `${P[0].score} – ${P[1].score}`);
          else if (t > 55) ctx.finish(-1, 'Égalité parfaite');
        }
      },
      draw(g) {
        DP.floor(g, '#1a2a2a', '#223a36');
        for (let y = 0; y < 12; y++) for (let x = 0; x < 23; x++) if ((x + y) % 2) { g.fillStyle = 'rgba(255,255,255,.025)'; g.fillRect(F.x + x * 40, F.y + y * 40, 40, 40); }
        g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.strokeRect(F.x, F.y, F.w, F.h);
        for (const c of coins) {
          const w = Math.abs(Math.cos(t * 4 + c.ph));
          g.save(); g.translate(c.x, c.y); g.shadowColor = c.gold ? '#fff2a8' : '#ffd166'; g.shadowBlur = c.gold ? 22 : 10;
          g.fillStyle = c.gold ? '#fff2a8' : '#ffc233'; g.strokeStyle = c.gold ? '#ff9d00' : '#b8860b'; g.lineWidth = 2.5;
          g.beginPath(); g.ellipse(0, 0, Math.max(2, c.r * w), c.r, 0, 0, 7); g.fill(); g.stroke(); g.restore();
        }
        for (const m of mines) {
          g.save(); g.translate(m.x, m.y); g.rotate(t * 2);
          const pulse = .5 + .5 * Math.sin(t * 8);
          g.fillStyle = '#2b2b3a'; g.strokeStyle = '#111'; g.lineWidth = 2;
          for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillRect(m.r - 3, -3, 9, 6); g.restore(); }
          g.beginPath(); g.arc(0, 0, m.r, 0, 7); g.fill(); g.stroke();
          g.fillStyle = `rgba(255,60,60,${.4 + pulse * .6})`; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.restore();
        }
        for (const p of P) {
          DP.blob(g, p.x, p.y, p.r, p.i, p.face, { alpha: p.stun > 0 && Math.floor(t * 16) % 2 ? .4 : 1 });
          DP.tag(g, p.x, p.y - p.r - 11, p.i);
          if (p.stun > 0) DP.text(g, '✦ ✦', p.x, p.y - p.r - 24, 14, '#ffd166');
        }
        DP.hud(g, '' + P[0].score, '' + P[1].score, sudden ? 'MORT SUBITE' : Math.max(0, Math.ceil(40 - t)));
      },
    };
  },
});

/* ───────────── PATATE CHAUDE ───────────── */
DP.reg({
  id: 'potato', name: 'Patate chaude', icon: '💣', move: 'Courir', act: 'Sprint',
  desc: 'Une bombe à retardement passe de main en main : touche ton rival pour la lui refiler ! Celui qui la tient quand elle explose perd.',
  create(ctx) {
    const walls = [{ x: 220, y: 170, w: 50, h: 50 }, { x: 690, y: 170, w: 50, h: 50 }, { x: 220, y: 370, w: 50, h: 50 }, { x: 690, y: 370, w: 50, h: 50 }, { x: 450, y: 270, w: 60, h: 50 }];
    const F = { x: 30, y: 70, w: 900, h: 450 };
    const B = [DP.body(150, 295, 20, 0), DP.body(810, 295, 20, 1)];
    let holder = Math.random() < .5 ? 0 : 1, fuse = rnd(17, 26), t = 0, passCd = 1.2, beep = 0, boomed = false;
    return {
      update(dt) {
        t += dt; passCd -= dt;
        if (!boomed) for (const b of B) {
          DP.stepBody(b, ctx.in[b.i], dt, { acc: 2600, fr: 6, max: b.i === holder ? 228 : 246, dash: 520, dashCd: 1.8 });
          b.x = clamp(b.x, F.x + b.r, F.x + F.w - b.r); b.y = clamp(b.y, F.y + b.r, F.y + F.h - b.r);
          for (const w of walls) DP.pushOutRect(b, w);
        }
        if (!boomed && dist(B[0].x, B[0].y, B[1].x, B[1].y) < B[0].r + B[1].r + 2 && passCd <= 0) {
          holder = 1 - holder; passCd = 1.1; DP.sfx('pass'); DP.shake(5);
          const m = B[holder]; DP.burst(m.x, m.y, '#ffd166', 14, 220, .4);
          const a = Math.atan2(B[1].y - B[0].y, B[1].x - B[0].x);
          B[0].vx -= Math.cos(a) * 260; B[0].vy -= Math.sin(a) * 260; B[1].vx += Math.cos(a) * 260; B[1].vy += Math.sin(a) * 260;
        }
        const left = fuse - t;
        beep -= dt; if (beep <= 0 && !boomed) { DP.sfx('beep'); beep = clamp(left / 14, .09, .9); }
        if (left <= 0 && !boomed) {
          boomed = true; const h = B[holder]; DP.sfx('boom'); DP.shake(18);
          DP.burst(h.x, h.y, '#ff9d3d', 60, 460, 1, 7); DP.burst(h.x, h.y, '#ffd166', 30, 300, .8, 5);
          ctx.finish(1 - holder, `${DP.NAME[holder]} a explosé !`);
        }
      },
      draw(g) {
        DP.floor(g, '#2a1a1f', '#3a2229');
        g.strokeStyle = '#d9a441'; g.lineWidth = 6; g.setLineDash([22, 22]); g.strokeRect(F.x, F.y, F.w, F.h); g.setLineDash([]);
        for (const w of walls) { g.fillStyle = '#5c3d45'; g.fillRect(w.x, w.y, w.w, w.h); g.fillStyle = '#8a5b66'; g.fillRect(w.x, w.y, w.w, 6); g.strokeStyle = '#2d1a20'; g.lineWidth = 2; g.strokeRect(w.x, w.y, w.w, w.h); }
        const left = fuse - t, urgency = clamp(1 - left / 12, 0, 1);
        for (const b of B) {
          if (boomed && b.i === holder) continue;
          DP.blob(g, b.x, b.y, b.r, b.i, b.face);
          DP.tag(g, b.x, b.y - b.r - 11, b.i);
          if (b.i === holder) {
            const bx = b.x, by = b.y - b.r - 34, s = 1 + Math.sin(t * (6 + urgency * 22)) * (.06 + urgency * .12);
            g.save(); g.translate(bx, by); g.scale(s, s);
            g.fillStyle = `rgb(${Math.round(30 + urgency * 200)},${Math.round(30 + urgency * 20)},40)`; g.strokeStyle = '#000'; g.lineWidth = 2;
            g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.stroke();
            g.strokeStyle = '#c9a76a'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, -12); g.quadraticCurveTo(14, -22, 8, -26); g.stroke();
            if (Math.floor(t * 12) % 2) { g.fillStyle = '#ffd166'; g.beginPath(); g.arc(8, -27, 4, 0, 7); g.fill(); }
            g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(-5, -5, 4, 0, 7); g.fill();
            g.restore();
          }
        }
        DP.hud(g, holder === 0 ? '💣 BOMBE' : '', holder === 1 ? '💣 BOMBE' : '', 'PATATE CHAUDE');
      },
    };
  },
});
})();
