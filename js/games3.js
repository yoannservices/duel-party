/* ═══ DUELS 3/3 : Roi de la colline · Météores · Peinture · Saute-tête · Labyrinthe ═══ */
(() => {
'use strict';
const { W, H, COL, clamp, rnd, rndi, dist } = DP;

/* ───────────── ROI DE LA COLLINE ───────────── */
DP.reg({
  id: 'hill', name: 'Roi de la colline', icon: '👑', move: 'Se déplacer', act: 'Charge (poussée)',
  desc: 'Reste seul dans la zone pour marquer des points : à deux dedans, personne ne gagne ! La zone change de place, pousse ton rival dehors. 100 points ou le plus de points en 60 s.',
  create(ctx) {
    const F = { x: 30, y: 70, w: 900, h: 450 };
    const B = [DP.body(150, 295, 24, 0), DP.body(810, 295, 24, 1)];
    const dx = rndi(120, 230), dy = rnd(-130, 130) | 0;
    const bumpers = [{ x: 480 + dx, y: 295 + dy, r: 34, m: 1e5, vx: 0, vy: 0 }, { x: 480 - dx, y: 295 - dy, r: 34, m: 1e5, vx: 0, vy: 0 }];
    const zone = { x: 480, y: 295, r: 78 }, nxt = { x: 480, y: 295 };
    const pickPos = () => ({ x: rnd(F.x + 130, F.x + F.w - 130), y: rnd(F.y + 120, F.y + F.h - 120) });
    let zt = 0, t = 0, announced = false, ctrl = -1, sudden = false; const s = [0, 0];
    const endNow = () => { ctx.finish(DP.cmp(Math.floor(s[0]), Math.floor(s[1])), `${Math.floor(s[0])} – ${Math.floor(s[1])}`); };
    return {
      update(dt) {
        if (ctx.over) return;
        t += dt; zt += dt;
        if (!announced && zt > 7) { announced = true; Object.assign(nxt, pickPos()); DP.sfx('warn'); }
        if (zt > 9) { zt = 0; announced = false; zone.x = nxt.x; zone.y = nxt.y; DP.sfx('power'); DP.burst(zone.x, zone.y, '#fff', 24, 300, .6, 5); }
        for (const b of B) {
          DP.stepBody(b, ctx.in[b.i], dt, { acc: 1500, fr: 2.3, max: 232, dash: 600, dashCd: 1.3 }); b.m = b.dashT > 0 ? 1.8 : 1;
          if (b.x < F.x + b.r) { b.x = F.x + b.r; b.vx = Math.abs(b.vx) * .7; } if (b.x > F.x + F.w - b.r) { b.x = F.x + F.w - b.r; b.vx = -Math.abs(b.vx) * .7; }
          if (b.y < F.y + b.r) { b.y = F.y + b.r; b.vy = Math.abs(b.vy) * .7; } if (b.y > F.y + F.h - b.r) { b.y = F.y + F.h - b.r; b.vy = -Math.abs(b.vy) * .7; }
          for (const k of bumpers) { k.vx = k.vy = 0; if (DP.bodyBump(b, k, 1.15)) { DP.sfx('puck'); DP.burst(k.x, k.y, '#ffd166', 4, 150, .25, 3); } }
        }
        if (DP.bodyBump(B[0], B[1], 1.0)) { DP.sfx('hit'); DP.shake(5); DP.burst((B[0].x + B[1].x) / 2, (B[0].y + B[1].y) / 2, '#fff', 8, 200, .3); }
        const inn = B.map(b => dist(b.x, b.y, zone.x, zone.y) < zone.r);
        ctrl = inn[0] && !inn[1] ? 0 : inn[1] && !inn[0] ? 1 : inn[0] && inn[1] ? -2 : -1;
        if (ctrl >= 0) s[ctrl] += dt * 10;
        if (!ctx.over) {
          if (s[0] >= 100 || s[1] >= 100) endNow();
          else if (t >= 60) { if (Math.floor(s[0]) !== Math.floor(s[1])) endNow(); else if (!sudden) { sudden = true; DP.floater(480, 200, 'MORT SUBITE !', '#ffd166', 44); } }
          else if (sudden && Math.floor(s[0]) !== Math.floor(s[1])) endNow();
        }
      },
      draw(g) {
        DP.floor(g, '#1b2230', '#262e44');
        g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.strokeRect(F.x, F.y, F.w, F.h);
        const zc = ctrl >= 0 ? COL[ctrl] : ctrl === -2 ? '#ffd166' : '#ffffff';
        g.save(); g.shadowColor = zc; g.shadowBlur = 26; g.fillStyle = zc; g.globalAlpha = .18; g.beginPath(); g.arc(zone.x, zone.y, zone.r, 0, 7); g.fill();
        g.globalAlpha = 1; g.strokeStyle = zc; g.lineWidth = 5; g.beginPath(); g.arc(zone.x, zone.y, zone.r, 0, 7); g.stroke(); g.restore();
        DP.text(g, '👑', zone.x, zone.y, 38);
        if (announced) { g.strokeStyle = 'rgba(255,255,255,' + (.4 + .4 * Math.sin(t * 12)) + ')'; g.lineWidth = 4; g.setLineDash([10, 10]); g.beginPath(); g.arc(nxt.x, nxt.y, zone.r, 0, 7); g.stroke(); g.setLineDash([]); }
        for (const k of bumpers) { g.save(); g.shadowColor = '#ffd166'; g.shadowBlur = 14; g.fillStyle = '#4b3b7a'; g.strokeStyle = '#ffd166'; g.lineWidth = 4; g.beginPath(); g.arc(k.x, k.y, k.r, 0, 7); g.fill(); g.stroke(); g.restore(); g.fillStyle = '#6a56a8'; g.beginPath(); g.arc(k.x - 6, k.y - 6, k.r - 16, 0, 7); g.fill(); }
        for (const b of B) { DP.blob(g, b.x, b.y, b.r, b.i, b.face); DP.tag(g, b.x, b.y - b.r - 11, b.i); }
        for (let i = 0; i < 2; i++) { const bx = i ? W - 260 : 100; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(bx, 58, 160, 7); g.fillStyle = COL[i]; g.fillRect(bx, 58, 160 * clamp(s[i] / 100, 0, 1), 7); }
        DP.hud(g, '' + Math.floor(s[0]), '' + Math.floor(s[1]), sudden ? 'MORT SUBITE' : Math.max(0, Math.ceil(60 - t)));
      },
    };
  },
});

/* ───────────── PLUIE DE MÉTÉORES ───────────── */
DP.reg({
  id: 'meteor', name: 'Pluie de météores', icon: '☄️', move: 'Esquiver', act: 'Dash (invincible)',
  desc: 'Survis plus longtemps que ton rival : météores, lasers et scies tournantes. Ramasse les boucliers bleus. Le dash te rend invincible un court instant.',
  create(ctx) {
    const F = { x: 30, y: 70, w: 900, h: 450 };
    const B = [DP.body(300, 295, 16, 0), DP.body(660, 295, 16, 1)]; B.forEach(b => { b.alive = true; b.shield = 0; b.inv = 0; });
    const mets = [], lasers = [], saws = [], orbs = [];
    let t = 0, mT = 1.2, lT = 6, sT = 10, oT = 9, wT = 0;
    const rpos = () => ({ x: rnd(F.x + 40, F.x + F.w - 40), y: rnd(F.y + 40, F.y + F.h - 40) });
    const hit = (b, x, y) => {
      if (!b.alive || b.inv > 0 || b.dashT > 0) return;
      if (b.shield > 0) { b.shield = 0; b.inv = 1; DP.burst(b.x, b.y, '#7de3ff', 18, 260, .5); DP.sfx('blip'); return; }
      b.alive = false; DP.burst(b.x, b.y, COL[b.i], 40, 380, .9, 6); DP.sfx('boom'); DP.shake(12);
    };
    return {
      update(dt) {
        if (ctx.over) { for (const m of mets) m.t += dt * 0; return; }
        t += dt;
        for (const b of B) {
          if (!b.alive) continue; b.inv -= dt;
          DP.stepBody(b, ctx.in[b.i], dt, { acc: 2800, fr: 7, max: 255, dash: 430, dashCd: 1.5 });
          b.x = clamp(b.x, F.x + b.r, F.x + F.w - b.r); b.y = clamp(b.y, F.y + b.r, F.y + F.h - b.r);
          for (let k = orbs.length - 1; k >= 0; k--) if (dist(b.x, b.y, orbs[k].x, orbs[k].y) < b.r + 14) { orbs.splice(k, 1); b.shield = 1; DP.sfx('power'); DP.floater(b.x, b.y - 26, 'BOUCLIER', '#7de3ff'); }
        }
        mT -= dt; if (mT <= 0) {
          mT = Math.max(.28, 1.05 - t * .012);
          const al = B.filter(b => b.alive), tg = al.length && Math.random() < .5 ? DP.pick(al) : null;
          const p = tg ? { x: clamp(tg.x + rnd(-30, 30), F.x + 20, F.x + F.w - 20), y: clamp(tg.y + rnd(-30, 30), F.y + 20, F.y + F.h - 20) } : rpos();
          mets.push({ x: p.x, y: p.y, t: 0, delay: .95, r: 50, boom: false, bt: 0 });
        }
        lT -= dt; if (lT <= 0) { lT = Math.max(2.6, 5 - t * .03); const h = Math.random() < .5; lasers.push({ h, p: h ? rnd(F.y + 30, F.y + F.h - 30) : rnd(F.x + 30, F.x + F.w - 30), t: 0, warn: 1.1, act: .45 }); DP.sfx('warn'); }
        sT -= dt; if (sT <= 0) { sT = rnd(6, 9); if (saws.length < 4) { const side = rndi(0, 3), a = rnd(.3, 1.2); const sp = 170; const s = { r: 16, life: 10, rot: 0 }; if (side === 0) { s.x = F.x + 10; s.y = rnd(F.y + 60, F.y + F.h - 60); s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp * (Math.random() < .5 ? 1 : -1); } else if (side === 1) { s.x = F.x + F.w - 10; s.y = rnd(F.y + 60, F.y + F.h - 60); s.vx = -Math.cos(a) * sp; s.vy = Math.sin(a) * sp * (Math.random() < .5 ? 1 : -1); } else if (side === 2) { s.y = F.y + 10; s.x = rnd(F.x + 60, F.x + F.w - 60); s.vy = Math.cos(a) * sp; s.vx = Math.sin(a) * sp * (Math.random() < .5 ? 1 : -1); } else { s.y = F.y + F.h - 10; s.x = rnd(F.x + 60, F.x + F.w - 60); s.vy = -Math.cos(a) * sp; s.vx = Math.sin(a) * sp * (Math.random() < .5 ? 1 : -1); } saws.push(s); } }
        oT -= dt; if (oT <= 0) { oT = rnd(8, 12); if (orbs.length < 1) orbs.push(rpos()); }
        for (let k = mets.length - 1; k >= 0; k--) {
          const m = mets[k]; m.t += dt;
          if (!m.boom && m.t >= m.delay) { m.boom = true; DP.sfx('hit'); DP.shake(3); DP.burst(m.x, m.y, '#ff9d3d', 22, 300, .6, 5); for (const b of B) if (dist(b.x, b.y, m.x, m.y) < b.r + m.r) hit(b); }
          if (m.boom) { m.bt += dt; if (m.bt > .3) mets.splice(k, 1); }
        }
        for (let k = lasers.length - 1; k >= 0; k--) {
          const l = lasers[k]; l.t += dt;
          if (l.t >= l.warn && !l.fired) { l.fired = true; DP.sfx('laser'); DP.shake(4); }
          if (l.t >= l.warn && l.t < l.warn + l.act) for (const b of B) if (Math.abs((l.h ? b.y : b.x) - l.p) < b.r + 8) hit(b);
          if (l.t > l.warn + l.act) lasers.splice(k, 1);
        }
        for (let k = saws.length - 1; k >= 0; k--) {
          const s = saws[k]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; s.rot += dt * 10;
          if (s.x < F.x + s.r || s.x > F.x + F.w - s.r) { s.vx *= -1; s.x = clamp(s.x, F.x + s.r, F.x + F.w - s.r); }
          if (s.y < F.y + s.r || s.y > F.y + F.h - s.r) { s.vy *= -1; s.y = clamp(s.y, F.y + s.r, F.y + F.h - s.r); }
          for (const b of B) if (dist(b.x, b.y, s.x, s.y) < b.r + s.r - 2) hit(b);
          if (s.life <= 0) saws.splice(k, 1);
        }
        wT += dt;
        if (!ctx.over && (!B[0].alive || !B[1].alive)) ctx.finish(!B[0].alive && !B[1].alive ? -1 : !B[0].alive ? 1 : 0, `Survivant : ${Math.floor(t)} s`);
      },
      draw(g) {
        DP.floor(g, '#160f1f', '#241530');
        g.strokeStyle = '#ff5470'; g.lineWidth = 4; g.strokeRect(F.x, F.y, F.w, F.h);
        for (const o of orbs) { g.save(); g.shadowColor = '#7de3ff'; g.shadowBlur = 18; g.fillStyle = '#7de3ff'; g.beginPath(); g.arc(o.x, o.y + Math.sin(t * 5) * 3, 14, 0, 7); g.fill(); g.restore(); DP.text(g, '🛡', o.x, o.y + 1, 16); }
        for (const m of mets) {
          if (!m.boom) { const p = m.t / m.delay; g.strokeStyle = 'rgba(255,60,80,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 7); g.stroke(); g.fillStyle = `rgba(255,60,80,${.1 + .3 * p})`; g.beginPath(); g.arc(m.x, m.y, m.r * p, 0, 7); g.fill(); g.fillStyle = '#ff9d3d'; g.beginPath(); g.arc(m.x, m.y - (1 - p) * 220, 12, 0, 7); g.fill(); }
          else { g.globalAlpha = 1 - m.bt / .3; g.fillStyle = '#ffd166'; g.beginPath(); g.arc(m.x, m.y, m.r * (1 + m.bt), 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(m.x, m.y, m.r * .5, 0, 7); g.fill(); g.globalAlpha = 1; }
        }
        for (const l of lasers) {
          const on = l.t >= l.warn; g.save();
          if (!on) { g.strokeStyle = `rgba(255,60,80,${.3 + .5 * Math.abs(Math.sin(l.t * 14))})`; g.lineWidth = 3; g.setLineDash([12, 10]); }
          else { g.strokeStyle = '#fff'; g.lineWidth = 16; g.shadowColor = '#ff2d55'; g.shadowBlur = 26; }
          g.beginPath(); if (l.h) { g.moveTo(F.x, l.p); g.lineTo(F.x + F.w, l.p); } else { g.moveTo(l.p, F.y); g.lineTo(l.p, F.y + F.h); } g.stroke(); g.restore();
        }
        for (const s of saws) {
          g.save(); g.translate(s.x, s.y); g.rotate(s.rot); g.fillStyle = '#cfd6e4'; g.strokeStyle = '#586075'; g.lineWidth = 2; g.beginPath();
          for (let k = 0; k < 16; k++) { const r = k % 2 ? s.r - 5 : s.r + 3, a = k * Math.PI / 8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#586075'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.restore();
        }
        for (const b of B) {
          if (!b.alive) continue;
          DP.blob(g, b.x, b.y, b.r, b.i, b.face, { alpha: b.dashT > 0 ? .45 : (b.inv > 0 && Math.floor(t * 18) % 2 ? .5 : 1) });
          if (b.shield > 0) { g.strokeStyle = '#7de3ff'; g.lineWidth = 3; g.beginPath(); g.arc(b.x, b.y, b.r + 6, 0, 7); g.stroke(); }
          DP.tag(g, b.x, b.y - b.r - 11, b.i);
        }
        DP.hud(g, B[0].shield ? '🛡' : '', B[1].shield ? '🛡' : '', Math.floor(t) + ' s');
      },
    };
  },
});

/* ───────────── GUERRE DE PEINTURE ───────────── */
DP.reg({
  id: 'paint', name: 'Guerre de peinture', icon: '🎨', move: 'Peindre en bougeant', act: 'Bombe de peinture',
  desc: 'Recouvre le plus de sol possible avec ta couleur en 35 secondes ! Repeins par-dessus ton rival. La bombe de peinture arrose une grande zone (recharge 4 s).',
  create(ctx) {
    const CS = 22, COLS = 40, ROWS = 20, FX = 40, FY = 84;
    const owner = new Int8Array(COLS * ROWS).fill(-1);
    const off = document.createElement('canvas'); off.width = COLS * CS; off.height = ROWS * CS; const oc = off.getContext('2d');
    const walls = [];
    for (let k = 0; k < 2; k++) {
      const w = rndi(2, 4), h = rndi(2, 4), x = rndi(6, 16), y = rndi(1, 8 - h);
      for (const [xx, yy] of [[x, y], [COLS - x - w, y], [x, ROWS - y - h], [COLS - x - w, ROWS - y - h]]) walls.push({ x: FX + xx * CS, y: FY + yy * CS, w: w * CS, h: h * CS, cx: xx, cy: yy, cw: w, ch: h });
    }
    for (const w of walls) for (let a = 0; a < w.cw; a++) for (let b = 0; b < w.ch; b++) owner[(w.cy + b) * COLS + w.cx + a] = -2;
    const open = owner.reduce((n, v) => n + (v === -1 ? 1 : 0), 0), cnt = [0, 0];
    const paint = (cx, cy, p) => {
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return; const ci = cy * COLS + cx, o = owner[ci];
      if (o === -2 || o === p) return;
      if (o >= 0) cnt[o]--; owner[ci] = p; cnt[p]++;
      oc.fillStyle = COL[p]; oc.fillRect(cx * CS + 1, cy * CS + 1, CS - 2, CS - 2);
      oc.fillStyle = 'rgba(255,255,255,.18)'; oc.fillRect(cx * CS + 3, cy * CS + 3, CS - 10, 4);
    };
    const splash = (x, y, rad, p) => {
      const c0 = Math.floor((x - FX - rad) / CS), c1 = Math.floor((x - FX + rad) / CS), r0 = Math.floor((y - FY - rad) / CS), r1 = Math.floor((y - FY + rad) / CS);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (dist(FX + c * CS + CS / 2, FY + r * CS + CS / 2, x, y) <= rad) paint(c, r, p);
    };
    const P = [DP.body(FX + 60, FY + 220, 14, 0), DP.body(FX + 820, FY + 220, 14, 1)]; P.forEach(p => { p.cd = 0; });
    let t = 0;
    return {
      update(dt) {
        if (ctx.over) return;
        t += dt;
        for (const p of P) {
          const I = ctx.in[p.i]; p.cd -= dt;
          DP.stepBody(p, I, dt, { acc: 2600, fr: 7.5, max: 222, noDash: true });
          p.x = clamp(p.x, FX + p.r, FX + COLS * CS - p.r); p.y = clamp(p.y, FY + p.r, FY + ROWS * CS - p.r);
          for (const w of walls) DP.pushOutRect(p, w);
          splash(p.x, p.y, 26, p.i);
          if (I.actP && p.cd <= 0) { p.cd = 4; splash(p.x, p.y, 78, p.i); DP.sfx('boom'); DP.shake(5); DP.burst(p.x, p.y, COL[p.i], 30, 320, .6, 6); DP.burst(p.x, p.y, DP.LIGHT[p.i], 14, 220, .5, 5); }
        }
        DP.bodyBump(P[0], P[1], .5);
        if (t >= 35) ctx.finish(DP.cmp(cnt[0], cnt[1]), `${Math.round(cnt[0] / open * 100)} % – ${Math.round(cnt[1] / open * 100)} %`);
      },
      draw(g) {
        DP.floor(g, '#1c2230', '#232b3e');
        g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(FX, FY, COLS * CS, ROWS * CS);
        g.drawImage(off, FX, FY);
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.strokeRect(FX, FY, COLS * CS, ROWS * CS);
        for (const w of walls) { g.fillStyle = '#394a78'; g.fillRect(w.x, w.y, w.w, w.h); g.fillStyle = '#5873b8'; g.fillRect(w.x, w.y, w.w, 6); g.strokeStyle = '#1b2748'; g.lineWidth = 2; g.strokeRect(w.x, w.y, w.w, w.h); }
        for (const p of P) {
          DP.blob(g, p.x, p.y, p.r, p.i, p.face); DP.tag(g, p.x, p.y - p.r - 11, p.i);
          if (p.cd > 0) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, p.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p.cd / 4)); g.stroke(); }
        }
        const f = cnt[0] / Math.max(1, cnt[0] + cnt[1]);
        g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(40, 60, 880, 12);
        if (cnt[0] + cnt[1] > 0) { g.fillStyle = COL[0]; g.fillRect(40, 60, 880 * f, 12); g.fillStyle = COL[1]; g.fillRect(40 + 880 * f, 60, 880 * (1 - f), 12); }
        DP.hud(g, Math.round(cnt[0] / open * 100) + ' %', Math.round(cnt[1] / open * 100) + ' %', Math.max(0, Math.ceil(35 - t)));
      },
    };
  },
});

/* ───────────── SAUTE-TÊTE ───────────── */
DP.reg({
  id: 'stomp', name: 'Saute-tête', icon: '👟', move: 'Gauche / droite · Haut : sauter', act: 'Dash',
  desc: 'Saute sur la tête de ton rival pour lui retirer une vie (3 vies chacun) ! Ramasse l\'étoile : à son contact, tu écrases ton adversaire. L\'écran se rejoint sur les côtés.',
  create(ctx) {
    const FLOOR = 500, PW = 28, PH = 36;
    const plats = [{ x: 120, y: 390, w: 260 }, { x: 580, y: 390, w: 260 }, { x: 350, y: 280, w: 260 }, { x: 40, y: 200, w: 180 }, { x: 740, y: 200, w: 180 }];
    const P = [0, 1].map(i => ({ i, x: i ? 802 : 130, y: FLOOR - PH, vx: 0, vy: 0, lives: 3, inv: 0, dead: 0, dashCd: 0, dashT: 0, coyote: 0, jb: 0, face: i ? -1 : 1, star: 0, onG: false, sq: 0 }));
    let t = 0, starT = 9, star = null, sudden = false;
    const hit = (v, a) => {
      v.lives--; v.dead = 1; v.star = 0; DP.sfx('stomp'); DP.shake(10);
      DP.burst(v.x + PW / 2, v.y + PH / 2, COL[v.i], 30, 340, .7, 6); DP.floater(v.x + PW / 2, v.y - 10, '-1 ♥', '#ff5470', 28);
      if (v.lives <= 0 && !ctx.over) ctx.finish(a.i, 'Écrasé !');
    };
    return {
      update(dt) {
        if (ctx.over) { return; }
        t += dt;
        starT -= dt; if (starT <= 0 && !star) { const pl = DP.pick(plats); star = { x: pl.x + pl.w / 2, y: pl.y - 24 }; starT = 14; DP.sfx('blip'); }
        for (const p of P) {
          if (p.dead > 0) { p.dead -= dt; if (p.dead <= 0) { p.x = 480 - PW / 2; p.y = 100; p.vx = p.vy = 0; p.inv = 1.8; } continue; }
          const I = ctx.in[p.i]; p.inv -= dt; p.star -= dt; p.dashCd -= dt; p.dashT -= dt; p.coyote -= dt; p.jb -= dt; p.sq = Math.max(0, p.sq - dt * 4);
          if (I.x) p.face = Math.sign(I.x);
          if (I.actP && p.dashCd <= 0) { p.dashT = .18; p.dashCd = 1.4; p.vx = p.face * 620; DP.sfx('dash'); DP.burst(p.x + PW / 2, p.y + PH / 2, DP.LIGHT[p.i], 8, 160, .3, 4); }
          if (p.dashT <= 0) {
            p.vx += I.x * 2800 * dt; p.vx *= Math.exp(-(I.x ? 1.2 : p.onG ? 12 : 2.5) * dt); p.vx = clamp(p.vx, -275, 275);
          }
          if (I.upP) p.jb = .12; if (p.onG) p.coyote = .09;
          if (p.jb > 0 && p.coyote > 0) { p.vy = -700; p.jb = 0; p.coyote = 0; p.onG = false; p.sq = .6; DP.sfx('jump'); }
          if (!I.up && p.vy < -300) p.vy = -300;
          p.vy = Math.min(900, p.vy + 1900 * dt);
          const prev = p.y + PH; p.x += p.vx * dt; p.y += (p.dashT > 0 ? p.vy * .4 : p.vy) * dt;
          if (p.x + PW < 0) p.x = W; if (p.x > W) p.x = -PW;
          p.onG = false;
          if (p.y + PH >= FLOOR) { if (p.vy > 300) p.sq = 1; p.y = FLOOR - PH; p.vy = 0; p.onG = true; }
          if (p.vy >= 0) for (const pl of plats) if (p.x + PW > pl.x && p.x < pl.x + pl.w && prev <= pl.y + 3 && p.y + PH >= pl.y) { if (p.vy > 300) p.sq = 1; p.y = pl.y - PH; p.vy = 0; p.onG = true; }
          if (star && Math.abs(p.x + PW / 2 - star.x) < 24 && Math.abs(p.y + PH / 2 - star.y) < 30) { star = null; p.star = 6; DP.sfx('power'); DP.floater(p.x + PW / 2, p.y - 20, 'ÉTOILE !', '#ffd166', 26); }
        }
        const a = P[0], b = P[1];
        if (a.dead <= 0 && b.dead <= 0 && a.x < b.x + PW && a.x + PW > b.x && a.y < b.y + PH && a.y + PH > b.y) {
          const aS = a.vy > 80 && a.y < b.y && a.y + PH - b.y < 24, bS = b.vy > 80 && b.y < a.y && b.y + PH - a.y < 24;
          if (a.star > 0 && b.inv <= 0) hit(b, a);
          else if (b.star > 0 && a.inv <= 0) hit(a, b);
          else if (aS && b.inv <= 0) { hit(b, a); a.vy = -580; }
          else if (bS && a.inv <= 0) { hit(a, b); b.vy = -580; }
          else if (!aS && !bS) {
            const dir = a.x < b.x ? -1 : 1; a.x += dir * 3; b.x -= dir * 3; a.vx = dir * 300; b.vx = -dir * 300; a.dashT = b.dashT = 0; DP.sfx('puck');
          }
        }
        if (!ctx.over) {
          if (t >= 75 && !sudden) { if (a.lives !== b.lives) ctx.finish(DP.cmp(a.lives, b.lives), 'Plus de vies !'); else { sudden = true; DP.floater(480, 150, 'MORT SUBITE !', '#ffd166', 44); } }
          else if (sudden && a.lives !== b.lives) ctx.finish(DP.cmp(a.lives, b.lives), 'Mort subite');
          else if (t > 110) ctx.finish(-1, '');
        }
      },
      draw(g) {
        const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#4aa8ff'); sg.addColorStop(1, '#bfe6ff'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
        for (let k = 0; k < 5; k++) { const x = ((k * 230 + t * (8 + k * 3)) % (W + 260)) - 130, y = 110 + k * 55; g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.arc(x + 28, y + 6, 22, 0, 7); g.arc(x - 28, y + 8, 20, 0, 7); g.fill(); }
        g.fillStyle = '#5b3a29'; g.fillRect(0, FLOOR, W, H - FLOOR); g.fillStyle = '#4fb85a'; g.fillRect(0, FLOOR, W, 10);
        for (const pl of plats) { g.fillStyle = '#7a5236'; g.fillRect(pl.x, pl.y, pl.w, 18); g.fillStyle = '#4fb85a'; g.fillRect(pl.x - 2, pl.y - 2, pl.w + 4, 9); g.strokeStyle = '#2f2012'; g.lineWidth = 2; g.strokeRect(pl.x, pl.y, pl.w, 18); }
        if (star) { g.save(); g.translate(star.x, star.y + Math.sin(t * 4) * 4); g.rotate(Math.sin(t * 3) * .3); g.shadowColor = '#ffd166'; g.shadowBlur = 22; DP.text(g, '⭐', 0, 0, 36); g.restore(); }
        for (const p of P) {
          if (p.dead > 0) continue;
          const draw1 = ox => {
            const cx = p.x + PW / 2 + ox, cy = p.y + PH - 17;
            if (p.star > 0) { g.save(); g.shadowColor = '#ffd166'; g.shadowBlur = 26; g.strokeStyle = `hsl(${(t * 400) % 360},100%,65%)`; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 25, 0, 7); g.stroke(); g.restore(); }
            const sy = 1 + (p.onG ? -p.sq * .25 : Math.min(.2, Math.abs(p.vy) / 3500)), sx = 1 / sy;
            if (p.dashT > 0) { g.globalAlpha = .35; DP.blob(g, cx - p.face * 22, cy, 17, p.i, p.face > 0 ? 0 : Math.PI); g.globalAlpha = 1; }
            DP.blob(g, cx, cy, 17, p.i, p.face > 0 ? 0 : Math.PI, { sx, sy, alpha: p.inv > 0 && Math.floor(t * 18) % 2 ? .4 : 1 });
          };
          draw1(0); if (p.x < 0) draw1(W); if (p.x + PW > W) draw1(-W);
          DP.tag(g, p.x + PW / 2, p.y - 12, p.i);
        }
        const hearts = n => '♥'.repeat(Math.max(0, n)) + '♡'.repeat(3 - Math.max(0, n));
        DP.hud(g, hearts(P[0].lives), hearts(P[1].lives), sudden ? 'MORT SUBITE' : Math.max(0, Math.ceil(75 - t)));
      },
    };
  },
});

/* ───────────── LABYRINTHE ───────────── */
DP.reg({
  id: 'maze', name: 'Labyrinthe', icon: '🌀', move: 'Se déplacer', act: 'Casser un mur (2 fois)',
  desc: 'Même labyrinthe, mêmes distances : atteins la sortie étoilée en premier ! Tu peux casser 2 murs devant toi pour te faire un raccourci.',
  create(ctx) {
    const COLS = 31, ROWS = 17, CS = 28, MX = 46, MY = 62;
    const gr = Array.from({ length: ROWS }, () => new Uint8Array(COLS).fill(1));
    const st = [[1, 1]]; gr[1][1] = 0;
    while (st.length) {
      const [c, r] = st[st.length - 1];
      const nb = DP.shuffle([[0, -2], [2, 0], [0, 2], [-2, 0]]).filter(([a, b]) => c + a > 0 && c + a < COLS - 1 && r + b > 0 && r + b < ROWS - 1 && gr[r + b][c + a] === 1);
      if (!nb.length) { st.pop(); continue; }
      const [a, b] = nb[0]; gr[r + b / 2][c + a / 2] = 0; gr[r + b][c + a] = 0; st.push([c + a, r + b]);
    }
    for (let k = 0; k < 45; k++) {
      const c = rndi(2, COLS - 3), r = rndi(2, ROWS - 3);
      if (gr[r][c] === 1 && ((gr[r][c - 1] === 0 && gr[r][c + 1] === 0) || (gr[r - 1][c] === 0 && gr[r + 1][c] === 0))) gr[r][c] = 0;
    }
    const bfs = (sx, sy) => {
      const d = new Int16Array(COLS * ROWS).fill(-1), q = [[sx, sy]]; d[sy * COLS + sx] = 0;
      for (let i = 0; i < q.length; i++) { const [c, r] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c + a, y = r + b; if (x >= 0 && y >= 0 && x < COLS && y < ROWS && !gr[y][x] && d[y * COLS + x] < 0) { d[y * COLS + x] = d[r * COLS + c] + 1; q.push([x, y]); } } }
      return d;
    };
    const S = [[1, 1], [COLS - 2, ROWS - 2]], d0 = bfs(1, 1), d1 = bfs(COLS - 2, ROWS - 2);
    let ex = [15, 8], best = -1;
    for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) { const a = d0[r * COLS + c], b = d1[r * COLS + c]; if (a >= 0 && b >= 0 && Math.abs(a - b) <= 2 && Math.min(a, b) > best) { best = Math.min(a, b); ex = [c, r]; } }
    const exx = MX + ex[0] * CS + CS / 2, exy = MY + ex[1] * CS + CS / 2;
    const P = S.map((s, i) => Object.assign(DP.body(MX + s[0] * CS + CS / 2, MY + s[1] * CS + CS / 2, 9, i), { fx: i ? -1 : 1, fy: 0, charges: 2, trail: [], tt: 0 }));
    let t = 0;
    const rectOf = (c, r) => ({ x: MX + c * CS, y: MY + r * CS, w: CS, h: CS });
    return {
      update(dt) {
        if (ctx.over) return;
        t += dt;
        for (const p of P) {
          const I = ctx.in[p.i], l = Math.hypot(I.x, I.y) || 1;
          p.x += I.x / l * 165 * dt; p.y += I.y / l * 165 * dt;
          if (I.x || I.y) { p.face = Math.atan2(I.y, I.x); if (Math.abs(I.x) >= Math.abs(I.y)) { p.fx = Math.sign(I.x); p.fy = 0; } else { p.fx = 0; p.fy = Math.sign(I.y); } }
          const tc = Math.floor((p.x - MX) / CS), tr = Math.floor((p.y - MY) / CS);
          for (let r = tr - 1; r <= tr + 1; r++) for (let c = tc - 1; c <= tc + 1; c++) if (r >= 0 && c >= 0 && r < ROWS && c < COLS && gr[r][c]) DP.pushOutRect(p, rectOf(c, r));
          if (I.actP) {
            const bc = tc + p.fx, br = tr + p.fy;
            if (p.charges > 0 && bc > 0 && br > 0 && bc < COLS - 1 && br < ROWS - 1 && gr[br][bc]) {
              gr[br][bc] = 0; p.charges--; DP.sfx('hit'); DP.shake(4); DP.burst(MX + bc * CS + CS / 2, MY + br * CS + CS / 2, '#9fb3e8', 18, 240, .5, 5);
            } else DP.sfx('blip');
          }
          p.tt -= dt; if (p.tt <= 0) { p.tt = .05; p.trail.push({ x: p.x, y: p.y }); if (p.trail.length > 26) p.trail.shift(); }
          if (!ctx.over && dist(p.x, p.y, exx, exy) < 15) { DP.burst(exx, exy, '#ffd166', 40, 380, .9, 6); ctx.finish(p.i, 'Sortie atteinte !'); }
        }
        DP.bodyBump(P[0], P[1], .3);
        if (!ctx.over && t >= 75) {
          const de = bfs(ex[0], ex[1]), dd = P.map(p => de[clamp(Math.floor((p.y - MY) / CS), 0, ROWS - 1) * COLS + clamp(Math.floor((p.x - MX) / CS), 0, COLS - 1)]);
          ctx.finish(dd[0] === dd[1] ? -1 : dd[0] < dd[1] ? 0 : 1, 'Temps écoulé : le plus proche gagne');
        }
      },
      draw(g) {
        g.fillStyle = '#0c1020'; g.fillRect(0, 0, W, H);
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const x = MX + c * CS, y = MY + r * CS;
          if (gr[r][c]) { g.fillStyle = '#34457a'; g.fillRect(x, y, CS, CS); g.fillStyle = '#4d65ad'; g.fillRect(x, y, CS, 5); g.fillStyle = '#26335c'; g.fillRect(x, y + CS - 4, CS, 4); }
          else { g.fillStyle = (c + r) % 2 ? '#121a33' : '#141d38'; g.fillRect(x, y, CS, CS); }
        }
        for (let i = 0; i < 2; i++) { g.fillStyle = COL[i]; g.globalAlpha = .25; g.fillRect(MX + S[i][0] * CS, MY + S[i][1] * CS, CS, CS); g.globalAlpha = 1; }
        g.save(); g.shadowColor = '#ffd166'; g.shadowBlur = 22; g.strokeStyle = '#ffd166'; g.lineWidth = 3; g.beginPath(); g.arc(exx, exy, 12 + Math.sin(t * 5) * 2, 0, 7); g.stroke(); g.restore();
        DP.text(g, '⭐', exx, exy + 1, 22);
        for (const p of P) {
          p.trail.forEach((q, k) => { g.fillStyle = COL[p.i]; g.globalAlpha = k / p.trail.length * .35; g.beginPath(); g.arc(q.x, q.y, 4 + k * .1, 0, 7); g.fill(); }); g.globalAlpha = 1;
          DP.blob(g, p.x, p.y, p.r, p.i, p.face);
        }
        DP.hud(g, 'murs ×' + P[0].charges, 'murs ×' + P[1].charges, Math.max(0, Math.ceil(75 - t)));
      },
    };
  },
});
})();
