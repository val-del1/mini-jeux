/* Morpion, Snake, Memory, 2048 */
(() => {
const { store, ui, rnd, shuffle, KEYS, col, swipe, plural } = MJ;

/* ---------- Morpion ---------- */
MJ.add('morpion', {
  name: 'Morpion', c: '--c1', desc: "Aligne trois croix, contre l'ordi ou à deux.",
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M82 22V98M118 22V98M48 47H152M48 73H152" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g stroke="#1d1a2f" stroke-width="7" stroke-linecap="round" fill="none"><path d="M57 27L73 43M73 27L57 43M92 52L108 68M108 52L92 68M127 77L143 93M143 77L127 93"/><circle cx="135" cy="35" r="9"/><circle cx="65" cy="85" r="9"/><circle cx="100" cy="35" r="9"/></g><path d="M54 24L146 96" stroke="#ffd23f" stroke-width="6" stroke-linecap="round" opacity=".9"/></svg>',
  rec() { const t = store.get('ttt_tally', null); return t && (t.w + t.d + t.l) ? plural(t.w, 'victoire', 'victoires') + ' sur ' + (t.w + t.d + t.l) : null; },
  init(root) {
    const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const X = '<svg viewBox="0 0 100 100"><path class="x" pathLength="1" d="M20 20L80 80"/><path class="x x2" pathLength="1" d="M80 20L20 80"/></svg>';
    const O = '<svg viewBox="0 0 100 100"><circle class="o" pathLength="1" cx="50" cy="50" r="31" transform="rotate(-90 50 50)"/></svg>';
    let b, over, turn, timer, level = store.get('ttt_level', 'difficile');
    const t = store.get('ttt_tally', { w: 0, d: 0, l: 0 }), duo = store.get('ttt_duo', { x: 0, o: 0, d: 0 });
    root.innerHTML = '<div class="play"><div class="seg" role="group" aria-label="Niveau"><button data-l="facile">Facile</button><button data-l="moyen">Moyen</button><button data-l="difficile">Difficile</button><button data-l="deux">À deux</button></div><div class="ttt board-box">' +
      Array.from({ length: 9 }, (_, i) => '<button class="cell" data-i="' + i + '" aria-label="Case ' + (i + 1) + '"></button>').join('') +
      '</div><p class="msg" id="tmsg"></p><button class="btn" id="tnew">Nouvelle partie</button></div>';
    const cells = [...root.querySelectorAll('.cell')], segs = [...root.querySelectorAll('.seg button')], msg = root.querySelector('#tmsg');
    const stats = () => level === 'deux' ? ui.stats([['Joueur 1', duo.x], ['Nuls', duo.d], ['Joueur 2', duo.o]]) : ui.stats([['Gagnées', t.w], ['Nuls', t.d], ['Perdues', t.l]]);
    const win = bb => { for (const l of L) { const [p, q, r] = l; if (bb[p] && bb[p] === bb[q] && bb[p] === bb[r]) return { w: bb[p], l }; } return bb.every(Boolean) ? { w: '=' } : null; };
    function mm(bb, p, d) {
      const r = win(bb); if (r) return r.w === 'O' ? 10 - d : r.w === 'X' ? d - 10 : 0;
      let best = p === 'O' ? -99 : 99;
      for (let i = 0; i < 9; i++) if (!bb[i]) { bb[i] = p; const s = mm(bb, p === 'O' ? 'X' : 'O', d + 1); bb[i] = ''; best = p === 'O' ? Math.max(best, s) : Math.min(best, s); }
      return best;
    }
    function aiMove() {
      const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      if (level === 'facile' && Math.random() < .6) return free[rnd(free.length)];
      if (level === 'moyen' && Math.random() < .25) return free[rnd(free.length)];
      let best = -99, move = free[0];
      for (const i of free) { b[i] = 'O'; const s = mm(b, 'X', 1); b[i] = ''; if (s > best) { best = s; move = i; } }
      return move;
    }
    function render(r) {
      cells.forEach((c, i) => {
        if (c.dataset.v !== b[i]) { c.innerHTML = b[i] === 'X' ? X : b[i] === 'O' ? O : ''; c.dataset.v = b[i]; }
        c.disabled = !!b[i] || over || (level !== 'deux' && turn !== 'X');
        c.classList.toggle('hit', !!(r && r.l && r.l.includes(i)));
      });
      segs.forEach(s => s.setAttribute('aria-pressed', s.dataset.l === level));
    }
    function end(r) {
      over = true;
      if (level === 'deux') { if (r.w === 'X') { duo.x++; msg.textContent = 'Joueur 1 (croix) gagne !'; } else if (r.w === 'O') { duo.o++; msg.textContent = 'Joueur 2 (ronds) gagne !'; } else { duo.d++; msg.textContent = 'Match nul.'; } store.set('ttt_duo', duo); stats(); return render(r); }
      if (r.w === 'X') { t.w++; msg.textContent = 'Bravo, tu as gagné !'; }
      else if (r.w === 'O') { t.l++; msg.textContent = "L'ordi gagne cette fois."; }
      else { t.d++; msg.textContent = 'Match nul.'; }
      store.set('ttt_tally', t); stats(); render(r);
    }
    function play(i) {
      if (over || b[i] || (level !== 'deux' && turn !== 'X')) return;
      if (level === 'deux') { b[i] = turn; MJ.pop(turn === 'X' ? .9 : 1.2); const rd = win(b); if (rd) return end(rd); turn = turn === 'X' ? 'O' : 'X'; msg.textContent = turn === 'X' ? 'Joueur 1, à toi (croix).' : 'Joueur 2, à toi (ronds).'; return render(); }
      b[i] = 'X'; const r = win(b); if (r) return end(r);
      turn = 'O'; msg.textContent = "L'ordi réfléchit…"; render();
      timer = setTimeout(() => {
        b[aiMove()] = 'O'; turn = 'X'; const r2 = win(b); if (r2) return end(r2);
        msg.textContent = 'À toi de jouer.'; render();
      }, 420);
    }
    function reset() { clearTimeout(timer); b = Array(9).fill(''); over = false; turn = 'X'; msg.textContent = level === 'deux' ? 'Joueur 1 commence avec les croix.' : 'Tu joues les croix. À toi de commencer.'; stats(); render(); }
    cells.forEach(c => c.onclick = () => play(+c.dataset.i));
    segs.forEach(s => s.onclick = () => { level = s.dataset.l; store.set('ttt_level', level); reset(); });
    root.querySelector('#tnew').onclick = reset;
    stats(); reset();
    return { cleanup() { clearTimeout(timer); } };
  }
});

/* ---------- Snake ---------- */
MJ.add('snake', {
  name: 'Snake', c: '--c2', desc: 'Mange les pommes sans te mordre la queue.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M24 92H70Q84 92 84 78V52Q84 38 98 38H150" fill="none" stroke="#b9f5d3" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><circle cx="152" cy="38" r="11" fill="#b9f5d3"/><circle cx="156" cy="34" r="3" fill="#1d1a2f"/><circle cx="156" cy="43" r="3" fill="#1d1a2f"/><circle cx="178" cy="84" r="10" fill="#ff5d5d" stroke="#1d1a2f" stroke-width="3"/><path d="M178 74Q182 66 188 68" fill="none" stroke="#1d1a2f" stroke-width="3" stroke-linecap="round"/></svg>',
  rec() { const s = store.get('snake_best', 0); return s ? 'Record : ' + plural(s, 'pomme', 'pommes') : null; },
  init(root) {
    const N = 17, DIRS = { U: { x: 0, y: -1 }, D: { x: 0, y: 1 }, L: { x: -1, y: 0 }, R: { x: 1, y: 0 } };
    let s, from, dir, queue, food, foodT, score, state = 'idle', raf, last = 0, acc = 0, t = 0, shake = 0, best = store.get('snake_best', 0), C = {};
    root.innerHTML = '<div class="play"><div class="cbox board-box" id="sbox" style="aspect-ratio:1"><canvas></canvas>' + MJ.overlay('s', 'Mange les pommes, évite les murs et ta propre queue.', 'Jouer') + '</div>' +
      '<div class="pad"><button data-d="U" aria-label="Haut">▲</button><button data-d="L" aria-label="Gauche">◀</button><button data-d="D" aria-label="Bas">▼</button><button data-d="R" aria-label="Droite">▶</button></div>' +
      '<p class="hint">Flèches du clavier ou glisse ton doigt sur le plateau. Espace pour faire pause.</p></div>';
    const box = root.querySelector('#sbox'), cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
    const ov = root.querySelector('#so'), txt = root.querySelector('#st'), go = root.querySelector('#sb');
    const stats = () => ui.stats([['Pommes', score], ['Record', best]]);
    const loadC = () => { C = { g1: col('--grass1'), g2: col('--grass2'), body: col('--c2'), dark: col('--snake-d'), red: col('--c1') }; };
    const SPD = [[.19, .11, .003], [.14, .065, .004], [.11, .055, .0035], [.085, .045, .003]], bk = () => lv === 1 ? 'snake_best' : 'snake_best_' + lv;
    let lv = MJ.diff(root, 'snake_lv', 1, v => { lv = v; best = store.get(bk(), 0); resetState(); from = s.map(p => ({ ...p })); state = 'idle'; txt.textContent = 'Mange les pommes, évite les murs et ta propre queue.'; go.textContent = 'Jouer'; ov.hidden = false; });
    best = store.get(bk(), 0);
    const interval = () => Math.max(SPD[lv][1], SPD[lv][0] - score * SPD[lv][2]);
    function placeFood() { let f; do { f = { x: rnd(N), y: rnd(N) }; } while (s.some(p => p.x === f.x && p.y === f.y)); food = f; foodT = 0; }
    function resetState() { s = [8, 7, 6, 5, 4].map(x => ({ x, y: 8 })); from = s.map(p => ({ ...p })); dir = DIRS.R; queue = []; score = 0; food = { x: 12, y: 8 }; foodT = 1; acc = 0; stats(); }
    function tick() {
      if (queue.length) dir = queue.shift();
      const old = s.map(p => ({ ...p })), h = { x: s[0].x + dir.x, y: s[0].y + dir.y };
      const eat = h.x === food.x && h.y === food.y, body = eat ? s : s.slice(0, -1);
      if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || body.some(p => p.x === h.x && p.y === h.y)) return die();
      s.unshift(h); if (!eat) s.pop();
      from = [old[0], ...old.slice(0, s.length - 1)];
      if (eat) { score++; MJ.tone(520 + score * 12, .08, 'square', .06); if (score > best) { best = score; store.set(bk(), best); } stats(); placeFood(); }
    }
    function draw(a) {
      const W = cv.width, c = W / N, sh = shake > 0 ? (Math.random() - .5) * shake * c * .4 : 0;
      ctx.save(); ctx.translate(sh, sh);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { ctx.fillStyle = (x + y) % 2 ? C.g2 : C.g1; ctx.fillRect(x * c, y * c, c + 1, c + 1); }
      const fs = Math.min(1, foodT * 5), bob = 1 + Math.sin(t * 6) * .05, ease = 1 - Math.pow(1 - fs, 3);
      ctx.save(); ctx.translate((food.x + .5) * c, (food.y + .55) * c); ctx.scale(ease * bob, ease * bob);
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, 0, c * .38, 0, 7); ctx.fill();
      ctx.fillStyle = C.body; ctx.beginPath(); ctx.ellipse(c * .12, -c * .41, c * .14, c * .07, -.6, 0, 7); ctx.fill();
      ctx.restore();
      const pts = s.map((p, i) => ({ x: (from[i].x + (p.x - from[i].x) * a + .5) * c, y: (from[i].y + (p.y - from[i].y) * a + .5) * c }));
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const path = () => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); };
      path(); ctx.strokeStyle = C.dark; ctx.lineWidth = c * .82; ctx.stroke();
      path(); ctx.strokeStyle = C.body; ctx.lineWidth = c * .6; ctx.stroke();
      const h = pts[0]; ctx.fillStyle = C.dark; ctx.beginPath(); ctx.arc(h.x, h.y, c * .46, 0, 7); ctx.fill();
      const px = -dir.y, py = dir.x;
      for (const sg of [-1, 1]) {
        const ex = h.x + dir.x * c * .16 + px * sg * c * .2, ey = h.y + dir.y * c * .16 + py * sg * c * .2;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, c * .13, 0, 7); ctx.fill();
        ctx.fillStyle = '#1d1a2f'; ctx.beginPath(); ctx.arc(ex + dir.x * c * .05, ey + dir.y * c * .05, c * .065, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    function size() { const w = box.clientWidth, d = window.devicePixelRatio || 1; cv.width = Math.round(w * d); cv.height = Math.round(w * d); }
    function loop(tm) {
      raf = requestAnimationFrame(loop); const dt = Math.min(.05, (tm - last) / 1000 || 0); last = tm; t += dt; foodT += dt; shake = Math.max(0, shake - dt * 3);
      if (state === 'run') { acc += dt; let iv = interval(); while (acc >= iv && state === 'run') { acc -= iv; tick(); iv = interval(); } }
      if (cv.width) draw(state === 'run' ? Math.min(1, acc / interval()) : 1);
    }
    function start() { if (state === 'dead') resetState(); state = 'run'; ov.hidden = true; acc = 0; }
    function pause() { if (state !== 'run') return; state = 'pause'; txt.textContent = 'Pause.'; go.textContent = 'Reprendre'; ov.hidden = false; }
    function die() { state = 'dead'; from = s.map(p => ({ ...p })); shake = 1; MJ.tone(140, .3, 'sawtooth', .08); MJ.buzz(60); txt.textContent = 'Perdu ! ' + plural(score, 'pomme', 'pommes') + '. Record : ' + best + '.'; go.textContent = 'Rejouer'; ov.hidden = false; }
    function turn(d) {
      const m = DIRS[d]; if (state !== 'run') { if (state === 'idle' || state === 'pause') start(); else return; }
      const ref = queue.length ? queue[queue.length - 1] : dir;
      if ((m.x === -ref.x && m.y === -ref.y) || (m.x === ref.x && m.y === ref.y)) return;
      if (queue.length < 3) queue.push(m);
    }
    go.onclick = start;
    root.querySelectorAll('.pad button').forEach(bt => bt.onclick = () => turn(bt.dataset.d));
    swipe(box, turn);
    resetState(); loadC();
    const ro = new ResizeObserver(size); ro.observe(box);
    raf = requestAnimationFrame(loop);
    const off = MJ.onTheme(loadC);
    return {
      key(e) { const d = KEYS[e.key]; if (d) { turn(d); return true; } if (e.key === ' ') { state === 'run' ? pause() : start(); return true; } },
      cleanup() { cancelAnimationFrame(raf); ro.disconnect(); off(); }
    };
  }
});

