/* ═══ DUELS 2/3 : Sprint · Air hockey · Duel de cowboys · Tron ═══ */
(() => {
'use strict';
const { W, H, COL, clamp, rnd, rndi, dist } = DP;

/* ───────────── SPRINT D'OBSTACLES ───────────── */
DP.reg({
  id: 'runner', name: 'Sprint d\'obstacles', icon: '🏃', move: 'Haut : sauter · Bas : glisser', act: 'Sauter',
  desc: 'Course à pied avec le même parcours pour les deux : saute les caisses et les pics, glisse sous les barres, fonce sur les flèches vertes !',
  create(ctx) {
    const L = 7500, LH = (H - 54) / 2, GX = 190;
    const obs = []; let x = 900;
    while (x < L - 700) {
      const r = Math.random(); let o;
      if (r < .28) o = { t: 'crate', w: 34, y0: 0, y1: 38 };
      else if (r < .5) o = { t: 'spikes', w: 64, y0: 0, y1: 16 };
      else if (r < .75) o = { t: 'bar', w: 46, y0: 30, y1: 84 };
      else if (r < .85) o = { t: 'tall', w: 34, y0: 0, y1: 74 };
      else if (r < .93) o = { t: 'double', w: 76, y0: 0, y1: 38 };
      else o = { t: 'boost', w: 70, y0: 0, y1: 8 };
      o.x = x; obs.push(o); x += rnd(250, 420) + o.w;
    }
    const R = [0, 1].map(i => ({ i, d: 0, v: 200, y: 0, vy: 0, duck: false, stun: 0, boost: 0, fin: false, hit: new Set(), t: 0 }));
    let t = 0;
    const skies = [['#5ec2ff', '#c6ecff'], ['#ff9a6a', '#ffe0a6']];
    return {
      update(dt) {
        if (ctx.over) return;
        t += dt;
        for (const r of R) {
          const I = ctx.in[r.i]; r.t += dt; r.stun -= dt; r.boost -= dt;
          let target = 330 + Math.min(130, r.d * .02);
          if (r.boost > 0) target *= 1.4; if (r.stun > 0) target *= .3;
          r.v += (target - r.v) * Math.min(1, dt * (r.stun > 0 ? 9 : 2.2));
          r.d += r.v * dt;
          const grounded = r.y <= .01 && r.vy <= 0;
          if ((I.upP || I.actP) && grounded) { r.vy = 650; DP.sfx('jump'); DP.burst(GX, LH * r.i + 54 + LH - 48, '#fff', 6, 100, .3, 4); }
          r.duck = !!I.down && grounded;
          r.vy -= (I.down && !grounded ? 4000 : 1900) * dt;
          if (!(I.up || I.act) && r.vy > 260) r.vy = 260;
          r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; }
          const h = r.duck ? 22 : 44;
          for (const o of obs) {
            if (r.hit.has(o) || r.d + 12 < o.x || r.d - 12 > o.x + o.w) continue;
            if (r.y < o.y1 && r.y + h > o.y0) {
              r.hit.add(o);
              const py = 54 + LH * r.i + LH - 48 - r.y;
              if (o.t === 'boost') { r.boost = 1.4; DP.sfx('power'); DP.floater(GX + 40, py - 40, 'TURBO !', '#6ee7a8', 22); }
              else { r.stun = .75; r.v *= .3; DP.sfx('hit'); DP.shake(6); DP.burst(GX, py - 10, '#ffd166', 14, 220, .5); DP.floater(GX + 30, py - 50, 'AÏE', '#ff5470', 22); }
            }
          }
          if (r.d >= L && !r.fin) r.fin = true;
        }
        if (R[0].fin || R[1].fin) ctx.finish(R[0].fin && R[1].fin ? DP.cmp(R[0].d, R[1].d) : R[0].fin ? 0 : 1, 'Ligne d\'arrivée franchie !');
      },
      draw(g) {
        for (const r of R) {
          const top = 54 + LH * r.i, gy = top + LH - 48;
          g.save(); g.beginPath(); g.rect(0, top, W, LH); g.clip();
          const sg = g.createLinearGradient(0, top, 0, gy); sg.addColorStop(0, skies[r.i][0]); sg.addColorStop(1, skies[r.i][1]);
          g.fillStyle = sg; g.fillRect(0, top, W, LH);
          g.fillStyle = r.i ? '#c9774f' : '#6a8fb8'; g.beginPath(); g.moveTo(0, gy);
          for (let px = 0; px <= W; px += 20) g.lineTo(px, gy - 50 - 28 * Math.sin((px + r.d * .15) / 90) - 18 * Math.sin((px + r.d * .15) / 37));
          g.lineTo(W, gy); g.fill();
          g.fillStyle = r.i ? '#a3583a' : '#4a6f96'; g.beginPath(); g.moveTo(0, gy);
          for (let px = 0; px <= W; px += 20) g.lineTo(px, gy - 22 - 14 * Math.sin((px + r.d * .4) / 60));
          g.lineTo(W, gy); g.fill();
          g.fillStyle = r.i ? '#6b4a34' : '#3d6b3a'; g.fillRect(0, gy, W, 48);
          g.fillStyle = r.i ? '#855c42' : '#4f8a4a'; g.fillRect(0, gy, W, 8);
          g.fillStyle = 'rgba(0,0,0,.12)'; for (let px = -((r.d * 1) % 80); px < W; px += 80) g.fillRect(px, gy + 20, 40, 6);
          for (const o of obs) {
            const sx = GX + o.x - r.d; if (sx < -120 || sx > W + 40) continue;
            if (o.t === 'crate' || o.t === 'tall' || o.t === 'double') {
              const n = o.t === 'tall' ? 2 : 1, cols = o.t === 'double' ? 2 : 1;
              for (let a = 0; a < n; a++) for (let b = 0; b < cols; b++) {
                const bx = sx + b * 38, by = gy - 38 * (a + 1) + (o.t === 'tall' ? (a ? 2 : 0) : 0), bw = o.t === 'double' ? 36 : 34;
                g.fillStyle = '#b5793c'; g.fillRect(bx, by, bw, 36); g.strokeStyle = '#6e4519'; g.lineWidth = 3; g.strokeRect(bx, by, bw, 36);
                g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw, by + 36); g.moveTo(bx + bw, by); g.lineTo(bx, by + 36); g.stroke();
              }
            } else if (o.t === 'spikes') {
              g.fillStyle = '#cfd6e4'; g.strokeStyle = '#6a7284'; g.lineWidth = 2;
              for (let a = 0; a < 4; a++) { g.beginPath(); g.moveTo(sx + a * 16, gy); g.lineTo(sx + a * 16 + 8, gy - 18); g.lineTo(sx + a * 16 + 16, gy); g.closePath(); g.fill(); g.stroke(); }
            } else if (o.t === 'bar') {
              g.strokeStyle = '#555'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx + 8, top); g.lineTo(sx + 8, gy - o.y1); g.moveTo(sx + o.w - 8, top); g.lineTo(sx + o.w - 8, gy - o.y1); g.stroke();
              g.fillStyle = '#e04b4b'; g.fillRect(sx, gy - o.y1, o.w, o.y1 - o.y0); g.fillStyle = '#fff';
              for (let a = 0; a < 3; a++) g.fillRect(sx + 4 + a * 15, gy - o.y1 + 4, 8, o.y1 - o.y0 - 8);
              g.strokeStyle = '#222'; g.lineWidth = 2; g.strokeRect(sx, gy - o.y1, o.w, o.y1 - o.y0);
            } else {
              g.fillStyle = '#2f6b44'; g.fillRect(sx, gy - 6, o.w, 6); g.fillStyle = '#6ee7a8';
              for (let a = 0; a < 3; a++) { g.beginPath(); g.moveTo(sx + 8 + a * 20, gy - 2); g.lineTo(sx + 18 + a * 20, gy - 12); g.lineTo(sx + 28 + a * 20, gy - 2); g.lineTo(sx + 22 + a * 20, gy - 2); g.lineTo(sx + 18 + a * 20, gy - 7); g.lineTo(sx + 14 + a * 20, gy - 2); g.fill(); }
            }
          }
          const fx = GX + L - r.d;
          if (fx < W + 60) { for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#111' : '#fff'; g.fillRect(fx, gy - 120 + k * 10, 10, 10); g.fillStyle = k % 2 ? '#fff' : '#111'; g.fillRect(fx + 10, gy - 120 + k * 10, 10, 10); } }
          const rr = 17, duck = r.duck, cy = gy - (duck ? rr * .62 : rr) - r.y;
          if (r.boost > 0) { g.strokeStyle = 'rgba(110,231,168,.7)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(GX - 30 - k * 14, cy - 10 + k * 7); g.lineTo(GX - 60 - k * 14, cy - 10 + k * 7); g.stroke(); } }
          DP.blob(g, GX, cy, rr, r.i, 0, { sy: duck ? .62 : 1 + Math.min(.18, Math.abs(r.vy) / 4000), sx: duck ? 1.25 : 1, alpha: r.stun > 0 && Math.floor(r.t * 18) % 2 ? .4 : 1 });
          g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(20, top + LH - 14, W - 40, 6);
          g.fillStyle = COL[r.i]; g.fillRect(20, top + LH - 14, (W - 40) * clamp(r.d / L, 0, 1), 6);
          g.beginPath(); g.arc(20 + (W - 40) * clamp(r.d / L, 0, 1), top + LH - 11, 7, 0, 7); g.fill();
          g.restore();
          g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, top + LH - 1, W, 2);
        }
        DP.hud(g, Math.floor(clamp(R[0].d / L, 0, 1) * 100) + '%', Math.floor(clamp(R[1].d / L, 0, 1) * 100) + '%', 'SPRINT');
      },
    };
  },
});

