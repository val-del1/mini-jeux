/* Papier bulle, Tri des couleurs, Tour à empiler, Balle dans le cercle, Bac à sable */
(() => {
const { store, ui, rnd, shuffle, col, plural } = MJ;
const hsl2rgb = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)]; };
const rgbOf = c => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
const isDark = () => { const [r, g, b] = rgbOf(col('--card')); return r + g + b < 300; };

/* ---------- Papier bulle ---------- */
/* Grilles : '.' vide, 'o' bulle, 'x' bulle dure (2 coups), '*' bulle dorée (fait éclater ses voisines) */
const BW_HEART = ['.oo...oo.', 'oooo.oooo', 'ooooooooo', 'ooooooooo', '.ooooooo.', '..ooooo..', '...ooo...', '....o....'];
const bwOutline = (rows, mid) => rows.map((r, j) => [...r].map((ch, i) => {
  if (ch === '.') return '.';
  const at = (a, b) => (rows[b] || '')[a] || '.';
  const edge = at(i - 1, j) === '.' || at(i + 1, j) === '.' || at(i, j - 1) === '.' || at(i, j + 1) === '.';
  return edge ? 'x' : (mid && mid[0] === i && mid[1] === j ? '*' : ch);
}).join(''));
const BW_LEVELS = [
  { name: 'Première feuille', shape: 'circle', rows: ['oooooo', 'oooooo', 'oooooo', 'oooooo', 'oooooo', 'oooooo'] },
  { name: 'Cœur', shape: 'heart', rows: BW_HEART },
  { name: 'Coffre', shape: 'square', rows: ['ooooooo', 'oxxxxxo', 'oxoooxo', 'oxoooxo', 'oxoooxo', 'oxxxxxo', 'ooooooo'] },
  { name: 'Losange', shape: 'diamond', rows: ['....o....', '...ooo...', '..ooooo..', '.ooooooo.', 'ooooooooo', '.ooooooo.', '..ooooo..', '...ooo...', '....o....'] },
  { name: 'Ruche', shape: 'hex', rows: ['oooooooo', 'o*oooo*o', 'oooooooo', 'ooo**ooo', 'oooooooo', 'o*oooo*o', 'oooooooo'] },
  { name: 'Étoile', shape: 'star', rows: ['....o....', '...ooo...', 'ooooooooo', '.ooooooo.', '..oo*oo..', '.ooooooo.', '.ooo.ooo.', 'oo.....oo'] },
  { name: 'Sourire', shape: 'circle', rows: ['..ooooo..', '.ooooooo.', 'ooxoooxoo', 'ooooooooo', 'oxoooooxo', 'ooxxxxxoo', '.ooooooo.', '..ooooo..'] },
  { name: 'Flèche', shape: 'square', rows: ['...o...', '..ooo..', '.ooooo.', 'ooooooo', '..ooo..', '..oxo..', '..oxo..', '..ooo..'] },
  { name: 'Damier', shape: 'diamond', rows: Array.from({ length: 8 }, (_, j) => Array.from({ length: 8 }, (_, i) => (i + j) % 2 ? 'x' : 'o').join('')) },
  { name: 'Réaction en chaîne', shape: 'circle', rows: ['*oooooo*', 'o*oooo*o', 'oo*oo*oo', 'ooo**ooo', 'ooo**ooo', 'oo*oo*oo', 'o*oooo*o', '*oooooo*'] },
  { name: 'Sablier', shape: 'hex', rows: ['ooooooooo', '.ooooooo.', '..ooooo..', '...oxo...', '....*....', '...oxo...', '..ooooo..', '.ooooooo.', 'ooooooooo'] },
  { name: 'Cœur blindé', shape: 'heart', rows: bwOutline(BW_HEART, [4, 3]) },
  { name: 'Fleur', shape: 'star', rows: ['..oo.oo..', '.oooxooo.', '.ooxxxoo.', '..xx*xx..', '.ooxxxoo.', '.oooxooo.', '..oo.oo..', '....o....', '...ooo...'] },
  { name: 'Cible', shape: 'circle', rows: ['..xxxxx..', '.xooooox.', 'xooxxxoox', 'xoxo*oxox', 'xoxoooxox', 'xooxxxoox', '.xooooox.', '..xxxxx..'] },
  { name: 'Château', shape: 'square', rows: ['o.o.o.o.o', 'ooooooooo', '.ooxxxoo.', '.oxoooxo.', '.oxo*oxo.', '.oxoooxo.', '.ooo.ooo.', '.ooo.ooo.'] }
];
const BW_SHAPES = ['circle', 'heart', 'square', 'diamond', 'hex', 'star'];
const BW_NAMES = ['Motif', 'Mosaïque', 'Vitrail', 'Tapis', 'Constellation', 'Kaléidoscope'];
function bwLevel(n) { // n à partir de 1
  if (n <= BW_LEVELS.length) return BW_LEVELS[n - 1];
  let s = n * 9301 + 49297; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cols = 7 + (n % 3), rows = 7 + ((n >> 1) % 3), half = Math.ceil(cols / 2);
  const tough = Math.min(.45, .12 + n * .012), gold = .05;
  const grid = [];
  for (let j = 0; j < rows; j++) {
    const left = [];
    for (let i = 0; i < half; i++) { const v = r(); left.push(v < .16 ? '.' : v < .16 + gold ? '*' : v < .16 + gold + tough ? 'x' : 'o'); }
    grid.push(left.concat(left.slice(0, cols - half).reverse()).join(''));
  }
  return { name: BW_NAMES[n % BW_NAMES.length] + ' ' + (n - BW_LEVELS.length), shape: BW_SHAPES[n % BW_SHAPES.length], rows: grid };
}
MJ.add('bulle', {
  name: 'Papier bulle', c: '--c3', group: 'satis', desc: 'Des feuilles en forme de cœur, d’étoile, de ruche… Éclate tout, niveau après niveau.',
  thumb: (() => {
    let s = '<svg viewBox="0 0 200 120" aria-hidden="true">';
    const popped = [1, 4, 8, 9, 15];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
      const k = j * 6 + i, x = 40 + i * 24, y = 32 + j * 28;
      if (popped.includes(k)) s += '<circle cx="' + x + '" cy="' + y + '" r="8" fill="#3a5bdb" opacity=".45"/>';
      else if (k === 10) s += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#ffd84a" stroke="#b07a00" stroke-width="2"/><circle cx="' + (x - 4) + '" cy="' + (y - 4) + '" r="3" fill="#fff"/>';
      else s += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#cfe0ff" stroke="#2c48b8" stroke-width="2"/><circle cx="' + (x - 4) + '" cy="' + (y - 4) + '" r="3" fill="#fff"/>';
    }
    return s + '</svg>';
  })(),
  rec() { const t = store.get('bw_total', 0), l = store.get('bw_max', 1); return t ? 'Niveau ' + l + ' · ' + plural(t, 'bulle', 'bulles') : null; },
  init(root) {
    const PAL = ['--c3', '--c6', '--c2', '--c4', '--c5', '--c7', '--c1'];
    let lvl = store.get('bw_cur', 1), max = store.get('bw_max', 1), total = store.get('bw_total', 0);
    let cells, need, popped, down = false, last = null, timers = [];
    root.innerHTML = '<div class="play"><div class="bw-nav"><button class="btn bw-prev" aria-label="Niveau précédent">◀</button><div class="bw-title"></div><button class="btn bw-next" aria-label="Niveau suivant">▶</button></div><div class="bw board-box"></div><p class="hint">Touche ou glisse sur les bulles. Les foncées résistent, les dorées font éclater leurs voisines.</p><button class="btn bw-again">Recommencer le niveau</button></div>';
    const board = root.querySelector('.bw'), title = root.querySelector('.bw-title'), hint = root.querySelector('.hint');
    const prev = root.querySelector('.bw-prev'), next = root.querySelector('.bw-next');
    const stats = () => ui.stats([['Niveau', lvl], ['Bulles', popped + '/' + need], ['Total', total]]);
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    function load(n) {
      timers.forEach(clearTimeout); timers = [];
      lvl = Math.max(1, Math.min(n, max)); store.set('bw_cur', lvl);
      const L = bwLevel(lvl), cols = L.rows[0].length;
      board.className = 'bw board-box s-' + L.shape;
      board.style.setProperty('--k', 'var(' + PAL[(lvl - 1) % PAL.length] + ')');
      board.style.setProperty('--cols', cols);
      title.innerHTML = '<b>Niveau ' + lvl + '</b><span>' + L.name + '</span>';
      prev.disabled = lvl <= 1; next.disabled = lvl >= max;
      cells = []; need = 0; popped = 0;
      let html = '';
      L.rows.forEach((row, j) => [...row].forEach((ch, i) => {
        if (ch === '.') { html += '<span class="be"></span>'; return; }
        need++;
        const t = ch === 'x' ? ' x' : ch === '*' ? ' g' : '';
        html += '<button class="bb in' + t + '" data-i="' + i + '" data-j="' + j + '" aria-label="Bulle" style="animation-delay:' + ((i + j) * .025).toFixed(3) + 's"></button>';
      }));
      board.innerHTML = html;
      board.querySelectorAll('.bb').forEach(b => { cells[b.dataset.j * cols + +b.dataset.i] = b; });
      board._cols = cols;
      hint.textContent = lvl === 1 ? 'Touche ou glisse sur les bulles pour les éclater.' : 'Les foncées résistent, les dorées font éclater leurs voisines.';
      stats();
    }
    function burst(b, chain) {
      if (!b || b.classList.contains('p')) return;
      b.classList.remove('in', 'c'); b.classList.add('p'); popped++; total++;
      MJ.pop((chain ? 1.1 : .7) + Math.random() * .6); MJ.buzz(chain ? 4 : 8);
      if (total % 10 === 0) store.set('bw_total', total);
      if (b.classList.contains('g')) {
        MJ.tone(880 + Math.random() * 200, .12, 'triangle', .06);
        const cols = board._cols, i = +b.dataset.i, j = +b.dataset.j;
        let d = 0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          if (!di && !dj || i + di < 0 || i + di >= cols) continue;
          const nb = cells[(j + dj) * cols + i + di];
          if (nb && !nb.classList.contains('p')) later(() => burst(nb, true), 60 + (d++) * 35);
        }
      }
      stats();
      if (popped === need) done();
    }
    function hit(b) {
      if (!b || b.classList.contains('p')) return;
      if (b.classList.contains('x') && !b.classList.contains('c')) {
        b.classList.remove('in'); b.classList.add('c'); MJ.tone(220, .06, 'square', .04); MJ.buzz(5); return;
      }
      burst(b, false);
    }
    function done() {
      store.set('bw_total', total);
      if (lvl === max) { max++; store.set('bw_max', max); }
      MJ.tone(784, .2, 'sine', .1); later(() => MJ.tone(1047, .3, 'sine', .1), 160);
      hint.textContent = 'Niveau ' + lvl + ' terminé ! Le suivant arrive…';
      board.classList.add('won');
      later(() => load(lvl + 1), 1300);
    }
    const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest && el.closest('.bb'); };
    board.addEventListener('pointerdown', e => { down = true; last = at(e); hit(last); });
    board.addEventListener('pointermove', e => { if (!down) return; const b = at(e); if (b !== last) { last = b; hit(b); } });
    const up = () => { down = false; last = null; };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    prev.onclick = () => load(lvl - 1); next.onclick = () => load(lvl + 1);
    root.querySelector('.bw-again').onclick = () => load(lvl);
    load(lvl);
    return { cleanup() { timers.forEach(clearTimeout); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); store.set('bw_total', total); } };
  }
});