/* ---------- Memory ---------- */
MJ.add('memory', {
  name: 'Memory', c: '--c3', desc: 'Retrouve toutes les paires en un minimum de coups, de 6 à 12 paires.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><defs><pattern id="mst" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="#8fadff"/></pattern></defs><g stroke="#1d1a2f" stroke-width="3"><rect x="26" y="36" width="32" height="46" rx="6" fill="#fff"/><rect x="66" y="36" width="32" height="46" rx="6" fill="url(#mst)"/><rect x="106" y="36" width="32" height="46" rx="6" fill="#fff"/><rect x="146" y="36" width="32" height="46" rx="6" fill="url(#mst)"/></g><path d="M42 47l3.5 8 8.5.4-6.6 5.4 2.3 8.2L42 64.3 34.3 69l2.3-8.2-6.6-5.4 8.5-.4z" fill="#ff9f1c"/><path d="M122 47l3.5 8 8.5.4-6.6 5.4 2.3 8.2-7.7-4.7-7.7 4.7 2.3-8.2-6.6-5.4 8.5-.4z" fill="#ff9f1c"/></svg>',
  rec() { const m = store.get('mem_best', null); return m != null ? 'Record : ' + m + ' coups' : null; },
  init(root) {
    const S = [
      { c: '#ff5d5d', d: '<path d="M50 84C20 62 10 46 18 32C26 18 44 20 50 34C56 20 74 18 82 32C90 46 80 62 50 84Z"/>' },
      { c: '#ff9f1c', d: '<path d="M50 10L61 38H90L67 56L76 85L50 67L24 85L33 56L10 38H39Z"/>' },
      { c: '#22b573', d: '<path d="M50 14L88 82H12Z"/>' },
      { c: '#4d7cff', d: '<circle cx="50" cy="50" r="34"/>' },
      { c: '#7b3ff2', d: '<path d="M50 10L86 50L50 90L14 50Z"/>' },
      { c: '#e0a800', d: '<path d="M60 12A38 38 0 1 0 88 66A30 30 0 1 1 60 12Z"/>' },
      { c: '#ff6fb5', d: '<rect x="18" y="18" width="64" height="64" rx="12"/>' },
      { c: '#14a3b8', d: '<path d="M58 8L22 56H46L40 92L80 40H55Z"/>' },
      { c: '#b5651d', d: '<path d="M16 76H84V88H16ZM18 30L36 50L50 18L64 50L82 30V70H18Z"/>' },
      { c: '#16955c', d: '<path d="M38 12H62V38H88V62H62V88H38V62H12V38H38Z"/>' },
      { c: '#e8364f', d: '<path d="M50 8L86 29V71L50 92L14 71V29Z"/>' },
      { c: '#3a5bdb', d: '<path d="M50 8C66 34 80 50 80 62A30 30 0 0 1 20 62C20 50 34 34 50 8Z"/>' }
    ];
    const NP = [6, 8, 10, 12], COLS = [4, 4, 5, 6];
    let deck, open, lock, moves, pairs, timer, best = store.get('mem_best', null), cards = [];
    root.innerHTML = '<div class="play"><div class="mem board-box"></div><p class="msg"></p><button class="btn">Nouvelle partie</button></div>';
    const grid = root.querySelector('.mem'), msg = root.querySelector('.msg');
    const bk = () => lv === 1 ? 'mem_best' : 'mem_best_' + lv;
    let lv = MJ.diff(root, 'mem_lv', 1, v => { lv = v; best = store.get(bk(), null); deal(); });
    best = store.get(bk(), null);
    const stats = () => ui.stats([['Coups', moves], ['Paires', pairs + '/' + NP[lv]], ['Record', best == null ? '–' : best]]);
    const sync = () => cards.forEach((el, i) => { el.classList.toggle('up', deck[i].up || deck[i].done); el.classList.toggle('done', deck[i].done); });
    function deal() {
      clearTimeout(timer);
      grid.style.gridTemplateColumns = 'repeat(' + COLS[lv] + ',minmax(0,1fr))';
      deck = shuffle([...Array(NP[lv]).keys()].flatMap(k => [k, k])).map(k => ({ k, up: false, done: false }));
      open = []; lock = false; moves = 0; pairs = 0;
      grid.innerHTML = deck.map((c, i) => '<button class="card" data-i="' + i + '" aria-label="Carte ' + (i + 1) + '"><span class="face fback"></span><span class="face ffront" style="--k:' + S[c.k].c + '"><svg viewBox="0 0 100 100" fill="currentColor">' + S[c.k].d + '</svg></span></button>').join('');
      cards = [...grid.querySelectorAll('.card')];
      cards.forEach(el => el.onclick = () => flip(+el.dataset.i));
      msg.textContent = 'Retourne deux cartes à la fois et retrouve les ' + NP[lv] + ' paires.'; stats(); sync();
    }
    function flip(i) {
      const c = deck[i]; if (lock || c.up || c.done) return;
      c.up = true; open.push(i); sync();
      if (open.length < 2) return;
      moves++; const [a, b] = open;
      if (deck[a].k === deck[b].k) {
        deck[a].done = deck[b].done = true; pairs++; open = []; sync(); MJ.tone(660 + pairs * 40, .15);
        if (pairs === NP[lv]) {
          const rec = best == null || moves < best; if (rec) { best = moves; store.set(bk(), best); }
          msg.textContent = 'Terminé en ' + moves + ' coups' + (rec ? ', nouveau record !' : '.');
        }
      } else {
        lock = true;
        timer = setTimeout(() => { deck[a].up = deck[b].up = false; open = []; lock = false; sync(); }, 800);
      }
      stats();
    }
    root.querySelector('.btn').onclick = deal;
    deal();
    return { cleanup() { clearTimeout(timer); } };
  }
});