/* ───────────── AIR HOCKEY ───────────── */
DP.reg({
  id: 'hockey', name: 'Air hockey', icon: '🏒', move: 'Bouger le maillet', act: 'Smash (accélère)',
  desc: 'Marque dans le but adverse ! Premier à 5 buts, ou le plus de buts au bout d\'une minute. Le smash te rend très rapide pendant un instant.',
  create(ctx) {
    const T = { x: 40, y: 82, w: 880, h: 446 }, cx = 480, cy = T.y + T.h / 2, GH = 176;
    const home = i => ({ x: i ? 800 : 160, y: cy });
    const mal = [0, 1].map(i => Object.assign({ i, r: 30, vx: 0, vy: 0, boost: 0, cd: 0 }, home(i)));
    const puck = { x: cx, y: cy, vx: 0, vy: 0, r: 17 }, trail = [];
    let sc = [0, 0], t = 0, pause = 1, golden = false, flash = 0, flashW = 0, hitT = 0;
    const goal = w => {
      sc[w]++; flash = 1.3; flashW = w; pause = 1.5; DP.sfx('goal'); DP.shake(12); DP.burst(w ? T.x : T.x + T.w, puck.y, COL[w], 40, 400, .9, 6);
      puck.x = cx; puck.y = cy; puck.vx = puck.vy = 0; trail.length = 0;
      mal.forEach(m => { Object.assign(m, home(m.i)); m.vx = m.vy = 0; });
      if (sc[w] >= 5 || golden) ctx.finish(w, `${sc[0]} – ${sc[1]}`);
    };
    return {
      update(dt) {
        t += dt; flash -= dt; hitT -= dt;
        if (ctx.over) return;
        for (const m of mal) {
          const I = ctx.in[m.i], l = Math.hypot(I.x, I.y) || 1, spd = 380 * (m.boost > 0 ? 1.9 : 1);
          m.vx += (I.x / l * spd - m.vx) * Math.min(1, dt * 14); m.vy += (I.y / l * spd - m.vy) * Math.min(1, dt * 14);
          m.cd -= dt; m.boost -= dt;
          if (I.actP && m.cd <= 0) { m.boost = .25; m.cd = 2; DP.sfx('dash'); }
          m.x += m.vx * dt; m.y += m.vy * dt;
          const x0 = m.i ? cx + m.r : T.x + m.r, x1 = m.i ? T.x + T.w - m.r : cx - m.r;
          if (m.x < x0) { m.x = x0; m.vx = 0; } if (m.x > x1) { m.x = x1; m.vx = 0; }
          if (m.y < T.y + m.r) { m.y = T.y + m.r; m.vy = 0; } if (m.y > T.y + T.h - m.r) { m.y = T.y + T.h - m.r; m.vy = 0; }
        }
        if (pause > 0) {
          pause -= dt;
          if (pause <= 0 && !ctx.over) { const a = rnd(-.6, .6) + (Math.random() < .5 ? 0 : Math.PI); puck.vx = Math.cos(a) * 280; puck.vy = Math.sin(a) * 280; }
        } else {
          const N = 4, sdt = dt / N;
          for (let s = 0; s < N; s++) {
            puck.x += puck.vx * sdt; puck.y += puck.vy * sdt;
            for (const m of mal) {
              const dx = puck.x - m.x, dy = puck.y - m.y, d = Math.hypot(dx, dy), md = m.r + puck.r;
              if (d < md && d > 0) {
                const nx = dx / d, ny = dy / d; puck.x = m.x + nx * md; puck.y = m.y + ny * md;
                const rvn = (puck.vx - m.vx) * nx + (puck.vy - m.vy) * ny;
                if (rvn < 0) {
                  puck.vx -= 1.92 * rvn * nx; puck.vy -= 1.92 * rvn * ny;
                  if (hitT <= 0) { DP.sfx('puck'); hitT = .08; DP.burst(puck.x, puck.y, '#fff', 4, 120, .2, 3); }
                }
              }
            }
            const sp = Math.hypot(puck.vx, puck.vy); if (sp > 1000) { puck.vx *= 1000 / sp; puck.vy *= 1000 / sp; }
            if (puck.y < T.y + puck.r) { puck.y = T.y + puck.r; puck.vy = Math.abs(puck.vy) * .96; if (hitT <= 0) { DP.sfx('puck'); hitT = .08; } }
            if (puck.y > T.y + T.h - puck.r) { puck.y = T.y + T.h - puck.r; puck.vy = -Math.abs(puck.vy) * .96; if (hitT <= 0) { DP.sfx('puck'); hitT = .08; } }
            const inMouth = Math.abs(puck.y - cy) < GH / 2 - puck.r * .5;
            if (puck.x < T.x + puck.r && !inMouth) { puck.x = T.x + puck.r; puck.vx = Math.abs(puck.vx) * .96; }
            if (puck.x > T.x + T.w - puck.r && !inMouth) { puck.x = T.x + T.w - puck.r; puck.vx = -Math.abs(puck.vx) * .96; }
            if (puck.x < T.x - puck.r) { goal(1); break; }
            if (puck.x > T.x + T.w + puck.r) { goal(0); break; }
            if (puck.x < T.x + puck.r && inMouth) { if (puck.y < cy - GH / 2 + puck.r) { puck.y = cy - GH / 2 + puck.r; puck.vy = Math.abs(puck.vy); } if (puck.y > cy + GH / 2 - puck.r) { puck.y = cy + GH / 2 - puck.r; puck.vy = -Math.abs(puck.vy); } }
          }
          puck.vx *= Math.exp(-.22 * dt); puck.vy *= Math.exp(-.22 * dt);
          trail.push({ x: puck.x, y: puck.y }); if (trail.length > 10) trail.shift();
        }
        if (!ctx.over && t >= 60) { if (sc[0] !== sc[1]) ctx.finish(DP.cmp(sc[0], sc[1]), `${sc[0]} – ${sc[1]}`); else if (!golden) { golden = true; DP.floater(cx, cy - 60, 'BUT EN OR !', '#ffd166', 44); } }
      },
      draw(g) {
        DP.floor(g, '#0c1426', '#101c38');
        for (let i = 0; i < 2; i++) {
          const gx = i ? T.x + T.w : T.x - 38;
          g.fillStyle = '#05070f'; g.fillRect(gx, cy - GH / 2, 38, GH);
          g.save(); g.shadowColor = COL[1 - i]; g.shadowBlur = 20; g.fillStyle = COL[1 - i]; g.fillRect(i ? T.x + T.w - 3 : T.x - 2, cy - GH / 2, 5, GH); g.restore();
        }
        const tg = g.createLinearGradient(0, T.y, 0, T.y + T.h); tg.addColorStop(0, '#1d6f86'); tg.addColorStop(1, '#17566b');
        g.fillStyle = tg; DP.rrect(g, T.x, T.y, T.w, T.h, 10); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.stroke();
        g.save(); g.fillStyle = '#05070f'; g.fillRect(T.x - 4, cy - GH / 2, 8, GH); g.restore();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, T.y); g.lineTo(cx, T.y + T.h); g.stroke();
        g.beginPath(); g.arc(cx, cy, 62, 0, 7); g.stroke();
        for (let i = 0; i < 2; i++) { g.strokeStyle = COL[i]; g.globalAlpha = .35; g.beginPath(); g.arc(i ? T.x + T.w : T.x, cy, 100, i ? Math.PI / 2 : -Math.PI / 2, i ? Math.PI * 1.5 : Math.PI / 2); g.stroke(); g.globalAlpha = 1; }
        trail.forEach((p, k) => { g.fillStyle = `rgba(255,255,255,${k / trail.length * .25})`; g.beginPath(); g.arc(p.x, p.y, puck.r * (k / trail.length), 0, 7); g.fill(); });
        g.save(); g.shadowColor = '#fff'; g.shadowBlur = 14; g.fillStyle = '#10131f'; g.beginPath(); g.arc(puck.x, puck.y, puck.r, 0, 7); g.fill(); g.restore();
        g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(puck.x, puck.y, puck.r - 4, 0, 7); g.stroke();
        for (const m of mal) {
          g.save(); g.shadowColor = COL[m.i]; g.shadowBlur = m.boost > 0 ? 30 : 12;
          g.fillStyle = DP.DARK[m.i]; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 7); g.fill();
          g.fillStyle = COL[m.i]; g.beginPath(); g.arc(m.x, m.y, m.r - 6, 0, 7); g.fill();
          g.fillStyle = DP.LIGHT[m.i]; g.beginPath(); g.arc(m.x - 3, m.y - 3, m.r - 17, 0, 7); g.fill(); g.restore();
          if (m.cd > 0) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, m.r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - m.cd / 2)); g.stroke(); }
        }
        if (flash > 0) { g.globalAlpha = clamp(flash, 0, 1); DP.text(g, 'BUT !', cx, cy, 120, COL[flashW], 'center', '900'); g.globalAlpha = 1; }
        DP.hud(g, '' + sc[0], '' + sc[1], golden ? 'BUT EN OR' : Math.max(0, Math.ceil(60 - t)));
      },
    };
  },
});