/* ---------- Tri des couleurs ---------- */
MJ.add('tri', {
  name: 'Tri des couleurs', c: '--c5', group: 'satis', desc: 'Verse les couleurs pour que chaque tube n’en contienne qu’une.',
  thumb: (() => {
    const T = [['#ff5d5d', '#4d7cff', '#ff5d5d', '#ffd23f'], ['#ffd23f', '#ffd23f', '#4d7cff'], ['#4d7cff', '#4d7cff', '#ff5d5d', '#ff5d5d'], ['#ffd23f']];
    let s = '<svg viewBox="0 0 200 120" aria-hidden="true">';
    T.forEach((t, i) => {
      const x = 35 + i * 36, lift = i === 1 ? -8 : 0;
      t.forEach((c, k) => { s += '<rect x="' + (x + 3) + '" y="' + (94 - (k + 1) * 17 + lift) + '" width="20" height="16" fill="' + c + '" rx="' + (k === 0 ? 6 : 2) + '"/>'; });
      s += '<path d="M' + x + ' ' + (22 + lift) + 'V' + (86 + lift) + 'a13 13 0 0 0 26 0V' + (22 + lift) + '" fill="none" stroke="#1d1a2f" stroke-width="3"/>';
    });
    return s + '</svg>';
  })(),
  rec() { const l = store.get('tri_lvl', 1); return l > 1 ? 'Niveau ' + l + ' atteint' : null; },
  init(root) {
    const PAL = ['#ff5d5d', '#ff9f1c', '#ffd23f', '#22b573', '#4d7cff', '#7b3ff2', '#ff6fb5', '#14a3b8', '#9c6b3f'];
    let level = store.get('tri_lvl', 1), tubes, start, hist, sel, moves, won, lastPour = null, CAP = 4;
    root.innerHTML = '<div class="play"><div class="tubes board-box"></div><p class="msg"></p><div class="row"><button class="btn alt" id="tu">Annuler</button><button class="btn alt" id="tr">Recommencer</button><button class="btn" id="tn" hidden>Niveau suivant</button></div></div>';
    const board = root.querySelector('.tubes'), msg = root.querySelector('.msg'), bu = root.querySelector('#tu'), bn = root.querySelector('#tn');
    const stats = () => ui.stats([['Niveau', level], ['Coups', moves]]);
    const solved = t => t.length === CAP && t.every(c => c === t[0]);
    function gen() {
      const n = Math.min(PAL.length, 2 + level); CAP = level >= 8 ? 5 : 4; board.style.setProperty('--cap', CAP);
      let segs, ts;
      do { segs = shuffle([...Array(n).keys()].flatMap(c => Array(CAP).fill(c))); ts = []; for (let i = 0; i < n; i++) ts.push(segs.slice(i * CAP, i * CAP + CAP)); } while (ts.some(t => t.every(c => c === t[0])));
      ts.push([], []); return ts;
    }
    function render(lift = -1) {
      board.innerHTML = tubes.map((t, i) => '<button class="tube' + (i === sel || i === lift ? ' sel' : '') + (solved(t) ? ' full' : '') + '" data-i="' + i + '" aria-label="Tube ' + (i + 1) + '">' + t.map((c, k) => { const nw = lastPour && lastPour.to === i && k >= t.length - lastPour.n; return '<span class="seg4' + (nw ? ' in' : '') + '" style="background:' + PAL[c] + ';--d:' + (nw ? k - (t.length - lastPour.n) : 0) + '"></span>'; }).join('') + '</button>').join('');
      board.querySelectorAll('.tube').forEach(b => b.onclick = () => tap(+b.dataset.i));
      lastPour = null;
      if (lift >= 0) requestAnimationFrame(() => requestAnimationFrame(() => { const el = board.children[lift]; if (el) el.classList.remove('sel'); }));
      bu.disabled = !hist.length || won; bn.hidden = !won; stats();
    }
    function pour(a, b) {
      const A = tubes[a], B = tubes[b]; if (!A.length || B.length === CAP) return false;
      const top = A[A.length - 1]; if (B.length && B[B.length - 1] !== top) return false;
      hist.push(tubes.map(t => t.slice()));
      let n = 0; while (A.length && A[A.length - 1] === top && B.length < CAP) { B.push(A.pop()); n++; }
      for (let k = 0; k < n; k++) setTimeout(() => MJ.tone(300 + (B.length - n + k) * 90, .12, 'sine', .1), k * 70);
      moves++; lastPour = { to: b, n }; return true;
    }
    const updateSel = () => board.querySelectorAll('.tube').forEach((b, k) => b.classList.toggle('sel', k === sel));
    function tap(i) {
      if (won) return;
      if (sel < 0) { if (tubes[i].length) sel = i; return updateSel(); }
      if (sel === i) { sel = -1; return updateSel(); }
      const src = sel;
      if (pour(src, i)) {
        sel = -1;
        if (solved(tubes[i])) MJ.tone(1046, .25, 'sine', .08);
        if (tubes.every(t => !t.length || solved(t))) { won = true; level++; store.set('tri_lvl', level); msg.textContent = 'Bravo, tout est trié en ' + moves + ' coups !'; MJ.tone(784, .4); }
        return render(src);
      }
      sel = tubes[i].length ? i : -1; updateSel();
    }
    function fresh(again) { if (!again) start = gen(); tubes = start.map(t => t.slice()); hist = []; sel = -1; moves = 0; won = false; msg.textContent = level === 1 ? 'Touche un tube, puis un autre pour verser la couleur du dessus.' : level === 8 ? 'Nouveau : des tubes plus hauts, 5 couches chacun !' : 'Niveau ' + level + ' : ' + Math.min(PAL.length, 2 + level) + ' couleurs à trier.'; render(); }
    bu.onclick = () => { if (hist.length) { tubes = hist.pop(); sel = -1; moves++; render(); } };
    root.querySelector('#tr').onclick = () => fresh(true);
    bn.onclick = () => fresh(false);
    fresh(false);
  }
});

