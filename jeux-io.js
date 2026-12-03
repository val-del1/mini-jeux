/* Jeux façon .io contre des bots : Cellules, Serpents, Territoire, Trou gourmand */
(() => {
const { store, ui, rnd, shuffle, plural } = MJ;
const NAMES = ['Bulle', 'Pixel', 'Gobe-tout', 'Zigzag', 'Tornade', 'Brocoli', 'Nova', 'Cactus', 'Pépite', 'Ouragan', 'Biscotte', 'Comète', 'Kiwi', 'Moustache', 'Flash', 'Patate'];
const isDark = () => { const m = MJ.col('--card').match(/[\d.]+/g) || [255, 255, 255]; return +m[0] + +m[1] + +m[2] < 300; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LW = 360, LH = 450;

function shell(root, id, intro, hint, extra = '') {
  root.innerHTML = '<div class="play wide"><div class="cbox board-box" style="aspect-ratio:4/5"><canvas></canvas>' + MJ.overlay(id, intro, 'Jouer') + '</div>' + extra + '<p class="hint">' + hint + '</p></div>';
  const box = root.querySelector('.cbox');
  return { box, ov: root.querySelector('#' + id + 'o'), txt: root.querySelector('#' + id + 't'), go: root.querySelector('#' + id + 'b') };
}
function control(box, st) {
  const c = { x: 0, y: 0, down: false, held: { L: 0, R: 0, U: 0, D: 0 } };
  const set = e => { const p = st.pos(e); c.x = p.x - LW / 2; c.y = p.y - LH / 2; };
  box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || c.down) set(e); });
  box.addEventListener('pointerdown', e => { if (e.target.closest('.over')) return; c.down = true; set(e); });
  const up = () => { c.down = false; };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  c.vec = () => { const kx = c.held.R - c.held.L, ky = c.held.D - c.held.U; return kx || ky ? { x: kx * 100, y: ky * 100 } : { x: c.x, y: c.y }; };
  c.key = (e, v) => { const d = MJ.KEYS[e.key]; if (!d) return false; c.held[d] = v; return true; };
  return c;
}
function leaderboard(ctx, list) {
  ctx.save(); ctx.font = '700 12px Nunito, sans-serif';
  const w = 124, h = 16 * list.length + 10;
  ctx.fillStyle = 'rgba(15,13,30,.55)'; MJ.rr(ctx, LW - w - 8, 8, w, h, 8); ctx.fill();
  list.forEach((e, i) => {
    ctx.fillStyle = e.me ? '#ffd23f' : '#fff'; ctx.textAlign = 'left'; ctx.fillText((i + 1) + '. ' + e.name, LW - w, 25 + i * 16);
    ctx.textAlign = 'right'; ctx.fillText(e.v, LW - 16, 25 + i * 16);
  });
  ctx.restore();
}
function loopOf(step, draw) {
  let raf, last = 0;
  const f = t => { raf = requestAnimationFrame(f); const dt = Math.min(.033, (t - last) / 1000 || 0); last = t; step(dt); draw(); };
  raf = requestAnimationFrame(f);
  return () => cancelAnimationFrame(raf);
}