/* ───────────── DUEL DE COWBOYS ───────────── */
DP.reg({
  id: 'western', name: 'Duel de cowboys', icon: '🤠', music: 'none', move: null, act: 'Tirer !',
  desc: 'Attends le signal « TIRE ! » puis appuie le plus vite possible. Appuie trop tôt (même si le corbeau te distrait) et tu perds la manche. Premier à 2.',
  create(ctx) {
    const w = [0, 0], times = [null, null];
    let phase = 'intro', pt = 0, sub = 1, waitT = 0, goTS = 0, decoyAt = -1, decoyDone = false, subWin = -1, msg = '', flash = 0, bird = -1, total = 0, t = 0;
    const startWait = () => { phase = 'wait'; pt = 0; waitT = rnd(1.8, 5); decoyDone = false; decoyAt = Math.random() < .6 ? rnd(.6, waitT - .5) : -1; times[0] = times[1] = null; subWin = -1; msg = ''; bird = -1; };
    const resolve = (win, m) => {
      subWin = win; msg = m; phase = 'shot'; pt = 0; total++;
      if (win >= 0) { w[win]++; DP.sfx('bang'); DP.shake(10); flash = .25; } else DP.sfx('blip');
    };
    return {
      update(dt) {
        t += dt; pt += dt; flash -= dt;
        if (bird >= 0) bird += dt;
        const I = ctx.in;
        if (phase === 'intro') { if (pt > 1.3) startWait(); }
        else if (phase === 'wait') {
          if (!decoyDone && decoyAt >= 0 && pt >= decoyAt) { decoyDone = true; bird = 0; DP.sfx('crow'); }
          const e = [I[0].actP, I[1].actP];
          if (e[0] || e[1]) {
            if (e[0] && e[1]) { phase = 'again'; pt = 0; msg = 'Tous les deux trop tôt !'; DP.sfx('lose'); }
            else { const l = e[0] ? 0 : 1; resolve(1 - l, `${DP.NAME[l]} a tiré trop tôt !`); }
          } else if (pt >= waitT) { phase = 'go'; pt = 0; goTS = performance.now(); flash = .12; DP.sfx('go'); }
        } else if (phase === 'go') {
          const pr = [0, 1].filter(i => I[i].actP);
          if (pr.length) {
            const r = pr.map(i => ({ i, ms: I[i].actAt - goTS }));
            const early = r.filter(x => x.ms < 0);
            if (early.length === 1 && r.length === 1) resolve(1 - early[0].i, `${DP.NAME[early[0].i]} a tiré trop tôt !`);
            else {
              r.sort((a, b) => a.ms - b.ms); const win = r[0];
              times[win.i] = Math.max(60, Math.round(win.ms));
              if (r[1]) times[r[1].i] = Math.max(60, Math.round(r[1].ms));
              resolve(win.i, `${DP.NAME[win.i]} dégaine en ${times[win.i]} ms`);
            }
          } else if (pt > 2.5) { phase = 'again'; pt = 0; msg = 'Trop lents tous les deux !'; DP.sfx('lose'); }
        } else if (phase === 'again') { if (pt > 1.6) startWait(); }
        else if (phase === 'shot') {
          if (pt > 2) {
            if (w[0] >= 2 || w[1] >= 2) ctx.finish(w[0] >= 2 ? 0 : 1, 'Le plus rapide de l\'Ouest !');
            else if (total >= 8) ctx.finish(DP.cmp(w[0], w[1]), '');
            else { sub++; startWait(); }
          }
        }
      },
      draw(g) {
        const sg = g.createLinearGradient(0, 0, 0, 400); sg.addColorStop(0, '#2b1b5a'); sg.addColorStop(.55, '#ff7a45'); sg.addColorStop(1, '#ffd08a');
        g.fillStyle = sg; g.fillRect(0, 0, W, H);
        g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(480, 300, 70, 0, 7); g.fill();
        g.fillStyle = '#7a3b2a'; g.beginPath(); g.moveTo(0, 410);
        for (let x = 0; x <= W; x += 30) g.lineTo(x, 330 - 40 * Math.abs(Math.sin(x / 140)) - 20 * Math.sin(x / 47)); g.lineTo(W, 410); g.fill();
        g.fillStyle = '#c9803f'; g.fillRect(0, 410, W, H - 410);
        g.fillStyle = '#b06e34'; for (let x = 0; x < W; x += 90) g.fillRect(x + 20, 440 + (x % 3) * 20, 50, 4);
        const cactus = x => { g.fillStyle = '#2f6b3a'; DP.rrect(g, x, 330, 18, 86, 8); g.fill(); DP.rrect(g, x - 18, 360, 12, 36, 6); g.fill(); g.fillRect(x - 18, 386, 22, 10); DP.rrect(g, x + 24, 345, 12, 34, 6); g.fill(); g.fillRect(x + 14, 369, 22, 10); };
        cactus(120); cactus(840);
        const tx = (t * 60) % (W + 200) - 100; g.strokeStyle = '#7a5a2f'; g.lineWidth = 2; g.beginPath(); g.arc(tx, 468 - Math.abs(Math.sin(t * 5)) * 14, 14, 0, 7); g.moveTo(tx - 14, 468 - Math.abs(Math.sin(t * 5)) * 14); g.lineTo(tx + 14, 468 - Math.abs(Math.sin(t * 5)) * 14); g.stroke();
        if (bird >= 0 && bird < 1.4) { const bx = 900 - bird * 700, by = 120 + Math.sin(bird * 8) * 14; g.fillStyle = '#111'; g.beginPath(); g.ellipse(bx, by, 14, 6, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(bx - 4, by); g.lineTo(bx - 14, by - 12 * Math.sin(bird * 20)); g.lineTo(bx + 8, by - 2); g.fill(); DP.text(g, 'croaa !', bx, by - 26, 16, '#fff'); }
        const cow = (i, x) => {
          const dir = i ? -1 : 1; let st = 'idle';
          if (phase === 'go') st = 'ready';
          if (phase === 'shot') st = subWin === i ? 'shoot' : subWin >= 0 ? 'dead' : 'idle';
          g.save(); g.translate(x, 412); g.scale(dir, 1);
          const fall = st === 'dead' ? Math.min(1, pt * 3) : 0;
          g.rotate(-fall * 1.4); g.translate(0, fall * 6);
          g.fillStyle = '#2a2233'; g.fillRect(-14, -44, 12, 44); g.fillRect(2, -44, 12, 44); g.fillStyle = '#111'; g.fillRect(-16, -4, 16, 6); g.fillRect(0, -4, 16, 6);
          g.fillStyle = COL[i]; g.beginPath(); g.moveTo(-24, -44); g.lineTo(24, -44); g.lineTo(18, -100); g.lineTo(-18, -100); g.closePath(); g.fill();
          g.fillStyle = DP.DARK[i]; g.fillRect(-24, -52, 48, 8);
          g.fillStyle = '#f0c49a'; g.beginPath(); g.arc(0, -114, 15, 0, 7); g.fill();
          g.fillStyle = '#5a3a1e'; g.beginPath(); g.ellipse(0, -122, 30, 7, 0, 0, 7); g.fill(); g.fillRect(-15, -146, 30, 26);
          g.fillStyle = '#111'; g.fillRect(-15, -128, 30, 5);
          g.strokeStyle = '#f0c49a'; g.lineWidth = 8; g.lineCap = 'round';
          if (st === 'shoot') {
            g.beginPath(); g.moveTo(14, -92); g.lineTo(52, -96); g.stroke();
            g.fillStyle = '#333'; g.fillRect(48, -104, 26, 10);
            if (pt < .25) { g.fillStyle = '#ffd166'; g.beginPath(); g.moveTo(74, -99); g.lineTo(110, -112); g.lineTo(98, -99); g.lineTo(110, -86); g.closePath(); g.fill(); }
          } else if (st === 'ready') { g.beginPath(); g.moveTo(14, -92); g.lineTo(30, -66); g.stroke(); g.fillStyle = '#333'; g.fillRect(26, -72, 12, 8); }
          else { g.beginPath(); g.moveTo(14, -92); g.lineTo(22, -60); g.stroke(); }
          g.restore();
          DP.tag(g, x, 250, i);
          if (times[i] !== null) DP.text(g, times[i] + ' ms', x, 232, 24, '#fff', 'center', '900');
        };
        cow(0, 230); cow(1, 730);
        if (flash > 0) { g.fillStyle = `rgba(255,255,255,${clamp(flash * 5, 0, .85)})`; g.fillRect(0, 0, W, H); }
        const star = n => '★'.repeat(n) + '☆'.repeat(2 - n);
        let center = ''; let big = '', bigC = '#fff';
        if (phase === 'intro') big = 'FACE À FACE';
        else if (phase === 'wait') { big = 'Attends…'; bigC = 'rgba(255,255,255,.85)'; }
        else if (phase === 'go') { big = 'TIRE !'; bigC = '#ff2d55'; }
        else if (phase === 'again' || phase === 'shot') { big = msg; bigC = '#fff'; }
        if (big) { g.save(); g.shadowColor = '#000'; g.shadowBlur = 12; DP.text(g, big, W / 2, 170, phase === 'go' ? 130 : phase === 'shot' || phase === 'again' ? 38 : 64, bigC, 'center', '900'); g.restore(); }
        DP.hud(g, star(w[0]), star(w[1]), center, `DUEL ${sub}`);
      },
    };
  },
});

/* ───────────── TRON ───────────── */
DP.reg({
  id: 'tron', name: 'Tron', icon: '🏍️', move: 'Tourner', act: 'Turbo',
  desc: 'Deux motos lumineuses laissent un mur derrière elles. Ne touche ni les murs, ni les rochers, ni les traînées ! Le turbo double ta vitesse un instant.',
  create(ctx) {
    const C = 12, COLS = 75, ROWS = 36, FX = 30, FY = 84;
    const grid = new Uint8Array(COLS * ROWS);
    const off = document.createElement('canvas'); off.width = COLS * C; off.height = ROWS * C; const oc = off.getContext('2d');
    for (let k = 0; k < 8; k++) {
      const rw = rndi(2, 4), rh = rndi(2, 4), x = rndi(14, 36), y = rndi(1, ROWS - rh - 1);
      for (let a = 0; a < rw; a++) for (let b = 0; b < rh; b++) for (const xx of [x + a, COLS - 1 - x - a]) { grid[(y + b) * COLS + xx] = 3; oc.fillStyle = '#566'; oc.fillRect(xx * C, (y + b) * C, C, C); oc.fillStyle = '#899'; oc.fillRect(xx * C + 1, (y + b) * C + 1, C - 2, C - 5); }
    }
    const P = [{ i: 0, x: 8, y: 18, dx: 1, dy: 0 }, { i: 1, x: 66, y: 18, dx: -1, dy: 0 }];
    P.forEach(p => { p.q = []; p.boost = 0; p.cd = 0; p.alive = true; });
    const occupy = p => {
      grid[p.y * COLS + p.x] = p.i + 1;
      oc.fillStyle = DP.DARK[p.i]; oc.fillRect(p.x * C, p.y * C, C, C); oc.fillStyle = COL[p.i]; oc.fillRect(p.x * C + 2, p.y * C + 2, C - 4, C - 4);
    };
    P.forEach(occupy);
    let acc = 0, t = 0;
    const stepOnce = movers => {
      const n = movers.map(p => ({ p, x: p.x + p.dx, y: p.y + p.dy }));
      const dead = n.map(q => q.x < 0 || q.y < 0 || q.x >= COLS || q.y >= ROWS || grid[q.y * COLS + q.x] !== 0);
      if (n.length === 2 && n[0].x === n[1].x && n[0].y === n[1].y) dead[0] = dead[1] = true;
      n.forEach((q, k) => { if (dead[k]) q.p.alive = false; else { q.p.x = q.x; q.p.y = q.y; occupy(q.p); } });
    };
    return {
      update(dt) {
        if (ctx.over) return;
        t += dt;
        for (const p of P) {
          const I = ctx.in[p.i]; p.boost -= dt; p.cd -= dt;
          const last = p.q.length ? p.q[p.q.length - 1] : { dx: p.dx, dy: p.dy };
          const push = (dx, dy) => { if ((dx === last.dx && dy === last.dy) || (dx + last.dx === 0 && dy + last.dy === 0) || p.q.length >= 2) return; p.q.push({ dx, dy }); };
          if (I.leftP) push(-1, 0); else if (I.rightP) push(1, 0); else if (I.upP) push(0, -1); else if (I.downP) push(0, 1);
          if (I.actP && p.cd <= 0) { p.boost = .7; p.cd = 4; DP.sfx('dash'); }
        }
        acc += dt;
        const stepT = DP.lerp(.095, .055, Math.min(1, t / 50));
        while (acc >= stepT && !ctx.over) {
          acc -= stepT;
          for (const p of P) { while (p.q.length) { const d = p.q.shift(); if (!(d.dx + p.dx === 0 && d.dy + p.dy === 0)) { p.dx = d.dx; p.dy = d.dy; break; } } }
          stepOnce(P.filter(p => p.alive));
          const bs = P.filter(p => p.alive && p.boost > 0);
          if (bs.length) stepOnce(bs);
          const a0 = P[0].alive, a1 = P[1].alive;
          if (!a0 || !a1) {
            const dd = !a0 ? P[0] : P[1]; DP.burst(FX + dd.x * C + 6, FY + dd.y * C + 6, COL[dd.i], 40, 380, .9, 6); DP.sfx('boom'); DP.shake(10);
            if (!a1 && !a0) { DP.burst(FX + P[1].x * C + 6, FY + P[1].y * C + 6, COL[1], 40, 380, .9, 6); }
            ctx.finish(!a0 && !a1 ? -1 : !a0 ? 1 : 0, !a0 && !a1 ? 'Collision !' : 'Crash !');
          }
        }
        if (t > 120 && !ctx.over) ctx.finish(-1, 'Terrain saturé');
      },
      draw(g) {
        g.fillStyle = '#05060f'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#0a0d1e'; g.fillRect(FX, FY, COLS * C, ROWS * C);
        g.strokeStyle = 'rgba(80,120,255,.12)'; g.lineWidth = 1; g.beginPath();
        for (let x = 0; x <= COLS; x += 2) { g.moveTo(FX + x * C + .5, FY); g.lineTo(FX + x * C + .5, FY + ROWS * C); }
        for (let y = 0; y <= ROWS; y += 2) { g.moveTo(FX, FY + y * C + .5); g.lineTo(FX + COLS * C, FY + y * C + .5); }
        g.stroke();
        g.drawImage(off, FX, FY);
        g.save(); g.shadowColor = '#4a7dff'; g.shadowBlur = 18; g.strokeStyle = '#4a7dff'; g.lineWidth = 3; g.strokeRect(FX, FY, COLS * C, ROWS * C); g.restore();
        for (const p of P) {
          g.save(); g.shadowColor = COL[p.i]; g.shadowBlur = 16; g.fillStyle = '#fff'; g.fillRect(FX + p.x * C - 1, FY + p.y * C - 1, C + 2, C + 2); g.restore();
          if (p.boost > 0) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(FX + (p.x - p.dx * 2) * C, FY + (p.y - p.dy * 2) * C, C, C); }
        }
        DP.hud(g, P[0].cd <= 0 ? '⚡ turbo' : '…', P[1].cd <= 0 ? '⚡ turbo' : '…', 'TRON');
      },
    };
  },
});
})();