/* ---------- Tour à empiler ---------- */
MJ.add('tour', {
  name: 'Tour à empiler', c: '--c6', group: 'satis', desc: 'Pose chaque bloc pile sur le précédent. Le parfait fait tinter.',
  thumb: (() => {
    let s = '<svg viewBox="0 0 200 120" aria-hidden="true"><g stroke="#1d1a2f" stroke-width="2.5">';
    const B = [[60, 80], [62, 76], [62, 76], [66, 70], [66, 70], [70, 64]];
    B.forEach(([x, w], i) => { s += '<rect x="' + x + '" y="' + (104 - (i + 1) * 13) + '" width="' + w + '" height="13" fill="hsl(' + (200 + i * 14) + ' 75% 64%)"/>'; });
    return s + '<rect x="96" y="12" width="64" height="13" fill="hsl(284 75% 64%)"/><rect x="146" y="34" width="20" height="13" fill="hsl(270 75% 64%)" transform="rotate(24 156 40)"/></g></svg>';
  })(),
  rec() { const b = store.get('tour_best', 0); return b ? 'Record : ' + plural(b, 'étage', 'étages') : null; },
  init(root) {
    const LW = 360, LH = 560, BH = 28, BASE = LH - 90;
    let blocks, cur, falls, score, combo, state = 'idle', cam = 0, hue0, raf, last = 0, dark = isDark(), best = store.get('tour_best', 0);
    root.innerHTML = '<div class="play"><div class="cbox board-box" style="aspect-ratio:9/14"><canvas></canvas>' + MJ.overlay('w', 'Touche au bon moment pour poser le bloc. Un placement parfait fait grandir la tour.', 'Jouer') + '</div><p class="hint">Touche l’écran ou appuie sur Espace.</p></div>';
    const box = root.querySelector('.cbox'), ov = root.querySelector('#wo'), txt = root.querySelector('#wt'), go = root.querySelector('#wb');
    const TSP = [[110, 4], [150, 6], [190, 7], [240, 8]], bk = () => lv === 1 ? 'tour_best' : 'tour_best_' + lv;
    let lv = MJ.diff(root, 'tour_lv', 1, v => { lv = v; best = store.get(bk(), 0); reset(); state = 'idle'; txt.textContent = 'Touche au bon moment pour poser le bloc. Un placement parfait fait grandir la tour.'; go.textContent = 'Jouer'; ov.hidden = false; });
    best = store.get(bk(), 0);
    const stats = () => ui.stats([['Étages', score], ['Record', best]]);
    const color = (i, l = dark ? 56 : 64) => 'hsl(' + ((hue0 + i * 9) % 360) + ' 72% ' + l + '%)';
    function newCur() { const p = blocks[blocks.length - 1], fromLeft = blocks.length % 2 === 1; cur = { x: fromLeft ? -p.w : LW, w: p.w, dir: fromLeft ? 1 : -1 }; }
    function reset() { hue0 = rnd(360); blocks = [{ x: 80, w: 200 }]; falls = []; score = 0; combo = 0; cam = 0; newCur(); stats(); }
    function drop() {
      if (state !== 'run') return;
      const p = blocks[blocks.length - 1], i = blocks.length, y = BASE - i * BH;
      let L = Math.max(cur.x, p.x), Rr = Math.min(cur.x + cur.w, p.x + p.w);
      if (Rr <= L) { falls.push({ x: cur.x, y, w: cur.w, vy: 0, rot: 0, vr: cur.dir * 2, i }); return end(); }
      if (Math.abs(cur.x - p.x) < 5) {
        combo++; L = p.x; Rr = p.x + p.w;
        if (combo >= 3) { const g = Math.min(6, 200 - (Rr - L)); L -= g / 2; Rr += g / 2; }
        MJ.tone(440 * Math.pow(2, Math.min(combo, 24) / 12), .22, 'sine', .14);
      } else {
        combo = 0; MJ.pop(.9);
        if (cur.x < L) falls.push({ x: cur.x, y, w: L - cur.x, vy: 0, rot: 0, vr: -2.5, i });
        if (cur.x + cur.w > Rr) falls.push({ x: Rr, y, w: cur.x + cur.w - Rr, vy: 0, rot: 0, vr: 2.5, i });
      }
      blocks.push({ x: L, w: Rr - L, flash: combo ? 1 : 0 }); score++;
      if (score > best) { best = score; store.set(bk(), best); }
      stats(); newCur();
    }
    function end() { state = 'over'; MJ.tone(130, .4, 'sawtooth', .07); txt.textContent = 'Ta tour fait ' + plural(score, 'étage', 'étages') + '. Record : ' + best + '.'; go.textContent = 'Rejouer'; ov.hidden = false; }
    function step(dt) {
      if (state === 'run' || state === 'idle') {
        const sp = TSP[lv][0] + Math.min(score, 40) * TSP[lv][1];
        cur.x += cur.dir * sp * dt;
        if (cur.x > LW - cur.w * .2) cur.dir = -1; if (cur.x < -cur.w * .8) cur.dir = 1;
      }
      const target = Math.max(0, (blocks.length - 9) * BH); cam += (target - cam) * Math.min(1, dt * 6);
      for (const f of falls) { f.vy += 1500 * dt; f.y += f.vy * dt; f.rot += f.vr * dt; }
      falls = falls.filter(f => f.y + cam < LH + 200);
      blocks.forEach(b => { if (b.flash) b.flash = Math.max(0, b.flash - dt * 2.5); });
    }
    function rect(ctx, x, y, w, i, flash) {
      ctx.fillStyle = color(i); ctx.fillRect(x, y, w, BH);
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x, y, w, 5);
      ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(x, y + BH - 5, w, 5);
      if (flash) { ctx.strokeStyle = 'rgba(255,255,255,' + flash + ')'; ctx.lineWidth = 4; ctx.strokeRect(x - 3, y - 3, w + 6, BH + 6); }
    }
    function draw() {
      const ctx = st.ctx; if (!blocks) return;
      const h = (hue0 + score * 9) % 360, g = ctx.createLinearGradient(0, 0, 0, LH);
      g.addColorStop(0, 'hsl(' + h + ' 60% ' + (dark ? 16 : 88) + '%)'); g.addColorStop(1, 'hsl(' + ((h + 50) % 360) + ' 60% ' + (dark ? 26 : 76) + '%)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, LW, LH);
      ctx.save(); ctx.translate(0, cam);
      ctx.fillStyle = dark ? 'rgba(0,0,0,.35)' : 'rgba(0,0,0,.12)'; ctx.fillRect(80, BASE + BH, 200, LH);
      blocks.forEach((b, i) => rect(ctx, b.x, BASE - i * BH, b.w, i, b.flash));
      if (state !== 'over') rect(ctx, cur.x, BASE - blocks.length * BH, cur.w, blocks.length, 0);
      for (const f of falls) { ctx.save(); ctx.translate(f.x + f.w / 2, f.y + BH / 2); ctx.rotate(f.rot); rect(ctx, -f.w / 2, -BH / 2, f.w, f.i, 0); ctx.restore(); }
      ctx.restore();
      ctx.font = '700 56px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = dark ? 'rgba(255,255,255,.85)' : 'rgba(29,26,47,.8)'; ctx.fillText(score, LW / 2, 84);
      if (combo >= 2 && state === 'run') { ctx.font = '700 18px Fredoka, sans-serif'; ctx.fillText('Parfait ×' + combo, LW / 2, 112); }
    }
    function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(.03, (t - last) / 1000 || 0); last = t; step(dt); draw(); }
    reset();
    const st = MJ.stage(box, LW, LH, draw);
    raf = requestAnimationFrame(loop);
    const off = MJ.onTheme(() => { dark = isDark(); });
    box.addEventListener('pointerdown', e => { if (e.target.closest('.over')) return; drop(); });
    go.onclick = () => { reset(); state = 'run'; ov.hidden = true; };
    stats();
    return { key(e) { if (e.key === ' ' || e.key === 'Enter') { if (state === 'run') drop(); else go.click(); return true; } }, cleanup() { cancelAnimationFrame(raf); st.stop(); off(); } };
  }
});