/* ---------- Cellules ---------- */
MJ.add('cellules', {
  name: 'Cellules', c: '--c2', group: 'io', desc: 'Mange les cellules plus petites, fuis les plus grosses.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><g fill="#fffdf5" opacity=".7"><circle cx="30" cy="20" r="3"/><circle cx="170" cy="100" r="3"/><circle cx="120" cy="100" r="3"/><circle cx="180" cy="30" r="3"/><circle cx="40" cy="96" r="3"/></g><circle cx="84" cy="62" r="34" fill="#4d7cff" stroke="#2c48b8" stroke-width="4"/><text x="84" y="68" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#fff">Toi</text><circle cx="152" cy="44" r="16" fill="#ff6fb5" stroke="#c43c86" stroke-width="3"/><circle cx="146" cy="90" r="9" fill="#ffd23f" stroke="#c9a000" stroke-width="3"/></svg>',
  rec() { const b = store.get('cel_best', 0); return b ? 'Record : masse ' + b : null; },
  init(root) {
    const W = 2400, NP = 450, NBS = [8, 14, 16, 16], BSP = [.75, .9, 1, 1.08]; let NB = 14, lv = 1;
    let me, bots, pel, state = 'idle', zoom = 1.1, maxM = 0, dark = isDark(), acc = 0, best = store.get('cel_best', 0);
    const sh = shell(root, 'ce', 'Dirige ta cellule bleue. Mange les points et les cellules plus petites que toi. Fuis les plus grosses !', 'Souris : ta cellule suit le pointeur. Téléphone : garde le doigt posé et glisse. Clavier : flèches.');
    lv = MJ.diff(root, 'cel_lv', 1, v => { lv = v; if (state !== 'run') reset(); });
    const R = m => Math.sqrt(m) * 4, spd = r => 430 / Math.pow(r, .35);
    const newPel = () => ({ x: Math.random() * W, y: Math.random() * W, h: rnd(360) });
    const cell = (name, m, h) => ({ name, m, h, x: 150 + Math.random() * (W - 300), y: 150 + Math.random() * (W - 300), tx: 0, ty: 0, t: 0 });
    const stats = () => ui.stats([['Masse', Math.floor(me.m)], ['Record', best]]);
    const all = () => state === 'run' ? [me, ...bots] : bots;
    function reset() { NB = NBS[lv]; me = cell('Toi', 10, 225); me.me = true; me.x = me.y = W / 2; bots = NAMES.slice(0, NB).map(n => { const c = cell(n, 8 + Math.random() * 40, rnd(360)); while (Math.hypot(c.x - me.x, c.y - me.y) < 450) { c.x = 150 + Math.random() * (W - 300); c.y = 150 + Math.random() * (W - 300); } return c; }); pel = Array.from({ length: NP }, newPel); maxM = 10; stats(); }
    function respawn(b) { b.m = 8 + Math.random() * 20; do { b.x = 150 + Math.random() * (W - 300); b.y = 150 + Math.random() * (W - 300); } while (Math.hypot(b.x - me.x, b.y - me.y) < 500); }
    function ai(b, dt) {
      b.t -= dt; if (b.t > 0) return; b.t = .2 + Math.random() * .3;
      const r = R(b.m); let fx = 0, fy = 0, threat = false, prey = null, pd = 1e9;
      for (const o of all()) {
        if (o === b) continue; const d = Math.hypot(o.x - b.x, o.y - b.y) || 1, ro = R(o.m);
        if (ro > r * 1.12 && d < 240 + ro) { fx += (b.x - o.x) / d; fy += (b.y - o.y) / d; threat = true; }
        else if (r > ro * 1.12 && d < 320 && d < pd) { pd = d; prey = o; }
      }
      if (threat) { b.tx = fx; b.ty = fy; }
      else if (prey) { b.tx = prey.x - b.x; b.ty = prey.y - b.y; }
      else { let bp = pel[0], bd = 1e9; for (let k = 0; k < 40; k++) { const p = pel[rnd(pel.length)], d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; bp = p; } } b.tx = bp.x - b.x; b.ty = bp.y - b.y; }
      if (b.x < 200) b.tx += 3; if (b.x > W - 200) b.tx -= 3; if (b.y < 200) b.ty += 3; if (b.y > W - 200) b.ty -= 3;
    }
    function move(c, dx, dy, k, dt) {
      const l = Math.hypot(dx, dy); if (l < 1) return; const r = R(c.m), v = spd(r) * k;
      c.x = clamp(c.x + dx / l * v * dt, r, W - r); c.y = clamp(c.y + dy / l * v * dt, r, W - r);
    }
    function step(dt) {
      if (state === 'run') { const v = ctl.vec(); move(me, v.x, v.y, Math.min(1, Math.hypot(v.x, v.y) / 60), dt); }
      bots.forEach(b => { ai(b, dt); move(b, b.tx, b.ty, BSP[lv], dt); });
      const cs = all();
      for (const c of cs) {
        const r = R(c.m);
        for (const p of pel) if (Math.abs(p.x - c.x) < r && Math.abs(p.y - c.y) < r && Math.hypot(p.x - c.x, p.y - c.y) < r) { c.m += 1; Object.assign(p, newPel()); if (c === me) MJ.pop(2); }
        if (c.m > 60) c.m -= c.m * .004 * dt;
      }
      for (const a of cs) for (const b of cs) {
        if (a === b || (state === 'run' && (a.dead || b.dead))) continue;
        const ra = R(a.m), rb = R(b.m);
        if (ra > rb * 1.12 && Math.hypot(a.x - b.x, a.y - b.y) < ra - rb * .35) {
          a.m += b.m * .9;
          if (b === me) { me.dead = true; return end(a.name); }
          if (a === me) MJ.tone(330 + Math.min(600, b.m * 4), .15, 'sine', .12);
          respawn(b);
        }
      }
      if (state === 'run') { maxM = Math.max(maxM, me.m); acc += dt; if (acc > .25) { acc = 0; stats(); } }
      const tz = clamp(Math.pow(20 / R(me.m), .45), .42, 1.1); zoom += (tz - zoom) * Math.min(1, dt * 2);
    }
    function end(by) {
      state = 'over'; const m = Math.floor(maxM); if (m > best) { best = m; store.set('cel_best', best); }
      MJ.tone(150, .4, 'sawtooth', .08); stats();
      sh.txt.textContent = by + ' t’a mangé ! Masse max : ' + m + '. Record : ' + best + '.'; sh.go.textContent = 'Rejouer'; sh.ov.hidden = false;
    }
    function draw() {
      const ctx = st.ctx; if (!me) return;
      ctx.fillStyle = dark ? '#16142a' : '#f4f0e4'; ctx.fillRect(0, 0, LW, LH);
      ctx.save(); ctx.translate(LW / 2, LH / 2); ctx.scale(zoom, zoom); ctx.translate(-me.x, -me.y);
      const vw = LW / 2 / zoom + 60, vh = LH / 2 / zoom + 60, x0 = me.x - vw, x1 = me.x + vw, y0 = me.y - vh, y1 = me.y + vh;
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; ctx.lineWidth = 1 / zoom; ctx.beginPath();
      for (let x = Math.max(0, Math.floor(x0 / 50) * 50); x <= Math.min(W, x1); x += 50) { ctx.moveTo(x, Math.max(0, y0)); ctx.lineTo(x, Math.min(W, y1)); }
      for (let y = Math.max(0, Math.floor(y0 / 50) * 50); y <= Math.min(W, y1); y += 50) { ctx.moveTo(Math.max(0, x0), y); ctx.lineTo(Math.min(W, x1), y); }
      ctx.stroke();
      ctx.strokeStyle = MJ.col('--c1'); ctx.lineWidth = 6; ctx.strokeRect(0, 0, W, W);
      for (const p of pel) if (p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) { ctx.fillStyle = 'hsl(' + p.h + ' 80% 60%)'; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
      const cs = all().slice().sort((a, b) => a.m - b.m);
      for (const c of cs) {
        const r = R(c.m); if (c.x + r < x0 || c.x - r > x1 || c.y + r < y0 || c.y - r > y1) continue;
        ctx.fillStyle = 'hsl(' + c.h + ' 75% 58%)'; ctx.strokeStyle = 'hsl(' + c.h + ' 70% 38%)'; ctx.lineWidth = Math.max(3, r * .08);
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.fill(); ctx.stroke();
        if (r > 14) { ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.max(10, r * .42) + 'px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeText(c.name, c.x, c.y); ctx.fillText(c.name, c.x, c.y); ctx.textBaseline = 'alphabetic'; }
      }
      ctx.restore();
      leaderboard(ctx, all().slice().sort((a, b) => b.m - a.m).slice(0, 5).map(c => ({ name: c.name, v: Math.floor(c.m), me: c.me })));
    }
    reset();
    const st = MJ.stage(sh.box, LW, LH, draw), ctl = control(sh.box, st);
    const stop = loopOf(step, draw), off = MJ.onTheme(() => { dark = isDark(); });
    sh.go.onclick = () => { reset(); state = 'run'; sh.ov.hidden = true; };
    return { key(e) { if (ctl.key(e, 1)) return true; if (e.key === ' ' && state !== 'run') { sh.go.click(); return true; } }, keyup(e) { ctl.key(e, 0); }, cleanup() { stop(); st.stop(); off(); } };
  }
});

/* ---------- Serpents ---------- */
MJ.add('serpents', {
  name: 'Serpents', c: '--c5', group: 'io', desc: 'Grandis dans l’arène et fais foncer les autres dans ton corps.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect width="200" height="120" fill="#1b1838" opacity=".55"/><g fill="none" stroke-linecap="round"><path d="M20 90C50 60 70 100 100 70S150 40 170 60" stroke="#ffd23f" stroke-width="14"/><path d="M30 24C60 40 90 20 120 30" stroke="#22b573" stroke-width="10"/></g><circle cx="170" cy="60" r="10" fill="#ffd23f"/><circle cx="173" cy="56" r="3" fill="#fff"/><circle cx="173" cy="64" r="3" fill="#fff"/><circle cx="174" cy="56" r="1.5" fill="#1d1a2f"/><circle cx="174" cy="64" r="1.5" fill="#1d1a2f"/><g fill="#ff6fb5"><circle cx="60" cy="40" r="3"/><circle cx="150" cy="96" r="3"/><circle cx="130" cy="90" r="3"/><circle cx="40" cy="60" r="3"/></g></svg>',
  rec() { const b = store.get('ser_best', 0); return b ? 'Record : longueur ' + b : null; },
  init(root) {
    const WR = 1300, SP = 6, NBS = [5, 9, 12, 15], NF = 420, TR = 4; let NB = 9, lv = 1;
    let snakes, food, me, state = 'idle', zoom = 1, boostHeld = false, acc = 0, maxL = 0, best = store.get('ser_best', 0);
    const sh = shell(root, 'se', 'Ton serpent suit ton doigt ou ta souris. Mange les points pour grandir. Si ta tête touche un autre serpent, c’est perdu.', 'Turbo : maintiens le bouton, le clic de la souris ou Espace. Il te fait perdre un peu de longueur.', '<button class="btn alt" id="seboost">Turbo (maintenir)</button>');
    lv = MJ.diff(root, 'ser_lv', 1, v => { lv = v; if (state !== 'run') reset(); });
    const wid = s => Math.min(17, 6 + s.len * .035);
    const disc = () => { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * (WR - 30); return { x: Math.cos(a) * d, y: Math.sin(a) * d }; };
    const newFood = (p = disc(), v = 1) => ({ x: p.x, y: p.y, v, h: rnd(360), keep: v === 1 });
    function snake(name, h, len, isMe) {
      const p = isMe ? { x: 0, y: 0 } : disc(), ang = Math.random() * 6.283, pts = [];
      for (let i = 0; i < len; i++) pts.push({ x: p.x - Math.cos(ang) * i * SP, y: p.y - Math.sin(ang) * i * SP });
      return { name, h, pts, len, ang, target: ang, me: isMe, t: 0, alive: true, rt: 0, bt: 0, boost: false };
    }
    const stats = () => ui.stats([['Longueur', me ? Math.floor(me.len) : 0], ['Record', best]]);
    function reset() { NB = NBS[lv]; me = snake('Toi', 48, 30, true); snakes = [me, ...shuffle(NAMES.slice()).slice(0, NB).map(n => snake(n, rnd(360), 20 + rnd(80), false))]; food = Array.from({ length: NF }, () => newFood()); maxL = 30; stats(); }
    function kill(s) {
      s.alive = false; s.rt = 1.6;
      for (let i = 0; i < s.pts.length; i += 2) food.push(newFood({ x: s.pts[i].x + (Math.random() - .5) * 8, y: s.pts[i].y + (Math.random() - .5) * 8 }, 2));
      if (s === me && state === 'run') end();
    }
    function revive(s) { const n = snake(s.name, s.h, 20 + rnd(40), false); Object.assign(s, n); }
    function ai(s, dt) {
      s.t -= dt; if (s.t > 0) return; s.t = .12;
      const h = s.pts[0], w = wid(s), lx = h.x + Math.cos(s.ang) * 70, ly = h.y + Math.sin(s.ang) * 70;
      let danger = Math.hypot(lx, ly) > WR - 50;
      if (danger) { s.target = Math.atan2(-h.y, -h.x); return; }
      for (const o of snakes) { if (o === s || !o.alive) continue; const ow = wid(o); for (let i = 0; i < o.pts.length; i += 3) { const p = o.pts[i]; if (Math.abs(p.x - lx) < 40 && Math.hypot(p.x - lx, p.y - ly) < ow + w + 14) { danger = true; break; } } if (danger) break; }
      if (danger) { s.target = s.ang + (Math.random() < .5 ? 1.7 : -1.7); return; }
      let bf = null, bd = 300;
      for (let k = 0; k < 50; k++) { const f = food[rnd(food.length)], d = Math.hypot(f.x - h.x, f.y - h.y); if (d < bd) { bd = d; bf = f; } }
      s.target = bf ? Math.atan2(bf.y - h.y, bf.x - h.x) : s.ang + (Math.random() - .5) * .8;
    }
    function step(dt) {
      for (const s of snakes) {
        if (!s.alive) { if (!s.me) { s.rt -= dt; if (s.rt <= 0) revive(s); } continue; }
        if (s.me) { if (state !== 'run') continue; const v = ctl.vec(); if (Math.hypot(v.x, v.y) > 8) s.target = Math.atan2(v.y, v.x); s.boost = (boostHeld || (ctl.down && ctl.mouse)) && s.len > 12; }
        else ai(s, dt);
        let df = s.target - s.ang; df = Math.atan2(Math.sin(df), Math.cos(df)); s.ang += clamp(df, -TR * dt, TR * dt);
        const v = s.boost ? 260 : 140, h = s.pts[0];
        h.x += Math.cos(s.ang) * v * dt; h.y += Math.sin(s.ang) * v * dt;
        for (let i = 1; i < s.pts.length; i++) { const a = s.pts[i - 1], b = s.pts[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d > SP) { b.x = a.x + dx / d * SP; b.y = a.y + dy / d * SP; } }
        if (s.boost) { s.bt += dt; if (s.bt > .12) { s.bt = 0; s.len -= 1; const t = s.pts[s.pts.length - 1]; food.push(newFood({ x: t.x, y: t.y }, 1)); food[food.length - 1].keep = false; } }
        const n = Math.floor(s.len); while (s.pts.length < n) { const t = s.pts[s.pts.length - 1]; s.pts.push({ x: t.x, y: t.y }); } while (s.pts.length > n) s.pts.pop();
        if (Math.hypot(h.x, h.y) > WR) { kill(s); continue; }
        const w = wid(s);
        for (let i = food.length - 1; i >= 0; i--) {
          const f = food[i]; if (Math.abs(f.x - h.x) > w + 10 || Math.abs(f.y - h.y) > w + 10) continue;
          if (Math.hypot(f.x - h.x, f.y - h.y) < w + 8) { s.len += f.v * .7; if (s.me) MJ.pop(2.2); if (f.keep) Object.assign(f, newFood()); else food.splice(i, 1); }
        }
      }
      for (const s of snakes) {
        if (!s.alive) continue; const h = s.pts[0], w = wid(s);
        for (const o of snakes) {
          if (o === s || !o.alive) continue; const ow = wid(o);
          for (let i = 0; i < o.pts.length; i++) { const p = o.pts[i]; if (Math.abs(p.x - h.x) > 40 || Math.abs(p.y - h.y) > 40) continue; if (Math.hypot(p.x - h.x, p.y - h.y) < (w + ow) * .62) { if (o.me && state === 'run') MJ.tone(660, .15); kill(s); break; } }
          if (!s.alive) break;
        }
      }
      if (food.length > NF * 2.5) food.splice(NF, food.length - NF * 2.5);
      if (state === 'run' && me.alive) { maxL = Math.max(maxL, me.len); acc += dt; if (acc > .25) { acc = 0; stats(); } }
      const tz = clamp(1.05 - (me.len - 30) * .0018, .5, 1.05); zoom += (tz - zoom) * Math.min(1, dt * 2);
    }
    function end() {
      state = 'over'; const l = Math.floor(maxL); if (l > best) { best = l; store.set('ser_best', best); }
      MJ.tone(150, .4, 'sawtooth', .08); stats();
      sh.txt.textContent = 'Boum ! Longueur max : ' + l + '. Record : ' + best + '.'; sh.go.textContent = 'Rejouer'; sh.ov.hidden = false;
    }
    function draw() {
      const ctx = st.ctx; if (!me) return; const cam = me.pts[0];
      ctx.fillStyle = '#100e22'; ctx.fillRect(0, 0, LW, LH);
      ctx.save(); ctx.translate(LW / 2, LH / 2); ctx.scale(zoom, zoom); ctx.translate(-cam.x, -cam.y);
      const vw = LW / 2 / zoom + 40, vh = LH / 2 / zoom + 40;
      ctx.fillStyle = '#1b1838'; ctx.beginPath(); ctx.arc(0, 0, WR, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.06)';
      for (let x = Math.floor((cam.x - vw) / 40) * 40; x < cam.x + vw; x += 40) for (let y = Math.floor((cam.y - vh) / 40) * 40; y < cam.y + vh; y += 40) if (x * x + y * y < WR * WR) ctx.fillRect(x, y, 3, 3);
      ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, WR, 0, 7); ctx.stroke();
      for (const f of food) { if (Math.abs(f.x - cam.x) > vw || Math.abs(f.y - cam.y) > vh) continue; ctx.fillStyle = 'hsl(' + f.h + ' 90% 65%)'; ctx.beginPath(); ctx.arc(f.x, f.y, f.v > 1 ? 5.5 : 4, 0, 7); ctx.fill(); }
      for (const s of snakes) {
        if (!s.alive) continue; const w = wid(s);
        for (let i = s.pts.length - 1; i >= 0; i--) { const p = s.pts[i]; if (Math.abs(p.x - cam.x) > vw || Math.abs(p.y - cam.y) > vh) continue; ctx.fillStyle = 'hsl(' + s.h + ' 80% ' + (i % 6 < 3 ? 58 : 50) + '%)'; ctx.beginPath(); ctx.arc(p.x, p.y, w, 0, 7); ctx.fill(); }
        const h = s.pts[0], px = -Math.sin(s.ang), py = Math.cos(s.ang);
        if (s.boost) { ctx.strokeStyle = 'hsla(' + s.h + ',90%,75%,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(h.x, h.y, w + 4, 0, 7); ctx.stroke(); }
        for (const sg of [-1, 1]) { const ex = h.x + Math.cos(s.ang) * w * .35 + px * sg * w * .5, ey = h.y + Math.sin(s.ang) * w * .35 + py * sg * w * .5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, w * .38, 0, 7); ctx.fill(); ctx.fillStyle = '#1d1a2f'; ctx.beginPath(); ctx.arc(ex + Math.cos(s.ang) * w * .15, ey + Math.sin(s.ang) * w * .15, w * .2, 0, 7); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '700 11px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(s.name, h.x, h.y - w - 8);
      }
      ctx.restore();
      leaderboard(ctx, snakes.filter(s => s.alive).sort((a, b) => b.len - a.len).slice(0, 5).map(s => ({ name: s.name, v: Math.floor(s.len), me: s.me })));
    }
    reset();
    const st = MJ.stage(sh.box, LW, LH, draw), ctl = control(sh.box, st);
    sh.box.addEventListener('pointerdown', e => { ctl.mouse = e.pointerType === 'mouse'; });
    const bb = root.querySelector('#seboost');
    bb.addEventListener('pointerdown', e => { e.preventDefault(); boostHeld = true; });
    const rel = () => { boostHeld = false; }; bb.addEventListener('pointerup', rel); bb.addEventListener('pointerleave', rel); bb.addEventListener('pointercancel', rel);
    const stop = loopOf(step, draw);
    sh.go.onclick = () => { reset(); state = 'run'; sh.ov.hidden = true; };
    return {
      key(e) { if (ctl.key(e, 1)) return true; if (e.key === ' ') { if (state !== 'run') sh.go.click(); else boostHeld = true; return true; } },
      keyup(e) { ctl.key(e, 0); if (e.key === ' ') boostHeld = false; },
      cleanup() { stop(); st.stop(); }
    };
  }
});

/* ---------- Territoire ---------- */
MJ.add('territoire', {
  name: 'Territoire', c: '--c6', group: 'io', desc: 'Sors de ta zone, trace une boucle et capture la carte.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="20" y="20" width="60" height="52" fill="#8fadff" stroke="#1d1a2f" stroke-width="3"/><path d="M80 34H130V86H58V72" fill="none" stroke="#4d7cff" stroke-width="9" stroke-linejoin="round" opacity=".75"/><rect x="50" y="64" width="16" height="16" rx="4" fill="#2c48b8" stroke="#fff" stroke-width="3"/><rect x="140" y="60" width="44" height="44" fill="#ffe08a" stroke="#1d1a2f" stroke-width="3"/><rect x="152" y="40" width="14" height="14" rx="4" fill="#e0a800" stroke="#fff" stroke-width="3"/></svg>',
  rec() { const b = store.get('ter_best', 0); return b ? 'Record : ' + b + ' % de la carte' : null; },
  init(root) {
    const G = 56, CS = 18, NBS = [3, 5, 6, 6], BSPD = [4.6, 5.6, 6.1, 6.6]; let NB = 6, lv = 1;
    const own = new Int8Array(G * G), trail = new Int8Array(G * G);
    let players, me, state = 'idle', pct = {}, acc = 0, maxP = 0, dark = isDark(), best = store.get('ter_best', 0);
    const sh = shell(root, 'te', 'Sors de ta zone en laissant une trace, puis reviens pour capturer tout ce que tu as entouré. Si quelqu’un touche ta trace, tu perds !', 'Flèches, glisser du doigt, ou touche le côté de l’écran où tu veux aller.');
    lv = MJ.diff(root, 'ter_lv', 1, v => { lv = v; if (state !== 'run') reset(); });
    const stats = () => ui.stats([['Carte', (pct[1] || 0).toFixed(1) + ' %'], ['Record', best + ' %']]);
    const opp = (a, b) => a[0] === -b[0] && a[1] === -b[1];
    const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    function spawn(p) {
      let cx, cy, k = 0;
      do { cx = 4 + rnd(G - 8); cy = 4 + rnd(G - 8); k++; } while (k < 80 && !area(cx, cy, () => true));
      for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) own[y * G + x] = p.id;
      Object.assign(p, { cx, cy, nx: cx + 1, ny: cy, prog: 0, dir: [1, 0], queued: null, alive: true, trailLen: 0, home: { x: cx, y: cy }, steps: 0, plan: null });
    }
    function area(cx, cy) { for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) if (own[y * G + x] || trail[y * G + x]) return false; return true; }
    function reset() {
      own.fill(0); trail.fill(0); NB = NBS[lv];
      players = [{ id: 1, name: 'Toi', h: 225, me: true, sp: 6.5 }, ...shuffle(NAMES.slice()).slice(0, NB).map((n, i) => ({ id: i + 2, name: n, h: [0, 40, 130, 280, 320, 175][i], sp: BSPD[lv] }))];
      players.forEach(spawn); me = players[0]; maxP = 0; count(); stats();
    }
    function count() { pct = {}; for (let i = 0; i < own.length; i++) if (own[i]) pct[own[i]] = (pct[own[i]] || 0) + 1; for (const k in pct) pct[k] = pct[k] / own.length * 100; }
    function kill(p) {
      if (!p.alive) return; p.alive = false; p.rt = 2;
      for (let i = 0; i < own.length; i++) { if (own[i] === p.id) own[i] = 0; if (trail[i] === p.id) trail[i] = 0; }
      if (p.me && state === 'run') end(); else if (state === 'run') MJ.tone(660, .15);
    }
    function capture(p) {
      for (let i = 0; i < trail.length; i++) if (trail[i] === p.id) { trail[i] = 0; own[i] = p.id; }
      const seen = new Uint8Array(G * G), q = [];
      for (let i = 0; i < G; i++) for (const c of [i, (G - 1) * G + i, i * G, i * G + G - 1]) if (own[c] !== p.id && !seen[c]) { seen[c] = 1; q.push(c); }
      while (q.length) { const c = q.pop(), x = c % G, y = (c - x) / G; for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= G || ny >= G) continue; const n = ny * G + nx; if (!seen[n] && own[n] !== p.id) { seen[n] = 1; q.push(n); } } }
      for (let i = 0; i < own.length; i++) if (!seen[i] && own[i] !== p.id) { if (trail[i]) { const v = players.find(o => o.id === trail[i]); if (v) kill(v); } own[i] = p.id; }
      p.trailLen = 0; if (p.me) MJ.tone(784, .25, 'sine', .14);
    }
    const safe = (p, d) => { const x = p.cx + d[0], y = p.cy + d[1]; return x >= 0 && y >= 0 && x < G && y < G && trail[y * G + x] !== p.id; };
    const rot = (d, s) => s > 0 ? [-d[1], d[0]] : [d[1], -d[0]];
    function homeDir(p) { const dx = p.home.x - p.cx, dy = p.home.y - p.cy; const a = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy) || 1], b = Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dy) || 1] : [Math.sign(dx) || 1, 0]; return opp(a, p.dir) ? b : a; }
    function think(p) {
      const inside = own[p.cy * G + p.cx] === p.id; let want = p.dir;
      if (inside) { p.steps = 0; p.plan = null; if (Math.random() < .3) want = DIRS[rnd(4)]; }
      else {
        p.steps++; if (!p.plan) p.plan = { a: 3 + rnd(6), b: 3 + rnd(7), t: Math.random() < .5 ? 1 : -1 };
        if (p.steps === p.plan.a) want = rot(p.dir, p.plan.t);
        if (p.steps >= p.plan.a + p.plan.b || p.trailLen > 26) want = homeDir(p);
        if (me.alive && p.trailLen > 0) { const dm = Math.abs(me.cx - p.cx) + Math.abs(me.cy - p.cy); if (dm < 4) want = homeDir(p); }
      }
      const opts = [want, ...shuffle(DIRS.slice())].filter(d => !opp(d, p.dir) && safe(p, d));
      if (opts.length) p.dir = opts[0];
    }
    function arrive(p) {
      p.cx = p.nx; p.cy = p.ny; const i = p.cy * G + p.cx;
      const tr = trail[i]; if (tr) { const v = players.find(o => o.id === tr); if (v) kill(v); if (!p.alive) return; }
      if (own[i] === p.id) { if (p.trailLen > 0) capture(p); } else { trail[i] = p.id; p.trailLen++; }
      if (p.me) { if (p.queued && !opp(p.queued, p.dir)) p.dir = p.queued; p.queued = null; } else think(p);
      p.nx = p.cx + p.dir[0]; p.ny = p.cy + p.dir[1];
      if (p.nx < 0 || p.ny < 0 || p.nx >= G || p.ny >= G) { if (p.me) kill(p); else { p.dir = rot(p.dir, 1); p.nx = p.cx + p.dir[0]; p.ny = p.cy + p.dir[1]; if (p.nx < 0 || p.ny < 0 || p.nx >= G || p.ny >= G) kill(p); } }
    }
    function step(dt) {
      for (const p of players) {
        if (!p.alive) { if (!p.me) { p.rt -= dt; if (p.rt <= 0) spawn(p); } continue; }
        if (p.me && state !== 'run') continue;
        p.prog += p.sp * dt;
        while (p.prog >= 1 && p.alive) { p.prog -= 1; arrive(p); }
      }
      acc += dt; if (acc > .4) { acc = 0; count(); if (state === 'run' && me.alive) { maxP = Math.max(maxP, pct[1] || 0); stats(); } }
    }
    function end() {
      state = 'over'; const v = Math.round(maxP * 10) / 10; if (v > best) { best = v; store.set('ter_best', best); }
      MJ.tone(150, .4, 'sawtooth', .08);
      sh.txt.textContent = 'Trace coupée ! Tu as eu jusqu’à ' + v + ' % de la carte. Record : ' + best + ' %.'; sh.go.textContent = 'Rejouer'; sh.ov.hidden = false;
    }
    const pos = p => ({ x: (p.cx + (p.nx - p.cx) * (p.alive ? p.prog : 0) + .5) * CS, y: (p.cy + (p.ny - p.cy) * (p.alive ? p.prog : 0) + .5) * CS });
    function draw() {
      const ctx = st.ctx; if (!players) return;
      const cam = pos(me), byId = {}; players.forEach(p => byId[p.id] = p);
      ctx.fillStyle = dark ? '#0d0c1a' : '#3a3550'; ctx.fillRect(0, 0, LW, LH);
      ctx.save(); ctx.translate(Math.round(LW / 2 - cam.x), Math.round(LH / 2 - cam.y));
      const x0 = Math.max(0, Math.floor((cam.x - LW / 2) / CS) - 1), x1 = Math.min(G - 1, Math.ceil((cam.x + LW / 2) / CS) + 1), y0 = Math.max(0, Math.floor((cam.y - LH / 2) / CS) - 1), y1 = Math.min(G - 1, Math.ceil((cam.y + LH / 2) / CS) + 1);
      ctx.fillStyle = dark ? '#1d1a33' : '#fbf7ec'; ctx.fillRect(0, 0, G * CS, G * CS);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * G + x, o = own[i], t = trail[i];
        if (o && byId[o]) { ctx.fillStyle = 'hsl(' + byId[o].h + ' 75% ' + (dark ? 38 : 76) + '%)'; ctx.fillRect(x * CS, y * CS, CS, CS); }
        if (t && byId[t]) { ctx.fillStyle = 'hsla(' + byId[t].h + ',80%,55%,.75)'; ctx.fillRect(x * CS + 3, y * CS + 3, CS - 6, CS - 6); }
        else if (!o && (x + y) % 2) { ctx.fillStyle = dark ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.03)'; ctx.fillRect(x * CS, y * CS, CS, CS); }
      }
      for (const p of players) {
        if (!p.alive) continue; const q = pos(p);
        if (Math.abs(q.x - cam.x) > LW || Math.abs(q.y - cam.y) > LH) continue;
        ctx.fillStyle = 'hsl(' + p.h + ' 75% 42%)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; MJ.rr(ctx, q.x - 9, q.y - 9, 18, 18, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = dark ? '#fff' : '#1d1a2f'; ctx.font = '700 11px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.name, q.x, q.y - 14);
      }
      ctx.restore();
      leaderboard(ctx, players.filter(p => pct[p.id]).sort((a, b) => (pct[b.id] || 0) - (pct[a.id] || 0)).slice(0, 5).map(p => ({ name: p.name, v: pct[p.id].toFixed(1) + '%', me: p.me })));
    }
    reset();
    const st = MJ.stage(sh.box, LW, LH, draw), stop = loopOf(step, draw), off = MJ.onTheme(() => { dark = isDark(); });
    const D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
    const steer = d => { if (state === 'run') me.queued = D[d]; };
    MJ.swipe(sh.box, steer);
    sh.box.addEventListener('pointerdown', e => { if (e.target.closest('.over') || e.pointerType === 'touch') return; const p = st.pos(e), dx = p.x - LW / 2, dy = p.y - LH / 2; steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
    sh.go.onclick = () => { reset(); state = 'run'; sh.ov.hidden = true; };
    return { key(e) { const d = MJ.KEYS[e.key]; if (d) { steer(d); return true; } if (e.key === ' ' && state !== 'run') { sh.go.click(); return true; } }, cleanup() { stop(); st.stop(); off(); } };
  }
});

