/* Jeux à deux sur le même écran : Duel de réflexes, Pong à deux, Tir à la corde */
(() => {
const { ui, rnd } = MJ;
const K1 = ['a', 'q'], K2 = ['l', 'm', 'p'];
const who = e => { const k = e.key.toLowerCase(); return K1.includes(k) ? 1 : K2.includes(k) ? 2 : 0; };
const duelHTML = mid => '<div class="play"><div class="duel"><button class="dz p1" data-p="1"><b></b><span></span></button><div class="dmid">' + mid + '</div><button class="dz p2" data-p="2"><b></b><span></span></button></div><p class="hint">Sur téléphone, posez-le à plat entre vous deux. Au clavier : A pour le Joueur 1, L pour le Joueur 2.</p></div>';

/* ---------- Duel de réflexes ---------- */
MJ.add('duelrx', {
  name: 'Duel de réflexes', c: '--c7', group: 'duo', desc: 'Le premier qui touche au vert marque. Premier à 5.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true" font-family="Fredoka,sans-serif" font-weight="700" text-anchor="middle"><g stroke="#1d1a2f" stroke-width="3"><rect x="40" y="10" width="120" height="46" rx="10" fill="#22b573"/><rect x="40" y="64" width="120" height="46" rx="10" fill="#22b573"/></g><text x="100" y="42" font-size="22" fill="#fff" transform="rotate(180 100 34)">J1</text><text x="100" y="95" font-size="22" fill="#fff">J2</text><path d="M168 82l14-6M170 94h14" stroke="#fffdf5" stroke-width="4" stroke-linecap="round"/></svg>',
  rec() { return 'Sur le même écran'; },
  init(root) {
    const WIN = 5;
    let s = [0, 0, 0], state = 'idle', timer, next;
    root.innerHTML = duelHTML('<span class="dsc">0 – 0</span>');
    const z = { 1: root.querySelector('.p1'), 2: root.querySelector('.p2') }, sc = root.querySelector('.dsc');
    const stats = () => { ui.stats([['Joueur 1', s[1]], ['Joueur 2', s[2]]]); sc.textContent = s[1] + ' – ' + s[2]; };
    const set = (p, cls, b, t) => { z[p].className = 'dz p' + p + ' ' + cls; z[p].querySelector('b').textContent = b; z[p].querySelector('span').textContent = t; };
    const both = (cls, b, t) => { set(1, cls, b, t); set(2, cls, b, t); };
    function arm() { clearTimeout(timer); state = 'wait'; both('wait', 'Attends…', 'Touche seulement au vert'); timer = setTimeout(() => { state = 'go'; both('go', 'Touche !', ''); MJ.tone(880, .1); }, 1300 + Math.random() * 2700); }
    function point(p, why) {
      s[p]++; stats(); const o = 3 - p;
      set(p, 'win', 'Point !', why === 'early' ? "L'autre a touché trop tôt" : 'Plus rapide');
      set(o, 'lose', why === 'early' ? 'Trop tôt !' : 'Trop lent', '');
      MJ.tone(why === 'early' ? 200 : 660, .2, why === 'early' ? 'square' : 'sine', .1);
      if (s[p] >= WIN) { state = 'over'; set(p, 'win', 'Victoire !', s[p] + ' à ' + s[o]); set(o, 'lose', 'Perdu', 'Touchez pour une revanche'); next = setTimeout(() => { state = 'done'; }, 900); return; }
      state = 'result'; next = setTimeout(arm, 1500);
    }
    function hit(p) {
      if (state === 'idle' || state === 'done') { if (state === 'done') { s = [0, 0, 0]; stats(); } arm(); return; }
      if (state === 'wait') { clearTimeout(timer); point(3 - p, 'early'); return; }
      if (state === 'go') point(p, 'fast');
    }
    [1, 2].forEach(p => z[p].addEventListener('pointerdown', e => { e.preventDefault(); hit(p); }));
    both('', 'Prêts ?', "Touchez pour lancer le duel");
    stats();
    return { key(e) { const p = who(e); if (p && !e.repeat) { hit(p); return true; } }, cleanup() { clearTimeout(timer); clearTimeout(next); } };
  }
});

/* ---------- Tir à la corde ---------- */
MJ.add('corde', {
  name: 'Tir à la corde', c: '--c4', group: 'duo', desc: 'Tapotez le plus vite possible pour tirer la corde vers vous.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M30 60Q65 52 100 60T170 60" fill="none" stroke="#9c6b3f" stroke-width="8" stroke-linecap="round"/><path d="M30 60Q65 52 100 60T170 60" fill="none" stroke="#e8c170" stroke-width="3" stroke-dasharray="6 6"/><rect x="92" y="48" width="16" height="24" rx="4" fill="#ff5d5d" stroke="#1d1a2f" stroke-width="3"/><g stroke="#1d1a2f" stroke-width="3"><circle cx="24" cy="60" r="15" fill="#4d7cff"/><circle cx="176" cy="60" r="15" fill="#ff6fb5"/></g><path d="M70 30v60M130 30v60" stroke="#fffdf5" stroke-width="3" stroke-dasharray="4 5"/></svg>',
  rec() { return 'Sur le même écran'; },
  init(root) {
    let p = 0, state = 'idle', timers = [], wins = [0, 0, 0];
    root.innerHTML = duelHTML('<div class="rope"><i class="line"></i><i class="mark m1"></i><i class="mark m2"></i><i class="knot"></i><b class="cd"></b></div>');
    const z = { 1: root.querySelector('.p1'), 2: root.querySelector('.p2') }, knot = root.querySelector('.knot'), cd = root.querySelector('.cd');
    const stats = () => ui.stats([['Joueur 1', wins[1]], ['Joueur 2', wins[2]]]);
    const set = (q, cls, b, t) => { z[q].className = 'dz p' + q + ' ' + cls; z[q].querySelector('b').textContent = b; z[q].querySelector('span').textContent = t; };
    const draw = () => { knot.style.top = (50 - p * 40) + '%'; };
    function start() {
      timers.forEach(clearTimeout); timers = []; p = 0; draw(); state = 'count';
      set(1, '', 'Prêt', ''); set(2, '', 'Prêt', '');
      [3, 2, 1].forEach((n, k) => timers.push(setTimeout(() => { cd.textContent = n; MJ.tone(440, .1); }, k * 700)));
      timers.push(setTimeout(() => { cd.textContent = ''; state = 'run'; set(1, 'go', 'Tape !', 'Le plus vite possible'); set(2, 'go', 'Tape !', 'Le plus vite possible'); MJ.tone(880, .15); }, 2100));
    }
    function tap(q) {
      if (state === 'idle' || state === 'done') { start(); return; }
      if (state !== 'run') return;
      p += q === 1 ? .045 : -.045; draw(); MJ.pop(q === 1 ? .8 : 1.3);
      if (Math.abs(p) >= 1) {
        const w = p > 0 ? 1 : 2; wins[w]++; stats(); state = 'over';
        set(w, 'win', 'Gagné !', ''); set(3 - w, 'lose', 'Perdu', 'Touchez pour une revanche');
        MJ.tone(784, .4); timers.push(setTimeout(() => { state = 'done'; }, 900));
      }
    }
    [1, 2].forEach(q => z[q].addEventListener('pointerdown', e => { e.preventDefault(); tap(q); }));
    set(1, '', 'Joueur 1', 'Touchez pour commencer'); set(2, '', 'Joueur 2', 'Touchez pour commencer');
    draw(); stats();
    return { key(e) { const q = who(e); if (q && !e.repeat) { tap(q); return true; } }, cleanup() { timers.forEach(clearTimeout); } };
  }
});

/* ---------- Pong à deux ---------- */
MJ.add('pong', {
  name: 'Pong à deux', c: '--c3', group: 'duo', desc: 'Une raquette chacun, premier à 7 points.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="56" y="8" width="88" height="104" rx="8" fill="#13111f" stroke="#1d1a2f" stroke-width="3"/><path d="M60 60H140" stroke="#fff" stroke-width="2" stroke-dasharray="5 5" opacity=".5"/><rect x="72" y="16" width="30" height="6" rx="3" fill="#ff5d5d"/><rect x="104" y="98" width="30" height="6" rx="3" fill="#4d7cff"/><circle cx="112" cy="72" r="5" fill="#fff"/><path d="M88 30L109 68" stroke="#fff" stroke-width="2" stroke-dasharray="2 4" opacity=".6"/></svg>',
  rec() { return 'Sur le même écran'; },
  init(root) {
    const LW = 360, LH = 540, PW = 74, PH = 10, TOP = 26, BOT = LH - 26 - PH, BR = 7, WIN = 7;
    let x1 = LW / 2, x2 = LW / 2, h1 = 0, h2 = 0, ball, s1 = 0, s2 = 0, state = 'idle', raf, last = 0, pause = 0, C = {};
    const ptrs = new Map();
    root.innerHTML = '<div class="play"><div class="cbox board-box" style="aspect-ratio:2/3;background:#13111f"><canvas></canvas>' + MJ.overlay('p', 'Premier à 7 points. Joueur 1 en haut (rouge), Joueur 2 en bas (bleu).', 'Jouer') + '</div><p class="hint">Sur téléphone, chacun glisse un doigt sur sa moitié. Au clavier : Q et D pour le haut, ← et → pour le bas.</p></div>';
    const box = root.querySelector('.cbox'), ov = root.querySelector('#po'), txt = root.querySelector('#pt'), go = root.querySelector('#pb');
    const stats = () => ui.stats([['Joueur 1', s1], ['Joueur 2', s2]]);
    const loadC = () => { C = { c1: MJ.col('--c1'), c3: MJ.col('--c3') }; };
    const clamp = x => Math.max(PW / 2, Math.min(LW - PW / 2, x));
    function serve(dir) { const a = (Math.random() - .5) * .8; ball = { x: LW / 2, y: LH / 2, vx: Math.sin(a) * 280, vy: dir * Math.cos(a) * 280 }; pause = .9; }
    function bounce(px, down) {
      const sp = Math.min(720, Math.hypot(ball.vx, ball.vy) * 1.05), a = Math.max(-1, Math.min(1, (ball.x - px) / (PW / 2))) * 1.0;
      ball.vx = sp * Math.sin(a); ball.vy = (down ? 1 : -1) * sp * Math.cos(a); MJ.tone(down ? 440 : 520, .05, 'square', .06);
    }
    function step(dt) {
      x1 = clamp(x1 + h1 * 430 * dt); x2 = clamp(x2 + h2 * 430 * dt);
      if (state !== 'run') return;
      if (pause > 0) { pause -= dt; return; }
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < BR) { ball.x = BR; ball.vx = Math.abs(ball.vx); }
      if (ball.x > LW - BR) { ball.x = LW - BR; ball.vx = -Math.abs(ball.vx); }
      if (ball.vy < 0 && ball.y - BR <= TOP + PH && ball.y - BR >= TOP - 12 && Math.abs(ball.x - x1) <= PW / 2 + BR) { ball.y = TOP + PH + BR; bounce(x1, true); }
      if (ball.vy > 0 && ball.y + BR >= BOT && ball.y + BR <= BOT + PH + 12 && Math.abs(ball.x - x2) <= PW / 2 + BR) { ball.y = BOT - BR; bounce(x2, false); }
      if (ball.y < -BR) { s2++; score(-1); } else if (ball.y > LH + BR) { s1++; score(1); }
    }
    function score(dir) {
      stats(); MJ.tone(dir < 0 ? 330 : 262, .25, 'sine', .12);
      if (s1 >= WIN || s2 >= WIN) { state = 'over'; const w = s1 > s2 ? 1 : 2; txt.textContent = 'Joueur ' + w + ' gagne ' + Math.max(s1, s2) + ' à ' + Math.min(s1, s2) + ' !'; go.textContent = 'Revanche'; ov.hidden = false; return; }
      serve(dir);
    }
    function draw() {
      const ctx = st.ctx; if (!ball) return;
      ctx.fillStyle = '#13111f'; ctx.fillRect(0, 0, LW, LH);
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(0, LH / 2); ctx.lineTo(LW, LH / 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '700 72px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.14)';
      ctx.save(); ctx.translate(LW / 2, LH / 2 - 84); ctx.rotate(Math.PI); ctx.fillText(s1, 0, 0); ctx.restore();
      ctx.fillText(s2, LW / 2, LH / 2 + 84);
      ctx.fillStyle = C.c1; MJ.rr(ctx, x1 - PW / 2, TOP, PW, PH, 5); ctx.fill();
      ctx.fillStyle = C.c3; MJ.rr(ctx, x2 - PW / 2, BOT, PW, PH, 5); ctx.fill();
      if (state === 'run' || state === 'over') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ball.x, ball.y, BR, 0, 7); ctx.fill(); }
    }
    function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(.03, (t - last) / 1000 || 0); last = t; step(dt / 2); step(dt / 2); draw(); }
    serve(1); loadC();
    const st = MJ.stage(box, LW, LH, draw);
    raf = requestAnimationFrame(loop);
    const off = MJ.onTheme(loadC);
    const move = (e, side) => { const pt = st.pos(e); if (side === 1) x1 = clamp(pt.x); else x2 = clamp(pt.x); };
    box.addEventListener('pointerdown', e => { if (e.target.closest('.over')) return; const side = st.pos(e).y < LH / 2 ? 1 : 2; ptrs.set(e.pointerId, side); move(e, side); });
    box.addEventListener('pointermove', e => { const side = ptrs.get(e.pointerId) || (e.pointerType === 'mouse' ? (st.pos(e).y < LH / 2 ? 1 : 2) : 0); if (side) move(e, side); });
    const up = e => ptrs.delete(e.pointerId);
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    go.onclick = () => { s1 = 0; s2 = 0; stats(); serve(Math.random() < .5 ? 1 : -1); state = 'run'; ov.hidden = true; };
    stats();
    return {
      key(e) {
        const k = e.key.toLowerCase();
        if (k === 'q' || k === 'a') { h1 = -1; return true; } if (k === 'd') { h1 = 1; return true; }
        if (e.key === 'ArrowLeft') { h2 = -1; return true; } if (e.key === 'ArrowRight') { h2 = 1; return true; }
        if (e.key === ' ' && state !== 'run') { go.click(); return true; }
      },
      keyup(e) { const k = e.key.toLowerCase(); if ((k === 'q' || k === 'a') && h1 < 0 || k === 'd' && h1 > 0) h1 = 0; if (e.key === 'ArrowLeft' && h2 < 0 || e.key === 'ArrowRight' && h2 > 0) h2 = 0; },
      cleanup() { cancelAnimationFrame(raf); st.stop(); off(); }
    };
  }
});
})();