/* ---------- Balle dans le cercle ---------- */
MJ.add('cercle', {
  name: 'Balle dans le cercle', c: '--c1', group: 'satis', desc: 'Chaque rebond joue une note. Regarde la balle grossir, ou les balles se multiplier.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><circle cx="100" cy="60" r="50" fill="#13111f"/><path d="M128 19A46 46 0 1 1 72 19" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><g opacity=".35"><circle cx="78" cy="48" r="9" fill="#4d7cff"/><circle cx="86" cy="66" r="10" fill="#7b3ff2"/></g><circle cx="98" cy="78" r="12" fill="#ff6fb5" stroke="#fff" stroke-width="2"/><circle cx="122" cy="52" r="6" fill="#ffd23f" stroke="#fff" stroke-width="2"/><circle cx="100" cy="8" r="5" fill="#22b573" stroke="#fff" stroke-width="2"/></svg>',
  rec() { const b = store.get('cercle_best', 0); return b ? 'Record : ' + b + ' balles' : null; },
  init(root) {
    const LW = 360, CX = 180, CY = 180, R = 150, GAP = .6, NOTES = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 988, 1047];
    let mode = store.get('cercle_mode', 'grossir'), balls, parts, bounces, escapes, ang, note, lastSnd = 0, raf, last = 0, done, restartT, best = store.get('cercle_best', 0);
    root.innerHTML = '<div class="play"><div class="seg"><button data-m="grossir">Grossir</button><button data-m="evasion">Évasion</button></div><div class="cbox board-box" style="aspect-ratio:1;background:#13111f"><canvas></canvas></div><p class="hint"></p><button class="btn">Recommencer</button></div>';
    const box = root.querySelector('.cbox'), hint = root.querySelector('.hint'), segs = [...root.querySelectorAll('.seg button')];
    const stats = () => mode === 'grossir' ? ui.stats([['Rebonds', bounces], ['Taille', Math.min(100, Math.round((balls[0] ? balls[0].r : R) / R * 100)) + ' %']]) : ui.stats([['Balles', balls.length], ['Évasions', escapes], ['Record', best]]);
    const ball = (x, y, r) => { const a = Math.random() * 6.28, s = 220 + Math.random() * 120; return { x, y, r, vx: Math.cos(a) * s, vy: Math.sin(a) * s, h: rnd(360) }; };
    function sound(f) { const now = performance.now(); if (now - lastSnd < 35) return; lastSnd = now; MJ.tone(f, .3, 'sine', .12); }
    function reset() {
      clearTimeout(restartT); done = false; bounces = 0; escapes = 0; ang = -Math.PI / 2; note = 0; parts = [];
      balls = mode === 'grossir' ? [ball(CX, CY - 60, 10)] : [ball(CX, CY, 9)];
      hint.textContent = mode === 'grossir' ? 'Chaque rebond fait grossir la balle. Touche le cercle pour en ajouter une.' : "Les balles qui s'échappent par l'ouverture se dédoublent. Touche le cercle pour en ajouter.";
      segs.forEach(s => s.setAttribute('aria-pressed', s.dataset.m === mode)); stats();
    }
    function burst(x, y, h) { for (let k = 0; k < 14; k++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 180; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, h }); } }
    function step(dt) {
      if (mode === 'evasion') ang += 1.1 * dt;
      const keep = [], born = [];
      for (const b of balls) {
        b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        const dx = b.x - CX, dy = b.y - CY, d = Math.hypot(dx, dy);
        if (mode === 'evasion' && d - b.r > R + 4) {
          escapes++; burst(b.x, b.y, b.h); sound(NOTES[(escapes * 3) % NOTES.length]);
          if (balls.length + born.length < 150) born.push(ball(CX, CY, 9), ball(CX, CY, 9));
          continue;
        }
        if (d + b.r > R) {
          let through = false;
          if (mode === 'evasion') { let df = Math.atan2(dy, dx) - ang; df = Math.atan2(Math.sin(df), Math.cos(df)); through = Math.abs(df) < GAP / 2 && b.r < 30; }
          if (!through && d < R + b.r) {
            const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
            if (dot > 0) {
              b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
              const a = .06 * (Math.random() - .5), c = Math.cos(a), s = Math.sin(a), vx = b.vx * c - b.vy * s; b.vy = b.vx * s + b.vy * c; b.vx = vx;
              const sp = Math.hypot(b.vx, b.vy), min = 300; if (sp < min) { b.vx *= min / sp; b.vy *= min / sp; }
              bounces++; b.h = (b.h + 14) % 360;
              if (mode === 'grossir' && !done) { b.r = Math.min(R - 1, b.r + 2.4); sound(NOTES[note++ % NOTES.length]); if (b.r >= R - 6) { done = true; burst(b.x, b.y, b.h); MJ.tone(523, .6, 'sine', .14); restartT = setTimeout(reset, 1800); } }
              else if (mode === 'evasion') sound(NOTES[rnd(NOTES.length)] / 2);
            }
            b.x = CX + nx * (R - b.r); b.y = CY + ny * (R - b.r);
          }
        }
        keep.push(b);
      }
      balls = keep.concat(born);
      if (mode === 'evasion' && balls.length > best) { best = balls.length; store.set('cercle_best', best); }
      for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.4; }
      parts = parts.filter(p => p.life > 0);
      if (mode === 'evasion' && !balls.length) balls.push(ball(CX, CY, 9));
    }
    function draw() {
      const ctx = st.ctx;
      ctx.fillStyle = 'rgba(19,17,31,.3)'; ctx.fillRect(0, 0, LW, LW);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
      if (mode === 'evasion') ctx.arc(CX, CY, R, ang + GAP / 2, ang - GAP / 2 + Math.PI * 2); else ctx.arc(CX, CY, R, 0, Math.PI * 2);
      ctx.stroke();
      for (const b of balls) { ctx.fillStyle = 'hsl(' + b.h + ' 90% 62%)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); }
      for (const p of parts) { ctx.fillStyle = 'hsla(' + p.h + ',90%,65%,' + p.life + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); }
      if (done) { ctx.fillStyle = '#fff'; ctx.font = '700 30px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Rempli en ' + bounces + ' rebonds !', CX, CY + 10); }
    }
    let acc = 0;
    function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(.03, (t - last) / 1000 || 0); last = t; step(dt / 3); step(dt / 3); step(dt / 3); draw(); acc += dt; if (acc > .25) { acc = 0; stats(); } }
    reset();
    const st = MJ.stage(box, LW, LW, () => { st && (st.ctx.fillStyle = '#13111f', st.ctx.fillRect(0, 0, LW, LW)); });
    raf = requestAnimationFrame(loop);
    box.addEventListener('pointerdown', e => {
      MJ.ac(); const p = st.pos(e); if (Math.hypot(p.x - CX, p.y - CY) > R - 12) return;
      if (mode === 'grossir' && balls.length < 6 && !done) balls.push(ball(p.x, p.y, 10));
      if (mode === 'evasion' && balls.length < 150) balls.push(ball(p.x, p.y, 9));
    });
    segs.forEach(s => s.onclick = () => { mode = s.dataset.m; store.set('cercle_mode', mode); reset(); });
    root.querySelector('.btn').onclick = reset;
    return { cleanup() { cancelAnimationFrame(raf); clearTimeout(restartT); st.stop(); } };
  }
});