/* ---------- Trou gourmand ---------- */
MJ.add('trou', {
  name: 'Trou gourmand', c: '--c7', group: 'io', desc: 'Avale la ville et grossis plus vite que les autres trous en 2 minutes.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="0" y="54" width="200" height="16" fill="#8b879c"/><rect x="18" y="12" width="34" height="34" fill="#fffdf5" stroke="#1d1a2f" stroke-width="3"/><rect x="150" y="76" width="36" height="30" fill="#ffe08a" stroke="#1d1a2f" stroke-width="3"/><circle cx="160" cy="28" r="12" fill="#22b573" stroke="#1d1a2f" stroke-width="3"/><rect x="112" y="57" width="20" height="11" rx="3" fill="#ff5d5d" stroke="#1d1a2f" stroke-width="2"/><circle cx="84" cy="80" r="26" fill="#13111f" stroke="#ffd23f" stroke-width="5"/><rect x="72" y="74" width="12" height="7" rx="2" fill="#4d7cff" transform="rotate(30 78 77)" opacity=".8"/></svg>',
  rec() { const b = store.get('trou_best', 0); return b ? 'Record : taille ' + b : null; },
  init(root) {
    const W = 1600, NBS = [3, 4, 5, 5], HSP = [.7, .85, .95, 1.05], TIME = 120, BLOCK = 200, ROAD = 44; let NB = 5, lv = 1;
    let holes, objs, me, state = 'idle', timeLeft = TIME, zoom = 1.2, acc = 0, dark = isDark(), best = store.get('trou_best', 0);
    const sh = shell(root, 'tr', 'Tu es un trou. Passe sous les objets plus petits que toi pour les avaler et grossir. Avale aussi les trous plus petits, mais méfie-toi des plus gros !', 'Souris : le trou suit le pointeur. Téléphone : garde le doigt posé et glisse. Clavier : flèches.');
    lv = MJ.diff(root, 'trou_lv', 1, v => { lv = v; if (state !== 'run') reset(); });
    const KINDS = [
      { k: 'cone', s: 6, c: '#ff9f1c' }, { k: 'bench', s: 9, c: '#9c6b3f' }, { k: 'bush', s: 10, c: '#22b573' }, { k: 'tree', s: 15, c: '#16955c' },
      { k: 'car', s: 19, c: null }, { k: 'kiosk', s: 24, c: '#ff6fb5' }, { k: 'house', s: 36, c: null }, { k: 'tower', s: 58, c: null }
    ];
    const CARS = ['#ff5d5d', '#4d7cff', '#ffd23f', '#fffdf5', '#7b3ff2', '#14a3b8'];
    const HOUSES = ['#fff1c9', '#ffd6e0', '#cfe0ff', '#d9f3e4'];
    const size = h => Math.round(h.r);
    const stats = () => ui.stats([['Taille', me ? size(me) : 0], ['Temps', Math.ceil(timeLeft) + ' s'], ['Record', best]]);
    function build() {
      objs = [];
      for (let bx = 0; bx < W; bx += BLOCK) for (let by = 0; by < W; by += BLOCK) {
        const x0 = bx + ROAD / 2, y0 = by + ROAD / 2, sz = BLOCK - ROAD, kind = Math.random();
        if (kind < .22) { objs.push(mk(KINDS[7], x0 + sz / 2, y0 + sz / 2, { col: ['#cfd3dc', '#b8c4e0', '#e4d4f5'][rnd(3)] })); for (let k = 0; k < 4; k++) objs.push(mk(KINDS[rnd(3)], x0 + 10 + Math.random() * (sz - 20), y0 + (k < 2 ? 8 : sz - 8))); }
        else if (kind < .6) { for (const [dx, dy] of [[.28, .28], [.72, .28], [.28, .72], [.72, .72]]) objs.push(mk(KINDS[6], x0 + sz * dx, y0 + sz * dy, { col: HOUSES[rnd(4)] })); for (let k = 0; k < 5; k++) objs.push(mk(KINDS[1 + rnd(3)], x0 + Math.random() * sz, y0 + Math.random() * sz)); }
        else { for (let k = 0; k < 9; k++) objs.push(mk(KINDS[2 + rnd(2)], x0 + 12 + Math.random() * (sz - 24), y0 + 12 + Math.random() * (sz - 24))); objs.push(mk(KINDS[5], x0 + sz / 2, y0 + sz / 2)); for (let k = 0; k < 6; k++) objs.push(mk(KINDS[rnd(2)], x0 + Math.random() * sz, y0 + Math.random() * sz)); }
      }
      for (let k = 0; k < 70; k++) { const vert = Math.random() < .5, lane = rnd(W / BLOCK) * BLOCK + (Math.random() < .5 ? -10 : 10), along = Math.random() * W; objs.push(mk(KINDS[4], vert ? lane : along, vert ? along : lane, { col: CARS[rnd(CARS.length)], rot: vert ? Math.PI / 2 : 0 })); }
      for (let k = 0; k < 120; k++) objs.push(mk(KINDS[0], Math.random() * W, rnd(W / BLOCK) * BLOCK + (Math.random() - .5) * 30));
    }
    function mk(K, x, y, o = {}) { return { k: K.k, s: K.s, c: o.col || K.c, x: clamp(x, 10, W - 10), y: clamp(y, 10, W - 10), rot: o.rot || 0, fall: 0, into: null }; }
    const hole = (name, h, isMe) => ({ name, h, me: isMe, x: 100 + Math.random() * (W - 200), y: 100 + Math.random() * (W - 200), r: 16, area: 16 * 16, tx: 0, ty: 0, t: 0, alive: true });
    function reset() { NB = NBS[lv]; build(); me = hole('Toi', 50, true); me.x = me.y = W / 2 + BLOCK / 2 - ROAD / 2; holes = [me, ...shuffle(NAMES.slice()).slice(0, NB).map((n, i) => hole(n, [0, 130, 200, 280, 320][i], false))]; timeLeft = TIME; stats(); }
    function grow(h, a) { h.area += a; h.r = Math.sqrt(h.area); }
    function ai(h, dt) {
      h.t -= dt; if (h.t > 0) return; h.t = .3 + Math.random() * .3;
      let fx = 0, fy = 0, threat = false;
      for (const o of holes) { if (o === h || !o.alive || (o.me && state !== 'run')) continue; const d = Math.hypot(o.x - h.x, o.y - h.y) || 1; if (o.r > h.r * 1.15 && d < 160 + o.r) { fx += (h.x - o.x) / d; fy += (h.y - o.y) / d; threat = true; } else if (h.r > o.r * 1.2 && d < 220) { h.tx = o.x - h.x; h.ty = o.y - h.y; return; } }
      if (threat) { h.tx = fx; h.ty = fy; return; }
      let bo = null, bs = -1;
      for (let k = 0; k < 40; k++) { const o = objs[rnd(objs.length)]; if (o.into || o.s >= h.r * .9) continue; const d = Math.hypot(o.x - h.x, o.y - h.y), sc = o.s / (d + 40); if (sc > bs) { bs = sc; bo = o; } }
      if (bo) { h.tx = bo.x - h.x; h.ty = bo.y - h.y; } else { h.tx = W / 2 - h.x + (Math.random() - .5) * 600; h.ty = W / 2 - h.y + (Math.random() - .5) * 600; }
    }
    function move(h, dx, dy, k, dt) { const l = Math.hypot(dx, dy); if (l < 1) return; const v = (150 + Math.min(90, h.r)) * k; h.x = clamp(h.x + dx / l * v * dt, h.r * .5, W - h.r * .5); h.y = clamp(h.y + dy / l * v * dt, h.r * .5, W - h.r * .5); }
    function step(dt) {
      if (state === 'run') { const v = ctl.vec(); move(me, v.x, v.y, Math.min(1, Math.hypot(v.x, v.y) / 50), dt); timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; return end(true); } }
      for (const h of holes) if (!h.me && h.alive) { ai(h, dt); move(h, h.tx, h.ty, HSP[lv], dt); }
      const hs = holes.filter(h => h.alive && (!h.me || state === 'run'));
      for (const o of objs) {
        if (o.into) { o.fall += dt * 3.2; o.x += (o.into.x - o.x) * Math.min(1, dt * 8); o.y += (o.into.y - o.y) * Math.min(1, dt * 8); continue; }
        for (const h of hs) {
          if (o.s < h.r * .9 && Math.abs(o.x - h.x) < h.r && Math.abs(o.y - h.y) < h.r && Math.hypot(o.x - h.x, o.y - h.y) < h.r - o.s * .3) {
            o.into = h; grow(h, o.s * o.s * .22); if (h.me) MJ.pop(Math.max(.4, 2 - o.s / 30)); break;
          }
        }
      }
      objs = objs.filter(o => o.fall < 1);
      for (const a of hs) for (const b of hs) {
        if (a === b || !a.alive || !b.alive) continue;
        if (a.r > b.r * 1.2 && Math.hypot(a.x - b.x, a.y - b.y) < a.r - b.r * .5) {
          grow(a, b.area * .5); b.alive = false;
          if (b.me) return end(false, a.name);
          if (a.me) MJ.tone(440, .2, 'sine', .12);
          setTimeout(() => { if (!holes.includes(b)) return; Object.assign(b, hole(b.name, b.h, false)); }, 3000);
        }
      }
      acc += dt; if (acc > .25 && state === 'run') { acc = 0; stats(); }
      const tz = clamp(Math.pow(22 / me.r, .55) * 1.2, .38, 1.2); zoom += (tz - zoom) * Math.min(1, dt * 1.5);
    }
    function end(timeUp, by) {
      state = 'over'; const s = size(me); if (s > best) { best = s; store.set('trou_best', best); }
      const rank = holes.filter(h => h.alive || h.me).sort((a, b) => b.r - a.r).indexOf(me) + 1;
      MJ.tone(timeUp ? 660 : 150, .4, timeUp ? 'sine' : 'sawtooth', .1); stats();
      sh.txt.textContent = (timeUp ? 'Temps écoulé ! Tu finis ' + (window.I18N && I18N.lang === 'en' ? rank + (['th', 'st', 'nd', 'rd'][rank % 10 < 4 && (rank < 11 || rank > 13) ? rank % 10 : 0]) : rank === 1 ? '1er' : rank + 'e') + ' avec une taille de ' + s + '.' : by + ' t’a avalé ! Taille : ' + s + '.') + ' Record : ' + best + '.';
      sh.go.textContent = 'Rejouer'; sh.ov.hidden = false;
    }
    function drawObj(ctx, o) {
      const sc = o.into ? 1 - o.fall : 1, s = o.s * sc; if (s <= .5) return;
      ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot + (o.into ? o.fall * 3 : 0)); ctx.strokeStyle = '#1d1a2f'; ctx.lineWidth = 1.5;
      if (o.k === 'tree' || o.k === 'bush') { ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.arc(s * .2, s * .2, s * .55, 0, 7); ctx.fill(); ctx.fillStyle = o.c; ctx.beginPath(); ctx.arc(0, 0, s * .55, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(-s * .15, -s * .15, s * .22, 0, 7); ctx.fill(); }
      else if (o.k === 'cone') { ctx.fillStyle = o.c; ctx.beginPath(); ctx.moveTo(0, -s * .6); ctx.lineTo(s * .5, s * .5); ctx.lineTo(-s * .5, s * .5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else if (o.k === 'bench') { ctx.fillStyle = o.c; ctx.fillRect(-s * .6, -s * .25, s * 1.2, s * .5); ctx.strokeRect(-s * .6, -s * .25, s * 1.2, s * .5); }
      else if (o.k === 'car') { ctx.fillStyle = o.c; MJ.rr(ctx, -s * .55, -s * .3, s * 1.1, s * .6, s * .15); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(29,26,47,.55)'; ctx.fillRect(-s * .1, -s * .22, s * .3, s * .44); }
      else if (o.k === 'kiosk') { ctx.fillStyle = o.c; ctx.beginPath(); ctx.arc(0, 0, s * .5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, s * .2, 0, 7); ctx.fill(); }
      else if (o.k === 'house') { ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(-s * .4, -s * .4, s, s); ctx.fillStyle = o.c; ctx.fillRect(-s * .5, -s * .5, s, s); ctx.strokeRect(-s * .5, -s * .5, s, s); ctx.fillStyle = '#e8364f'; ctx.fillRect(-s * .5, -s * .5, s, s * .45); ctx.strokeRect(-s * .5, -s * .5, s, s * .45); }
      else if (o.k === 'tower') { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-s * .38, -s * .38, s, s); ctx.fillStyle = o.c; ctx.fillRect(-s * .5, -s * .5, s, s); ctx.strokeRect(-s * .5, -s * .5, s, s); ctx.fillStyle = 'rgba(77,124,255,.45)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) ctx.fillRect(-s * .4 + i * s * .22, -s * .4 + j * s * .22, s * .13, s * .13); }
      ctx.restore();
    }
    function draw() {
      const ctx = st.ctx; if (!me) return;
      ctx.fillStyle = dark ? '#0d0c1a' : '#3a3550'; ctx.fillRect(0, 0, LW, LH);
      ctx.save(); ctx.translate(LW / 2, LH / 2); ctx.scale(zoom, zoom); ctx.translate(-me.x, -me.y);
      const vw = LW / 2 / zoom + 70, vh = LH / 2 / zoom + 70;
      ctx.fillStyle = dark ? '#4a4660' : '#9a97a8'; ctx.fillRect(0, 0, W, W);
      ctx.fillStyle = dark ? '#2f5c45' : '#bfe6c9';
      for (let bx = 0; bx < W; bx += BLOCK) for (let by = 0; by < W; by += BLOCK) { if (Math.abs(bx + BLOCK / 2 - me.x) > vw + BLOCK || Math.abs(by + BLOCK / 2 - me.y) > vh + BLOCK) continue; MJ.rr(ctx, bx + ROAD / 2, by + ROAD / 2, BLOCK - ROAD, BLOCK - ROAD, 10); ctx.fill(); }
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.setLineDash([12, 12]); ctx.beginPath();
      for (let x = 0; x <= W; x += BLOCK) { ctx.moveTo(x, 0); ctx.lineTo(x, W); ctx.moveTo(0, x); ctx.lineTo(W, x); }
      ctx.stroke(); ctx.setLineDash([]);
      for (const h of holes) {
        if (!h.alive || (h.me && state === 'over' && !h.alive)) continue;
        const g = ctx.createRadialGradient(h.x, h.y, h.r * .2, h.x, h.y, h.r);
        g.addColorStop(0, '#000'); g.addColorStop(.8, '#13111f'); g.addColorStop(1, '#2b2840');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 7); ctx.fill();
        ctx.strokeStyle = 'hsl(' + h.h + ' 85% 60%)'; ctx.lineWidth = Math.max(3, h.r * .08); ctx.stroke();
      }
      for (const o of objs) if (o.into && Math.abs(o.x - me.x) < vw && Math.abs(o.y - me.y) < vh) drawObj(ctx, o);
      for (const o of objs) if (!o.into && Math.abs(o.x - me.x) < vw && Math.abs(o.y - me.y) < vh) drawObj(ctx, o);
      for (const h of holes) { if (!h.alive) continue; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 3; ctx.font = '700 ' + Math.max(11, Math.min(22, h.r * .4)) + 'px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.strokeText(h.name, h.x, h.y - h.r - 8); ctx.fillText(h.name, h.x, h.y - h.r - 8); }
      ctx.restore();
      if (state === 'run') { ctx.font = '700 22px Fredoka, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 4; const tx = Math.floor(timeLeft / 60) + ':' + String(Math.floor(timeLeft % 60)).padStart(2, '0'); ctx.strokeText(tx, 12, 30); ctx.fillText(tx, 12, 30); }
      leaderboard(ctx, holes.filter(h => h.alive).sort((a, b) => b.r - a.r).slice(0, 5).map(h => ({ name: h.name, v: size(h), me: h.me })));
    }
    reset();
    const st = MJ.stage(sh.box, LW, LH, draw), ctl = control(sh.box, st);
    const stop = loopOf(step, draw), off = MJ.onTheme(() => { dark = isDark(); });
    sh.go.onclick = () => { reset(); state = 'run'; sh.ov.hidden = true; };
    return { key(e) { if (ctl.key(e, 1)) return true; if (e.key === ' ' && state !== 'run') { sh.go.click(); return true; } }, keyup(e) { ctl.key(e, 0); }, cleanup() { stop(); st.stop(); off(); } };
  }
});
})();