/* ---------- 2048 ---------- */
MJ.add('2048', {
  name: '2048', c: '--c4', desc: "Fusionne les tuiles jusqu'à atteindre 2048.",
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true" font-family="Fredoka,sans-serif" font-weight="700" text-anchor="middle"><g stroke="#1d1a2f" stroke-width="3"><rect x="20" y="42" width="36" height="36" rx="7" fill="#fff1c9"/><rect x="62" y="42" width="36" height="36" rx="7" fill="#ff5d5d"/><rect x="104" y="42" width="36" height="36" rx="7" fill="#4d7cff"/><rect x="146" y="42" width="36" height="36" rx="7" fill="#7b3ff2"/></g><text x="38" y="67" font-size="18" fill="#1d1a2f">2</text><text x="80" y="67" font-size="18" fill="#fff">32</text><text x="122" y="67" font-size="15" fill="#fff">256</text><text x="164" y="66" font-size="12" fill="#fff">2048</text></svg>',
  rec() { const g = store.get('g_best', 0); return g ? 'Record : ' + g + ' points' : null; },
  init(root) {
    const PAL = { 2: '#fff1c9', 4: '#ffe08a', 8: '#ffb84d', 16: '#ff8c42', 32: '#ff5d5d', 64: '#e8364f', 128: '#4d7cff', 256: '#3a5bdb', 512: '#22b573', 1024: '#16955c', 2048: '#7b3ff2' };
    let grid, score, won, over, pending = null, best = store.get('g_best', 0);
    root.innerHTML = '<div class="play"><div class="g48 board-box">' + '<div class="tile"></div>'.repeat(16) + '<div class="layer"></div></div><p class="msg"></p><button class="btn">Nouvelle partie</button><p class="hint">Flèches du clavier ou glisse ton doigt. La partie est gardée si tu quittes.</p></div>';
    const board = root.querySelector('.g48'), layer = root.querySelector('.layer'), msg = root.querySelector('.msg');
    const stats = () => ui.stats([['Score', score], ['Record', best]]);
    const line = (d, r) => d === 'L' ? [0, 1, 2, 3].map(j => r * 4 + j) : d === 'R' ? [3, 2, 1, 0].map(j => r * 4 + j) : d === 'U' ? [0, 1, 2, 3].map(j => j * 4 + r) : [3, 2, 1, 0].map(j => j * 4 + r);
    const vals = () => grid.map(t => t ? t.v : 0);
    function pos(t) { t.el.style.setProperty('--c', t.pos % 4); t.el.style.setProperty('--r', Math.floor(t.pos / 4)); }
    function make(v, p, cls) {
      const el = document.createElement('div'), fg = v <= 4 ? '#1d1a2f' : '#fff', fs = v >= 1024 ? 'font-size:clamp(16px,5vw,28px);' : v >= 128 ? 'font-size:clamp(19px,6vw,34px);' : '';
      el.className = 'gt'; el.innerHTML = '<div class="tile ' + (cls || '') + '" style="background:' + (PAL[v] || '#1d1a2f') + ';color:' + fg + ';' + fs + '">' + v + '</div>';
      const t = { v, pos: p, el }; pos(t); layer.appendChild(el); return t;
    }
    function add() { const free = grid.map((t, i) => t ? -1 : i).filter(i => i >= 0); if (!free.length) return; const i = free[rnd(free.length)]; grid[i] = make(Math.random() < .9 ? 2 : 4, i, 'pop'); }
    function canMove() { const g = vals(); for (let i = 0; i < 16; i++) { if (!g[i]) return true; if (i % 4 < 3 && g[i] === g[i + 1]) return true; if (i < 12 && g[i] === g[i + 4]) return true; } return false; }
    const save = () => store.set('g_state', { g: vals(), score, won });
    function flush() { if (!pending) return; clearTimeout(pending.timer); pending.run(); pending = null; }
    function move(d) {
      if (over) return; flush();
      let moved = false; const next = Array(16).fill(null), dying = [], born = [];
      for (let r = 0; r < 4; r++) {
        const idx = line(d, r), list = idx.map(i => grid[i]).filter(Boolean); let k = 0;
        for (let j = 0; j < list.length; j++) {
          const a = list[j], b = list[j + 1], to = idx[k];
          if (a.pos !== to) moved = true; a.pos = to; pos(a);
          if (b && b.v === a.v) { if (b.pos !== to) moved = true; b.pos = to; pos(b); dying.push(a, b); born.push([a.v * 2, to]); score += a.v * 2; j++; }
          else next[to] = a;
          k++;
        }
      }
      if (!moved) return;
      grid = next;
      if (born.length) MJ.tone(300 + Math.min(born.length, 4) * 80, .09, 'sine', .1);
      const run = () => {
        dying.forEach(t => t.el.remove());
        born.forEach(([v, p]) => { grid[p] = make(v, p, 'merge'); });
        add();
        if (score > best) { best = score; store.set('g_best', best); }
        if (!won && vals().includes(2048)) { won = true; msg.textContent = 'Tu as atteint 2048 ! Continue pour battre ton record.'; }
        else if (!canMove()) { over = true; msg.textContent = 'Plus aucun coup possible. Score final : ' + score + '.'; }
        else msg.textContent = '';
        stats(); save();
      };
      pending = { run, timer: setTimeout(() => { pending = null; run(); }, 110) };
    }
    function load(g) { layer.innerHTML = ''; grid = g.map((v, i) => v ? make(v, i, 'pop') : null); }
    function fresh() { flush(); layer.innerHTML = ''; grid = Array(16).fill(null); score = 0; won = false; over = false; add(); add(); msg.textContent = 'Glisse les tuiles : deux tuiles identiques fusionnent.'; stats(); save(); }
    const sv = store.get('g_state', null);
    if (sv && Array.isArray(sv.g) && sv.g.length === 16 && sv.g.some(Boolean)) {
      load(sv.g.map(Number)); score = +sv.score || 0; won = !!sv.won; over = !canMove();
      msg.textContent = over ? 'Partie terminée. Lance-en une nouvelle !' : "Partie reprise là où tu l'avais laissée."; stats();
    } else fresh();
    root.querySelector('.btn').onclick = fresh;
    swipe(board, move);
    return { key(e) { const d = KEYS[e.key]; if (d) { move(d); return true; } }, cleanup() { flush(); } };
  }
});
})();