/* ---------- Bac à sable ---------- */
MJ.add('sable', {
  name: 'Bac à sable', c: '--c4', group: 'satis', desc: 'Fais couler du sable coloré et regarde-le s’empiler.',
  thumb: (() => {
    let s = '<svg viewBox="0 0 200 120" aria-hidden="true">';
    const L = [['#4d7cff', 66], ['#7b3ff2', 78], ['#ff6fb5', 88], ['#fffdf5', 98], ['#22b573', 108]];
    L.forEach(([c, y], i) => { s += '<path d="M0 ' + y + 'Q50 ' + (y - 14 + i * 3) + ' 100 ' + (y - 4) + 'T200 ' + (y - 2) + 'V120H0Z" fill="' + c + '" stroke="#1d1a2f" stroke-width="2"/>'; });
    for (let k = 0; k < 14; k++) s += '<rect x="' + (96 + (k % 3) * 4 - 4) + '" y="' + (8 + k * 4) + '" width="3" height="3" fill="#1d1a2f"/>';
    return s + '</svg>';
  })(),
  rec() { return 'Mode libre'; },
  init(root) {
    const GW = 120, GH = 150;
    const SW = [['arc', 'Arc-en-ciel', 'conic-gradient(#ff5d5d,#ffd23f,#22b573,#4d7cff,#7b3ff2,#ff5d5d)'], ['#e8c170', 'Sable', '#e8c170'], ['#ff6fb5', 'Rose', '#ff6fb5'], ['#4d7cff', 'Bleu', '#4d7cff'], ['#22b573', 'Vert', '#22b573'], ['#ffffff', 'Blanc', '#ffffff'], ['erase', 'Gomme', 'repeating-linear-gradient(45deg,#fff 0 5px,#8b879c 5px 10px)']];
    const g = new Uint32Array(GW * GH);
    let brush = 'arc', down = false, ptr = null, hue = 0, count = 0, raf, frame = 0, bg = 0, img, d32;
    root.innerHTML = '<div class="play"><div class="cbox board-box" style="aspect-ratio:' + GW + '/' + GH + '"><canvas></canvas></div><div class="sw">' + SW.map(([k, n, css]) => '<button data-k="' + k + '" aria-label="' + n + '" title="' + n + '" style="background:' + css + '"></button>').join('') + '</div><div class="row"><button class="btn alt">Vider</button></div><p class="hint">Maintiens le doigt ou la souris sur le bac pour verser.</p></div>';
    const box = root.querySelector('.cbox'), sws = [...root.querySelectorAll('.sw button')];
    const off = document.createElement('canvas'); off.width = GW; off.height = GH; const octx = off.getContext('2d');
    img = octx.createImageData(GW, GH); d32 = new Uint32Array(img.data.buffer);
    const pack = (r, gg, b) => ((255 << 24) | (b << 16) | (gg << 8) | r) >>> 0;
    const jit = (rgb, v = 18) => { const j = (Math.random() - .5) * v; return pack(...rgb.map(x => Math.max(0, Math.min(255, Math.round(x + j))))); };
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const loadBg = () => { bg = pack(...rgbOf(col('--cell'))); };
    const stats = () => ui.stats([['Grains', count]]);
    function grain() { if (brush === 'arc') return jit(hsl2rgb(hue, 85, 62)); return jit(hex(brush)); }
    function paint(cx, cy) {
      const r = brush === 'erase' ? 6 : 3;
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r) continue; const X = Math.round(cx + x), Y = Math.round(cy + y); if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue;
        const i = Y * GW + X;
        if (brush === 'erase') { if (g[i]) { g[i] = 0; count--; } }
        else if (!g[i] && Math.random() < .35) { g[i] = grain(); count++; }
      }
    }
    function sim() {
      const flip = frame & 1;
      for (let y = GH - 2; y >= 0; y--) {
        for (let k = 0; k < GW; k++) {
          const x = flip ? k : GW - 1 - k, i = y * GW + x, v = g[i]; if (!v) continue;
          const b = i + GW;
          if (!g[b]) { g[b] = v; g[i] = 0; continue; }
          const L = x > 0 && !g[b - 1], R = x < GW - 1 && !g[b + 1];
          if (L && R) { const t = Math.random() < .5 ? b - 1 : b + 1; g[t] = v; g[i] = 0; }
          else if (L) { g[b - 1] = v; g[i] = 0; }
          else if (R) { g[b + 1] = v; g[i] = 0; }
        }
      }
    }
    function draw() {
      const ctx = st.ctx;
      for (let i = 0; i < g.length; i++) d32[i] = g[i] || bg;
      octx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 0, 0, GW, GH);
    }
    function loop() {
      raf = requestAnimationFrame(loop); frame++; hue = (hue + .8) % 360;
      if (down && ptr) paint(ptr.x, ptr.y);
      sim(); draw(); if (frame % 15 === 0) stats();
    }
    function seed() {
      g.fill(0); count = 0;
      const bands = [[200, 85, 62], [265, 75, 64], [325, 85, 70], [40, 90, 70], [150, 70, 50]];
      for (let x = 0; x < GW; x++) {
        let y = GH - 1;
        bands.forEach(([h, s, l], k) => { const th = 7 + Math.round(4 * Math.sin(x / 13 + k * 1.7) + 2 * Math.sin(x / 5 + k)); for (let n = 0; n < th && y >= 0; n++, y--) { g[y * GW + x] = jit(hsl2rgb(h, s, l), 14); count++; } });
      }
    }
    function select(k) { brush = k; sws.forEach(s => s.setAttribute('aria-pressed', s.dataset.k === k)); }
    loadBg(); seed(); select('arc'); stats();
    const st = MJ.stage(box, GW, GH, draw);
    raf = requestAnimationFrame(loop);
    const offT = MJ.onTheme(loadBg);
    box.addEventListener('pointerdown', e => { down = true; ptr = st.pos(e); try { box.setPointerCapture(e.pointerId); } catch (er) {} });
    box.addEventListener('pointermove', e => { ptr = st.pos(e); });
    const up = () => { down = false; };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    sws.forEach(s => s.onclick = () => select(s.dataset.k));
    root.querySelector('.row .btn').onclick = () => { g.fill(0); count = 0; stats(); };
    return { cleanup() { cancelAnimationFrame(raf); st.stop(); offT(); } };
  }
});
})();
