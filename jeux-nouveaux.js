/* Démineur, Puissance 4, Pendu, Simon, Casse-briques, Oiseau volant, Taquin, Réflexes, Quiz, Mot du jour */
(() => {
const { store, ui, rnd, shuffle, KEYS, col, swipe, plural } = MJ;
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const EN = !!(window.I18N && I18N.lang === 'en'), tr = EN ? I18N.tr : x => x;
const AZERTY = EN ? ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'] : ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN'];

/* ---------- Démineur ---------- */
MJ.add('demineur', {
  name: 'Démineur', c: '--c7', desc: 'Ouvre toutes les cases sans tomber sur une mine.',
  thumb: (() => {
    const P = ['1', '1', 'c', 'c', 'c', '', '2', 'f', 'c', 'c', '', '1', 'c', 'c', 'm'], cl = { 1: '#4d7cff', 2: '#22b573' };
    let s = '<svg viewBox="0 0 200 120" aria-hidden="true" font-family="Fredoka,sans-serif" font-weight="700" text-anchor="middle">';
    P.forEach((p, i) => {
      const x = 27 + (i % 5) * 30, y = 17 + Math.floor(i / 5) * 30, open = p !== 'c' && p !== 'f' && p !== 'm';
      s += '<rect x="' + x + '" y="' + y + '" width="26" height="26" rx="5" fill="' + (open ? '#fffdf5' : p === 'm' ? '#ff5d5d' : '#8ee0eb') + '" stroke="#1d1a2f" stroke-width="2.5"/>';
      if (open && p) s += '<text x="' + (x + 13) + '" y="' + (y + 19) + '" font-size="16" fill="' + cl[p] + '">' + p + '</text>';
      if (p === 'f') s += '<path d="M' + (x + 10) + ' ' + (y + 21) + 'V' + (y + 5) + 'l10 4-10 4" fill="#ff5d5d" stroke="#1d1a2f" stroke-width="2"/>';
      if (p === 'm') s += '<circle cx="' + (x + 13) + '" cy="' + (y + 13) + '" r="6" fill="#1d1a2f"/><path d="M' + (x + 13) + ' ' + (y + 4) + 'v18M' + (x + 4) + ' ' + (y + 13) + 'h18" stroke="#1d1a2f" stroke-width="2.5"/>';
    });
    return s + '</svg>';
  })(),
  rec() { const b = store.get('ms_best', null); return b != null ? 'Record : ' + b + ' s' : null; },
  init(root) {
    const CFG = [[8, 8, 8], [9, 9, 10], [10, 12, 20], [10, 14, 32]], bk = () => lv === 1 ? 'ms_best' : 'ms_best_' + lv;
    let R, C, M, lv, btns = [];
    const NC = ['', '#4d7cff', '#22b573', '#ff5d5d', '#7b3ff2', '#b5651d', '#14a3b8', '#1d1a2f', '#8b879c'];
    const FLAG = '<svg viewBox="0 0 24 24"><path d="M8 21V3l11 5-11 5" fill="#ff5d5d" stroke="#1d1a2f" stroke-width="2" stroke-linejoin="round"/></svg>';
    const MINE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5" fill="#1d1a2f"/><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" stroke="#1d1a2f" stroke-width="2"/><circle cx="10" cy="10" r="1.8" fill="#fff"/></svg>';
    let cells, first, over, flags, opened, timer, elapsed, flagMode = false, best = store.get('ms_best', null);
    root.innerHTML = '<div class="play"><div class="seg"><button data-m="0">Creuser</button><button data-m="1">Drapeau</button></div><div class="ms board-box"></div><p class="msg"></p><button class="btn">Nouvelle partie</button><p class="hint">Clic droit (ou mode Drapeau) pour marquer une mine.</p></div>';
    const grid = root.querySelector('.ms'), msg = root.querySelector('.msg'), segs = [...root.querySelectorAll('.seg button')];
    function build() {
      [C, R, M] = CFG[lv]; grid.style.gridTemplateColumns = 'repeat(' + C + ',minmax(0,1fr))';
      grid.innerHTML = Array.from({ length: R * C }, (_, i) => '<button class="mc" data-i="' + i + '" aria-label="Case"></button>').join('');
      btns = [...grid.children];
      btns.forEach(b => {
        const i = +b.dataset.i;
        b.onclick = () => flagMode ? flag(i) : reveal(i);
        b.oncontextmenu = e => { e.preventDefault(); flag(i); };
      });
    }
    lv = MJ.diff(root, 'ms_lv', 1, v => { lv = v; best = store.get(bk(), null); clearInterval(timer); build(); fresh(); });
    best = store.get(bk(), null);
    const stats = () => ui.stats([['Mines', M - flags], ['Temps', elapsed + ' s'], ['Record', best == null ? '–' : best + ' s']]);
    const nb = i => { const r = Math.floor(i / C), c = i % C, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < R && cc >= 0 && cc < C) o.push(rr * C + cc); } return o; };
    function place(safe) {
      const ban = new Set([safe, ...nb(safe)]);
      shuffle([...Array(R * C).keys()].filter(i => !ban.has(i))).slice(0, M).forEach(i => cells[i].m = true);
      cells.forEach((c, i) => c.n = nb(i).filter(j => cells[j].m).length);
    }
    function render(boom) {
      btns.forEach((b, i) => {
        const c = cells[i]; b.className = 'mc' + (c.open ? ' op' : '') + (i === boom ? ' boom' : '');
        b.innerHTML = c.open ? (c.n ? c.n : '') : c.flag ? FLAG : (over && c.m ? MINE : '');
        b.style.color = c.open ? NC[c.n] : '';
      });
      segs.forEach(s => s.setAttribute('aria-pressed', (+s.dataset.m === 1) === flagMode));
      stats();
    }
    function reveal(i) {
      const c = cells[i]; if (over || c.open || c.flag) return;
      if (first) { first = false; place(i); timer = setInterval(() => { elapsed++; stats(); }, 1000); }
      if (c.m) { over = true; clearInterval(timer); msg.textContent = 'Boum ! Tu es tombé sur une mine.'; MJ.tone(110, .4, 'sawtooth', .1); return render(i); }
      const st = [i];
      while (st.length) { const j = st.pop(), d = cells[j]; if (d.open || d.flag) continue; d.open = true; opened++; if (!d.n) nb(j).forEach(k => { if (!cells[k].open && !cells[k].m) st.push(k); }); }
      MJ.pop(1.4);
      if (opened === R * C - M) {
        over = true; clearInterval(timer);
        const rec = best == null || elapsed < best; if (rec) { best = elapsed; store.set(bk(), best); }
        cells.forEach(d => { if (d.m) d.flag = true; }); flags = M;
        msg.textContent = 'Gagné en ' + elapsed + ' s' + (rec ? ', nouveau record !' : ' !');
      }
      render();
    }
    function flag(i) { const c = cells[i]; if (over || c.open || first) return; c.flag = !c.flag; flags += c.flag ? 1 : -1; MJ.tone(c.flag ? 700 : 500, .06, 'square', .05); render(); }
    function fresh() { clearInterval(timer); cells = Array.from({ length: R * C }, () => ({ m: false, n: 0, open: false, flag: false })); first = true; over = false; flags = 0; opened = 0; elapsed = 0; msg.textContent = 'Le premier coup ne tombe jamais sur une mine.'; render(); }
    segs.forEach(s => s.onclick = () => { flagMode = s.dataset.m === '1'; render(); });
    root.querySelector('.btn').onclick = fresh;
    build(); fresh();
    return { cleanup() { clearInterval(timer); } };
  }
});

/* ---------- Puissance 4 ---------- */
MJ.add('puissance4', {
  name: 'Puissance 4', c: '--c1', desc: "Aligne quatre jetons, contre l'ordi ou à deux.",
  thumb: (() => {
    const P = ['.....', '..R..', '.YRY.', 'RYRYY'], cl = { R: '#ff5d5d', Y: '#ffd23f', '.': '#fffdf5' };
    let s = '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="40" y="14" width="120" height="94" rx="10" fill="#4d7cff" stroke="#1d1a2f" stroke-width="3"/>';
    P.forEach((row, r) => [...row].forEach((ch, c) => { s += '<circle cx="' + (56 + c * 22) + '" cy="' + (32 + r * 21) + '" r="8.5" fill="' + cl[ch] + '" stroke="#1d1a2f" stroke-width="2.5"/>'; }));
    return s + '</svg>';
  })(),
  rec() { const t = store.get('p4_tally', null); return t && (t.w + t.d + t.l) ? plural(t.w, 'victoire', 'victoires') + ' sur ' + (t.w + t.d + t.l) : null; },
  init(root) {
    const ORD = [3, 2, 4, 1, 5, 0, 6];
    const W4 = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const w = []; for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr > 5 || cc < 0 || cc > 6) break; w.push(rr * 7 + cc); } if (w.length === 4) W4.push(w); }
    let b, over, turn, timer, last = -1, level = store.get('p4_level', 'difficile');
    const t = store.get('p4_tally', { w: 0, d: 0, l: 0 }), duo = store.get('p4_duo', { x: 0, o: 0, d: 0 });
    root.innerHTML = '<div class="play"><div class="seg"><button data-l="facile">Facile</button><button data-l="moyen">Moyen</button><button data-l="difficile">Difficile</button><button data-l="deux">À deux</button></div><div class="p4 board-box"></div><p class="msg"></p><button class="btn">Nouvelle partie</button></div>';
    const grid = root.querySelector('.p4'), msg = root.querySelector('.msg'), segs = [...root.querySelectorAll('.seg button')];
    grid.innerHTML = Array.from({ length: 42 }, (_, i) => '<button class="hole" data-c="' + (i % 7) + '" style="--r:' + Math.floor(i / 7) + '" aria-label="Colonne ' + (i % 7 + 1) + '"></button>').join('');
    const holes = [...grid.children];
    const stats = () => level === 'deux' ? ui.stats([['Joueur 1', duo.x], ['Nuls', duo.d], ['Joueur 2', duo.o]]) : ui.stats([['Gagnées', t.w], ['Nuls', t.d], ['Perdues', t.l]]);
    const win = bb => { for (const w of W4) { const p = bb[w[0]]; if (p && p === bb[w[1]] && p === bb[w[2]] && p === bb[w[3]]) return { p, w }; } return bb.every(Boolean) ? { p: '=' } : null; };
    const drop = (bb, c) => { for (let r = 5; r >= 0; r--) if (!bb[r * 7 + c]) return r * 7 + c; return -1; };
    function heur(bb) {
      let s = 0; for (let r = 0; r < 6; r++) s += bb[r * 7 + 3] === 'O' ? 3 : bb[r * 7 + 3] === 'X' ? -3 : 0;
      for (const w of W4) { let o = 0, x = 0; for (const i of w) { if (bb[i] === 'O') o++; else if (bb[i] === 'X') x++; } if (o && x) continue; s += o === 3 ? 5 : o === 2 ? 2 : 0; s -= x === 3 ? 6 : x === 2 ? 2 : 0; }
      return s;
    }
    function mm(bb, d, a, be, max) {
      const r = win(bb); if (r) return r.p === 'O' ? 1000 + d : r.p === 'X' ? -1000 - d : 0;
      if (!d) return heur(bb);
      let best = max ? -1e9 : 1e9;
      for (const c of ORD) {
        const i = drop(bb, c); if (i < 0) continue;
        bb[i] = max ? 'O' : 'X'; const v = mm(bb, d - 1, a, be, !max); bb[i] = '';
        if (max) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); be = Math.min(be, v); }
        if (a >= be) break;
      }
      return best;
    }
    function ai() {
      const free = ORD.filter(c => drop(b, c) >= 0);
      if (level === 'facile' && Math.random() < .4) return free[rnd(free.length)];
      if (level === 'moyen' && Math.random() < .12) return free[rnd(free.length)];
      const depth = level === 'facile' ? 2 : level === 'moyen' ? 4 : 6; let best = -1e9, pick = free[0];
      for (const c of free) { const i = drop(b, c); b[i] = 'O'; const v = mm(b, depth - 1, -1e9, 1e9, false); b[i] = ''; if (v > best) { best = v; pick = c; } }
      return pick;
    }
    function render(r) {
      holes.forEach((h, i) => { h.className = 'hole' + (b[i] ? ' ' + b[i] : '') + (i === last ? ' new' : '') + (r && r.w && r.w.includes(i) ? ' win' : ''); h.disabled = over || (level !== 'deux' && turn !== 'X'); });
      segs.forEach(s => s.setAttribute('aria-pressed', s.dataset.l === level));
    }
    function end(r) {
      over = true;
      if (level === 'deux') { if (r.p === 'X') { duo.x++; msg.textContent = 'Joueur 1 (rouge) gagne !'; } else if (r.p === 'O') { duo.o++; msg.textContent = 'Joueur 2 (jaune) gagne !'; } else { duo.d++; msg.textContent = 'Grille pleine : match nul.'; } MJ.tone(880, .25); store.set('p4_duo', duo); stats(); return render(r); }
      if (r.p === 'X') { t.w++; msg.textContent = 'Bravo, quatre alignés !'; MJ.tone(880, .25); }
      else if (r.p === 'O') { t.l++; msg.textContent = "L'ordi a aligné ses quatre jetons."; }
      else { t.d++; msg.textContent = 'Grille pleine : match nul.'; }
      store.set('p4_tally', t); stats(); render(r);
    }
    function put(c, p) { const i = drop(b, c); if (i < 0) return false; b[i] = p; last = i; MJ.pop(p === 'X' ? .8 : 1.1); return true; }
    function play(c) {
      if (over) return;
      if (level === 'deux') { if (!put(c, turn)) return; const rd = win(b); if (rd) return end(rd); turn = turn === 'X' ? 'O' : 'X'; msg.textContent = turn === 'X' ? 'Joueur 1 (rouge), à toi.' : 'Joueur 2 (jaune), à toi.'; return render(); }
      if (turn !== 'X' || !put(c, 'X')) return;
      const r = win(b); if (r) return end(r);
      turn = 'O'; msg.textContent = "L'ordi réfléchit…"; render();
      timer = setTimeout(() => { put(ai(), 'O'); turn = 'X'; const r2 = win(b); if (r2) return end(r2); msg.textContent = 'À toi : touche une colonne.'; render(); }, 380);
    }
    function fresh() { clearTimeout(timer); b = Array(42).fill(''); over = false; turn = 'X'; last = -1; msg.textContent = level === 'deux' ? 'Joueur 1 (rouge) commence. Touche une colonne.' : 'Tu as les jetons rouges. Touche une colonne.'; stats(); render(); }
    holes.forEach(h => h.onclick = () => play(+h.dataset.c));
    segs.forEach(s => s.onclick = () => { level = s.dataset.l; store.set('p4_level', level); fresh(); });
    root.querySelector('.btn').onclick = fresh;
    stats(); fresh();
    return { cleanup() { clearTimeout(timer); }, key(e) { const n = +e.key; if (n >= 1 && n <= 7) { play(n - 1); return true; } } };
  }
});

/* ---------- Pendu ---------- */
MJ.add('pendu', {
  name: 'Pendu', c: '--c5', desc: 'Devine le mot lettre par lettre, seul ou à deux.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><g stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"><path d="M18 104H80M34 104V16H86V26M34 38L56 16"/></g><g stroke="#ffd23f" stroke-width="5" stroke-linecap="round" fill="none"><circle cx="86" cy="36" r="10"/><path d="M86 46V72M86 54L74 64M86 54L98 64M86 72L76 88"/></g><g fill="#fff" font-family="Fredoka,sans-serif" font-weight="700" font-size="20" text-anchor="middle"><text x="118" y="80">P</text><text x="138" y="80"> </text><text x="158" y="80">N</text><text x="178" y="80"> </text></g><path d="M110 86h16M130 86h16M150 86h16M170 86h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>',
  rec() { const t = store.get('pendu_t', null); return t && t.w ? plural(t.w, 'mot trouvé', 'mots trouvés') : null; },
  init(root) {
    const WORDS = EN ? {
      'Animals': ['ELEPHANT', 'GIRAFFE', 'KANGAROO', 'CROCODILE', 'BUTTERFLY', 'HEDGEHOG', 'DOLPHIN', 'SQUIRREL', 'PENGUIN', 'TORTOISE', 'HIPPOPOTAMUS', 'OCTOPUS'],
      'Fruit and vegetables': ['PINEAPPLE', 'RASPBERRY', 'CARROT', 'EGGPLANT', 'CHERRY', 'PUMPKIN', 'TANGERINE', 'ARTICHOKE', 'BROCCOLI', 'BLUEBERRY'],
      'Jobs': ['BAKER', 'FIREFIGHTER', 'ASTRONAUT', 'GARDENER', 'PHARMACIST', 'MUSICIAN', 'ARCHITECT', 'CARPENTER', 'PLUMBER', 'JOURNALIST'],
      'Countries': ['ARGENTINA', 'AUSTRALIA', 'NORWAY', 'PORTUGAL', 'JAPAN', 'MEXICO', 'SWITZERLAND', 'CANADA', 'ICELAND', 'MOROCCO'],
      'Objects': ['UMBRELLA', 'COMPUTER', 'TELESCOPE', 'COMPASS', 'LAMPPOST', 'SCOOTER', 'CLOCK', 'ACCORDION', 'VACUUM', 'SAUCEPAN'],
      'Sports': ['CLIMBING', 'BADMINTON', 'SWIMMING', 'HANDBALL', 'FENCING', 'DIVING', 'CYCLING', 'SKATEBOARD']
    } : {
      'Animaux': ['ELEPHANT', 'GIRAFE', 'KANGOUROU', 'CROCODILE', 'PAPILLON', 'HERISSON', 'DAUPHIN', 'ECUREUIL', 'PINGOUIN', 'TORTUE', 'HIPPOPOTAME', 'MARMOTTE'],
      'Fruits et légumes': ['ANANAS', 'FRAMBOISE', 'CAROTTE', 'AUBERGINE', 'CERISE', 'CITROUILLE', 'MANDARINE', 'ARTICHAUT', 'POIREAU', 'MYRTILLE'],
      'Métiers': ['BOULANGER', 'POMPIER', 'ASTRONAUTE', 'JARDINIER', 'PHARMACIEN', 'MUSICIEN', 'ARCHITECTE', 'FACTEUR', 'FROMAGER', 'HORLOGER'],
      'Pays': ['ARGENTINE', 'AUSTRALIE', 'NORVEGE', 'PORTUGAL', 'JAPON', 'MEXIQUE', 'SUISSE', 'CANADA', 'ISLANDE', 'MAROC'],
      'Objets': ['PARAPLUIE', 'ORDINATEUR', 'TELESCOPE', 'BOUSSOLE', 'LAMPADAIRE', 'TROTTINETTE', 'HORLOGE', 'ACCORDEON', 'ASPIRATEUR', 'CASSEROLE'],
      'Sports': ['ESCALADE', 'BADMINTON', 'NATATION', 'HANDBALL', 'ESCRIME', 'PLONGEE', 'CYCLISME', 'SKATEBOARD']
    };
    const MAXS = [8, 6, 5, 4], t = store.get('pendu_t', { w: 0, l: 0, s: 0 }); let MAX = 6;
    let word, cat, got, errors, over, mode = 'solo'; const duo = { w: 0, l: 0 };
    root.innerHTML = '<div class="play pendu"><div class="seg"><button data-m="solo">Solo</button><button data-m="duo">À deux</button></div><form class="secret" hidden><label for="pw">Joueur 1, écris un mot secret. Joueur 2, ne regarde pas !</label><input id="pw" type="password" autocomplete="off" maxlength="16" spellcheck="false"><button class="btn">Valider le mot</button></form><svg viewBox="0 0 200 200" aria-hidden="true"><path class="gal" d="M20 192H130M50 192V14H140V34M50 54L90 14"/>' +
      '<circle class="man" cx="140" cy="52" r="17"/><path class="man" d="M140 69V124"/><path class="man" d="M140 84L116 106"/><path class="man" d="M140 84L164 106"/><path class="man" d="M140 124L120 160"/><path class="man" d="M140 124L160 160"/></svg>' +
      '<p class="cat"></p><div class="word"></div><p class="msg"></p><div class="kb">' + AZERTY.map(r => '<div class="kbr">' + [...r].map(l => '<button data-l="' + l + '">' + l + '</button>').join('') + '</div>').join('') + '</div><button class="btn">Nouveau mot</button></div>';
    const parts = [...root.querySelectorAll('.man')], wd = root.querySelector('.word'), msg = root.querySelector('.msg'), keys = [...root.querySelectorAll('.kbr button')];
    const stats = () => mode === 'duo' ? ui.stats([['Trouvés', duo.w], ['Ratés', duo.l]]) : ui.stats([['Trouvés', t.w], ['Ratés', t.l], ['Série', t.s]]);
    function render() {
      wd.innerHTML = [...word].map(l => '<span class="' + (over && !got.has(l) ? 'miss' : '') + '">' + (got.has(l) || over ? l : '&nbsp;') + '</span>').join('');
      parts.forEach((p, i) => p.classList.toggle('on', i < Math.ceil(errors * parts.length / MAX)));
      keys.forEach(k => { const l = k.dataset.l, used = got.has(l) || k.dataset.bad; k.disabled = over || !!used; k.className = got.has(l) && word.includes(l) ? 'good' : k.dataset.bad ? 'bad' : ''; });
      stats();
    }
    function guess(l) {
      if (over || got.has(l)) return;
      const k = keys.find(x => x.dataset.l === l); if (!k || k.dataset.bad) return;
      if (word.includes(l)) { got.add(l); MJ.tone(620, .1); } else { k.dataset.bad = '1'; errors++; MJ.tone(180, .15, 'square', .06); }
      if ([...word].every(x => got.has(x))) { over = true; if (mode === 'duo') duo.w++; else { t.w++; t.s++; store.set('pendu_t', t); } msg.textContent = 'Bravo, tu as trouvé ' + word + ' !'; }
      else if (errors >= MAX) { over = true; if (mode === 'duo') duo.l++; else { t.l++; t.s = 0; store.set('pendu_t', t); } msg.textContent = 'Perdu, le mot était ' + word + '.'; }
      else msg.textContent = (MAX - errors) + ' erreur' + (MAX - errors > 1 ? 's' : '') + ' possible' + (MAX - errors > 1 ? 's' : '') + '.';
      render();
    }
    const form = root.querySelector('.secret'), pw = root.querySelector('#pw'), segs = [...root.querySelectorAll('.seg button')];
    let lv = MJ.diff(root, 'pendu_lv', 1, v => { lv = v; fresh(); });
    const gameEls = ['svg', '.cat', '.word', '.kb', '.play > .btn'].map(s => root.querySelector(s));
    function begin(w, c) {
      word = w; got = new Set(); errors = 0; over = false; keys.forEach(k => delete k.dataset.bad); MAX = MAXS[lv];
      if (lv === 0 && mode === 'solo') { got.add(word[0]); got.add(word[word.length - 1]); }
      if (lv >= 2 && mode === 'solo') c = 'Catégorie secrète';
      form.hidden = true; gameEls.forEach(e => e.hidden = false);
      root.querySelector('.cat').textContent = c + ' (' + word.length + ' lettres)';
      msg.textContent = mode === 'duo' ? 'Joueur 2, choisis une lettre.' : 'Choisis une lettre.'; render();
    }
    function fresh() {
      segs.forEach(s => s.setAttribute('aria-pressed', s.dataset.m === mode));
      if (mode === 'duo') { over = true; form.hidden = false; gameEls.forEach(e => e.hidden = true); pw.value = ''; msg.textContent = ''; stats(); setTimeout(() => pw.focus(), 50); return; }
      const cats = Object.keys(WORDS); cat = cats[rnd(cats.length)]; const list = WORDS[cat];
      begin(list[rnd(list.length)], 'Catégorie : ' + cat);
    }
    form.onsubmit = e => { e.preventDefault(); const w = norm(pw.value).replace(/[^A-Z]/g, ''); if (w.length < 3) { msg.textContent = 'Il faut un mot d’au moins 3 lettres.'; return; } begin(w, 'Mot choisi par Joueur 1'); };
    segs.forEach(s => s.onclick = () => { mode = s.dataset.m; fresh(); });
    keys.forEach(k => k.onclick = () => guess(k.dataset.l));
    root.querySelector('.play > .btn').onclick = fresh;
    fresh();
    return { key(e) { const l = norm(e.key); if (/^[A-Z]$/.test(l)) { guess(l); return true; } if (e.key === 'Enter' && over) { fresh(); return true; } } };
  }
});

/* ---------- Simon ---------- */
MJ.add('simon', {
  name: 'Simon', c: '--c4', desc: "Répète la suite de couleurs qui s'allonge.",
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><g stroke="#1d1a2f" stroke-width="4" stroke-linejoin="round"><path d="M100 60V16A44 44 0 0 1 144 60Z" fill="#22b573"/><path d="M100 60H144A44 44 0 0 1 100 104Z" fill="#4d7cff"/><path d="M100 60V104A44 44 0 0 1 56 60Z" fill="#ffd23f"/><path d="M100 60H56A44 44 0 0 1 100 16Z" fill="#ffb3b3"/><circle cx="100" cy="60" r="14" fill="#fffdf5"/></g></svg>',
  rec() { const b = store.get('simon_best', 0); return b ? 'Record : niveau ' + b : null; },
  init(root) {
    const F = [392, 330, 262, 196], SPD = [[720, 380, 18], [560, 240, 22], [440, 190, 22], [340, 150, 22]], bk = () => lv === 1 ? 'simon_best' : 'simon_best_' + lv;
    let seq = [], pos = 0, state = 'idle', timers = [], best = store.get('simon_best', 0);
    root.innerHTML = '<div class="play"><div class="simon board-box"><button class="sp" data-i="0" aria-label="Vert"></button><button class="sp" data-i="1" aria-label="Rouge"></button><button class="sp" data-i="2" aria-label="Jaune"></button><button class="sp" data-i="3" aria-label="Bleu"></button><div class="scenter"><button>Jouer</button></div></div><p class="msg">Regarde la suite, puis répète-la. Le son aide !</p></div>';
    const pads = [...root.querySelectorAll('.sp')], center = root.querySelector('.scenter'), msg = root.querySelector('.msg');
    let lv = MJ.diff(root, 'simon_lv', 1, v => { lv = v; best = store.get(bk(), 0); timers.forEach(clearTimeout); timers = []; seq = []; state = 'idle'; pads.forEach(p => p.classList.remove('lit')); setCenter('Jouer', true); msg.textContent = ''; stats(); });
    best = store.get(bk(), 0);
    const stats = () => ui.stats([['Niveau', seq.length], ['Record', best]]);
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    function flash(i, ms) { pads[i].classList.add('lit'); MJ.tone(F[i], ms / 1000 + .05); later(() => pads[i].classList.remove('lit'), ms); }
    function setCenter(txt, btn) { center.innerHTML = btn ? '<button>' + txt + '</button>' : '<span>' + txt + '</span>'; if (btn) center.querySelector('button').onclick = start; }
    function show() {
      state = 'show'; pos = 0; setCenter('Niveau ' + seq.length); msg.textContent = 'Regarde bien…';
      const sp = Math.max(SPD[lv][1], SPD[lv][0] - seq.length * SPD[lv][2]);
      seq.forEach((c, k) => later(() => flash(c, sp * .7), 500 + k * sp));
      later(() => { state = 'input'; msg.textContent = 'À toi ! Répète la suite.'; }, 500 + seq.length * sp);
    }
    function start() { timers.forEach(clearTimeout); timers = []; seq = [rnd(4)]; stats(); show(); }
    function press(i) {
      if (state !== 'input') return;
      flash(i, 220);
      if (seq[pos] !== i) {
        state = 'over'; MJ.tone(110, .5, 'sawtooth', .1);
        const lvl = seq.length - 1; msg.textContent = 'Raté ! Tu as réussi ' + plural(lvl, 'niveau', 'niveaux') + '.';
        setCenter('Rejouer', true); return;
      }
      pos++;
      if (pos === seq.length) {
        if (seq.length > best) { best = seq.length; store.set(bk(), best); }
        state = 'wait'; msg.textContent = 'Bien joué !';
        later(() => { seq.push(rnd(4)); stats(); show(); }, 700);
      }
    }
    pads.forEach(p => p.addEventListener('pointerdown', e => { e.preventDefault(); press(+p.dataset.i); }));
    setCenter('Jouer', true); stats();
    return { cleanup() { timers.forEach(clearTimeout); }, key(e) { const n = +e.key; if (n >= 1 && n <= 4) { press(n - 1); return true; } if ((e.key === ' ' || e.key === 'Enter') && (state === 'idle' || state === 'over')) { start(); return true; } } };
  }
});

/* ---------- Casse-briques ---------- */
MJ.add('briques', {
  name: 'Casse-briques', c: '--c6', desc: 'Renvoie la balle et casse tous les murs.',
  thumb: (() => {
    const cl = ['#ffd23f', '#fffdf5', '#4d7cff']; let s = '<svg viewBox="0 0 200 120" aria-hidden="true"><g stroke="#1d1a2f" stroke-width="2.5">';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { if ((r === 2 && c === 3) || (r === 2 && c === 4) || (r === 1 && c === 4)) continue; s += '<rect x="' + (20 + c * 27) + '" y="' + (14 + r * 13) + '" width="24" height="10" rx="3" fill="' + cl[r] + '"/>'; }
    return s + '</g><circle cx="126" cy="74" r="6" fill="#1d1a2f"/><path d="M104 96L124 76" stroke="#1d1a2f" stroke-width="2" stroke-dasharray="3 4"/><rect x="80" y="98" width="48" height="8" rx="4" fill="#1d1a2f"/></svg>';
  })(),
  rec() { const b = store.get('br_best', 0); return b ? 'Record : ' + b + ' points' : null; },
  init(root) {
    const LW = 360, LH = 480, PW = 72, PY = 446, R = 6, COLS = 8, BW = 40, BH = 16, GX = 4, OX = 6, OY = 60;
    const LEVELS = [
      ['Le mur', ['11111111', '11111111', '11111111', '11111111', '11111111']],
      ['La pyramide', ['...11...', '..1111..', '.111111.', '11111111', '22222222']],
      ['Le damier', ['1.1.1.1.', '.1.1.1.1', '1.1.1.1.', '.1.1.1.1', '2.2.2.2.', '.2.2.2.2']],
      ['Le diamant', ['...22...', '..2112..', '.211112.', '21111112', '.211112.', '..2112..', '...22...']],
      ['Le cœur', ['.11..11.', '11111111', '12222221', '.111111.', '..1111..', '...11...']],
      ['La forteresse', ['22222222', '2......2', '2.1111.2', '2.1##1.2', '2.1111.2', '2......2']],
      ['Les envahisseurs', ['..1..1..', '.111111.', '11.11.11', '11111111', '1.1..1.1', '.2....2.']],
      ['Les colonnes', ['2.2..2.2', '1.1..1.1', '1#1..1#1', '1.1..1.1', '1.1..1.1', '2.2##2.2']],
      ['Le sablier', ['22222222', '.111111.', '..1111..', '...##...', '..1111..', '.111111.', '22222222']],
      ['Les vagues', ['11......', '2211....', '..2211..', '....2211', '......22', '1#....#1']]
    ];
    function genPattern(lv) {
      let rows, cnt;
      do {
        rows = []; cnt = 0; const nr = 5 + rnd(3), p2 = Math.min(.45, .12 + lv * .02);
        for (let r = 0; r < nr; r++) { let half = ''; for (let c = 0; c < 4; c++) { const x = Math.random(); const ch = x < .22 ? '.' : x < .22 + p2 ? '2' : (r > 0 && x > .95) ? '#' : '1'; half += ch; if (ch === '1' || ch === '2') cnt += 2; } rows.push(half + [...half].reverse().join('')); }
      } while (cnt < 16);
      return ['Niveau surprise', rows];
    }
    let px = LW / 2, hold = { L: 0, R: 0 }, ball, bricks, score = 0, lives = 3, level = 1, state = 'idle', raf, last = 0, C = {}, best = store.get('br_best', 0);
    root.innerHTML = '<div class="play"><div class="cbox board-box" style="aspect-ratio:3/4"><canvas></canvas>' + MJ.overlay('b', '10 murs différents, puis des niveaux surprises. Les briques à reflet demandent deux coups, les grises sont incassables.', 'Jouer') + '</div><p class="hint">Bouge la souris ou ton doigt (ou ← →) pour diriger la raquette. Touche ou Espace pour lancer la balle.</p></div>';
    const box = root.querySelector('.cbox'), ov = root.querySelector('#bo'), txt = root.querySelector('#bt'), go = root.querySelector('#bb');
    const stats = () => ui.stats([['Score', score], ['Balles', lives], ['Record', best]]);
    const loadC = () => { C = { bg: col('--cell'), ink: col('--ink'), edge: col('--edge'), c1: col('--c1'), c2: col('--c2'), c3: col('--c3'), c4: col('--c4'), c6: col('--c6') }; };
    let lvName = '';
    function build() { const [nm, pat] = level <= LEVELS.length ? LEVELS[level - 1] : genPattern(level); lvName = nm; bricks = []; pat.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '.') bricks.push({ x: OX + c * (BW + GX), y: OY + r * (BH + GX), r, t: ch, hp: ch === '2' ? 2 : 1, on: true }); })); }
    function serve() { ball = { x: px, y: PY - R - 1, vx: 0, vy: 0, stuck: true }; }
    function reset() { score = 0; lives = 3; level = 1; build(); serve(); stats(); }
    function launch() { if (state !== 'run' || !ball.stuck) return; const sp = 270 + level * 30, a = Math.random() * .6 - .3; ball.vx = sp * Math.sin(a); ball.vy = -sp * Math.cos(a); ball.stuck = false; }
    function step(dt) {
      px = Math.max(PW / 2, Math.min(LW - PW / 2, px + (hold.R - hold.L) * 440 * dt));
      if (ball.stuck) { ball.x = px; ball.y = PY - R - 1; return; }
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); }
      if (ball.x > LW - R) { ball.x = LW - R; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < R) { ball.y = R; ball.vy = Math.abs(ball.vy); }
      if (ball.vy > 0 && ball.y + R >= PY && ball.y + R <= PY + 14 && Math.abs(ball.x - px) <= PW / 2 + R) {
        const sp = Math.hypot(ball.vx, ball.vy), a = Math.max(-1, Math.min(1, (ball.x - px) / (PW / 2))) * 1.05;
        ball.vx = sp * Math.sin(a); ball.vy = -sp * Math.cos(a); ball.y = PY - R; MJ.tone(330, .05, 'square', .05);
      }
      for (const b of bricks) {
        if (!b.on) continue;
        if (ball.x + R > b.x && ball.x - R < b.x + BW && ball.y + R > b.y && ball.y - R < b.y + BH) {
          if (b.t !== '#') { b.hp--; if (b.hp <= 0) { b.on = false; score += 10 * level; if (score > best) { best = score; store.set('br_best', best); } } }
          const ox = Math.min(ball.x + R - b.x, b.x + BW - ball.x + R), oy = Math.min(ball.y + R - b.y, b.y + BH - ball.y + R);
          if (ox < oy) ball.vx = -ball.vx; else ball.vy = -ball.vy;
          MJ.tone(b.t === '#' ? 1300 : 500 + (7 - b.r) * 70, .06, b.t === '#' ? 'triangle' : 'square', .05); stats(); break;
        }
      }
      if (!bricks.some(b => b.on && b.t !== '#')) { level++; build(); serve(); MJ.tone(880, .3); return; }
      if (ball.y - R > LH) { lives--; stats(); if (lives <= 0) return end(); serve(); }
    }
    function end() { state = 'over'; txt.textContent = 'Partie finie : ' + score + ' points. Record : ' + best + '.'; go.textContent = 'Rejouer'; ov.hidden = false; }
    function draw() {
      const ctx = st.ctx; if (!C.bg) return;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, LW, LH);
      const rows = [C.c1, C.c4, '#ffd23f', C.c2, C.c3];
      ctx.lineWidth = 2; ctx.strokeStyle = C.edge;
      for (const b of bricks) if (b.on) {
        ctx.fillStyle = b.t === '#' ? '#9aa0ad' : rows[b.r % rows.length]; MJ.rr(ctx, b.x, b.y, BW, BH, 4); ctx.fill(); ctx.stroke();
        if (b.t === '#') { ctx.fillStyle = '#5d6270'; for (const dx of [6, BW - 6]) { ctx.beginPath(); ctx.arc(b.x + dx, b.y + BH / 2, 2, 0, 7); ctx.fill(); } }
        else if (b.hp > 1) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(b.x + 4, b.y + BH - 6, BW - 8, 3); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(b.x + 4, b.y + 3, BW - 8, 3); }
      }
      ctx.fillStyle = C.ink; MJ.rr(ctx, px - PW / 2, PY, PW, 10, 5); ctx.fill();
      ctx.beginPath(); ctx.arc(ball.x, ball.y, R, 0, 7); ctx.fill();
      ctx.font = '700 15px Fredoka, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('Niveau ' + level + ' · ' + lvName, 10, 30);
      if (state === 'run' && ball.stuck) { ctx.textAlign = 'center'; ctx.font = '700 22px Fredoka, sans-serif'; ctx.fillText(lvName, LW / 2, PY - 72); ctx.font = '700 15px Fredoka, sans-serif'; ctx.fillText('Touche pour lancer', LW / 2, PY - 44); }
    }
    function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(.03, (t - last) / 1000 || 0); last = t; if (state === 'run') { step(dt / 2); step(dt / 2); } draw(); }
    reset(); loadC();
    const st = MJ.stage(box, LW, LH, draw);
    raf = requestAnimationFrame(loop);
    const off = MJ.onTheme(loadC);
    const follow = e => { const p = st.pos(e); px = Math.max(PW / 2, Math.min(LW - PW / 2, p.x)); };
    box.addEventListener('pointermove', follow);
    box.addEventListener('pointerdown', e => { if (e.target.closest('.over')) return; follow(e); launch(); });
    go.onclick = () => { reset(); state = 'run'; ov.hidden = true; };
    return {
      key(e) {
        if (e.key === 'ArrowLeft') { hold.L = 1; return true; } if (e.key === 'ArrowRight') { hold.R = 1; return true; }
        if (e.key === ' ') { if (state === 'run') launch(); else go.click(); return true; }
      },
      keyup(e) { if (e.key === 'ArrowLeft') hold.L = 0; if (e.key === 'ArrowRight') hold.R = 0; },
      cleanup() { cancelAnimationFrame(raf); st.stop(); off(); }
    };
  }
});

/* ---------- Oiseau volant ---------- */
MJ.add('oiseau', {
  name: 'Oiseau volant', c: '--c3', desc: 'Tape pour voler entre les tuyaux.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><ellipse cx="40" cy="26" rx="20" ry="7" fill="#fff" opacity=".8"/><ellipse cx="172" cy="104" rx="16" ry="6" fill="#fff" opacity=".6"/><g fill="#22b573" stroke="#1d1a2f" stroke-width="3"><rect x="122" y="-4" width="30" height="40"/><rect x="117" y="30" width="40" height="11" rx="3"/><rect x="122" y="84" width="30" height="40"/><rect x="117" y="78" width="40" height="11" rx="3"/></g><g stroke="#1d1a2f" stroke-width="3"><circle cx="72" cy="60" r="14" fill="#ffd23f"/><ellipse cx="65" cy="64" rx="7" ry="4.5" fill="#fff1c9" stroke-width="2"/><circle cx="77" cy="55" r="4.5" fill="#fff" stroke-width="2"/><path d="M85 59l11 3-11 4z" fill="#ff9f1c" stroke-width="2" stroke-linejoin="round"/></g><circle cx="78.5" cy="55" r="2" fill="#1d1a2f"/></svg>',
  rec() { const b = store.get('fl_best', 0); return b ? 'Record : ' + plural(b, 'tuyau', 'tuyaux') : null; },
  init(root) {
    const LW = 360, LH = 540, GR = LH - 56, BX = 100, BR = 14, PWD = 62, G = 1500, FL = -440;
    const CFG = [[185, 140, 1.6], [150, 165, 1.45], [132, 185, 1.35], [118, 205, 1.25]], bk = () => lv === 1 ? 'fl_best' : 'fl_best_' + lv;
    let lv = 1, GAP, SP, EVERY; const setLv = () => { [GAP, SP, EVERY] = CFG[lv]; }; setLv();
    let by = LH / 2 - 40, vy = 0, pipes = [], score = 0, state = 'idle', raf, last = 0, spawn = 0, t = 0, C = {}, best = store.get('fl_best', 0);
    root.innerHTML = '<div class="play"><div class="cbox board-box" style="aspect-ratio:2/3"><canvas></canvas>' + MJ.overlay('f', "Touche l'écran ou Espace pour battre des ailes.", 'Jouer') + '</div></div>';
    const box = root.querySelector('.cbox'), ov = root.querySelector('#fo'), txt = root.querySelector('#ft'), go = root.querySelector('#fb');
    const stats = () => ui.stats([['Score', score], ['Record', best]]);
    lv = MJ.diff(root, 'fl_lv', 1, v => { lv = v; setLv(); best = store.get(bk(), 0); reset(); state = 'idle'; txt.textContent = "Touche l'écran ou Espace pour battre des ailes."; go.textContent = 'Jouer'; ov.hidden = false; });
    setLv(); best = store.get(bk(), 0);
    const loadC = () => { C = { s1: col('--sky1'), s2: col('--sky2'), c2: col('--c2'), edge: '#1d1a2f' }; };
    function reset() { by = LH / 2 - 40; vy = 0; pipes = []; spawn = .9; score = 0; stats(); }
    function flap() { if (state === 'run') { vy = FL; MJ.tone(700, .06, 'sine', .06); } }
    function step(dt) {
      t += dt;
      if (state === 'idle') { by = LH / 2 - 40 + Math.sin(t * 3) * 8; return; }
      if (state !== 'run') return;
      vy += G * dt; by += vy * dt; spawn -= dt;
      if (spawn <= 0) { spawn = EVERY; pipes.push({ x: LW, g: 70 + Math.random() * (GR - GAP - 140), p: false }); }
      for (const p of pipes) {
        p.x -= SP * dt;
        if (!p.p && p.x + PWD < BX - BR) { p.p = true; score++; MJ.tone(990, .08, 'sine', .08); if (score > best) { best = score; store.set(bk(), best); } stats(); }
      }
      pipes = pipes.filter(p => p.x > -PWD - 10);
      if (by + BR > GR || by - BR < 0) return end();
      for (const p of pipes) if (BX + BR - 3 > p.x && BX - BR + 3 < p.x + PWD && (by - BR + 3 < p.g || by + BR - 3 > p.g + GAP)) return end();
    }
    function end() { state = 'over'; MJ.tone(150, .35, 'sawtooth', .08); txt.textContent = 'Aïe ! ' + plural(score, 'tuyau passé', 'tuyaux passés') + '. Record : ' + best + '.'; go.textContent = 'Rejouer'; ov.hidden = false; }
    function draw() {
      const ctx = st.ctx; if (!C.s1) return;
      const sky = ctx.createLinearGradient(0, 0, 0, GR); sky.addColorStop(0, C.s1); sky.addColorStop(1, C.s2);
      ctx.fillStyle = sky; ctx.fillRect(0, 0, LW, LH);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (let i = 0; i < 3; i++) { const x = ((i * 150 - t * 18) % (LW + 140) + LW + 140) % (LW + 140) - 70, y = 70 + i * 90; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.arc(x + 20, y - 8, 22, 0, 7); ctx.arc(x + 44, y, 16, 0, 7); ctx.fill(); }
      ctx.lineWidth = 3; ctx.strokeStyle = C.edge; ctx.fillStyle = C.c2;
      for (const p of pipes) {
        ctx.fillRect(p.x, -5, PWD, p.g + 5); ctx.strokeRect(p.x, -5, PWD, p.g + 5);
        ctx.fillRect(p.x - 5, p.g - 20, PWD + 10, 20); ctx.strokeRect(p.x - 5, p.g - 20, PWD + 10, 20);
        ctx.fillRect(p.x, p.g + GAP, PWD, GR - p.g - GAP); ctx.strokeRect(p.x, p.g + GAP, PWD, GR - p.g - GAP);
        ctx.fillRect(p.x - 5, p.g + GAP, PWD + 10, 20); ctx.strokeRect(p.x - 5, p.g + GAP, PWD + 10, 20);
      }
      ctx.fillStyle = '#e8c170'; ctx.fillRect(0, GR, LW, LH - GR); ctx.fillStyle = C.c2; ctx.fillRect(0, GR, LW, 10);
      ctx.beginPath(); ctx.moveTo(0, GR); ctx.lineTo(LW, GR); ctx.stroke();
      ctx.save(); ctx.translate(BX, by); ctx.rotate(Math.max(-.5, Math.min(1.1, state === 'run' || state === 'over' ? vy / 900 : 0)));
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, BR, 0, 7); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2; ctx.fillStyle = '#fff1c9'; ctx.beginPath(); ctx.ellipse(-5, 4 + Math.sin(t * 20) * 2, 8, 5, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(5, -5, 5, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.edge; ctx.beginPath(); ctx.arc(6.5, -5, 2.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(11, -1); ctx.lineTo(23, 3); ctx.lineTo(11, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (state !== 'idle') { ctx.font = '700 48px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeText(score, LW / 2, 80); ctx.fillStyle = '#fff'; ctx.fillText(score, LW / 2, 80); }
    }
    function loop(tm) { raf = requestAnimationFrame(loop); const dt = Math.min(.03, (tm - last) / 1000 || 0); last = tm; step(dt / 2); step(dt / 2); draw(); }
    loadC();
    const st = MJ.stage(box, LW, LH, draw);
    raf = requestAnimationFrame(loop);
    const off = MJ.onTheme(loadC);
    box.addEventListener('pointerdown', e => { if (e.target.closest('.over')) return; flap(); });
    go.onclick = () => { reset(); state = 'run'; ov.hidden = true; vy = FL; };
    stats();
    return {
      key(e) { if (e.key === ' ' || e.key === 'ArrowUp') { if (state === 'run') flap(); else go.click(); return true; } },
      cleanup() { cancelAnimationFrame(raf); st.stop(); off(); }
    };
  }
});

/* ---------- Taquin ---------- */
MJ.add('taquin', {
  name: 'Taquin', c: '--c2', desc: "Remets les tuiles dans l'ordre, sur 3×3, 4×4 ou 5×5.",
  thumb: (() => {
    const P = [1, 2, 3, 4, 0, 6, 7, 5, 8]; let s = '<svg viewBox="0 0 200 120" aria-hidden="true" font-family="Fredoka,sans-serif" font-weight="700" text-anchor="middle">';
    P.forEach((n, i) => { if (!n) return; const x = 54 + (i % 3) * 32, y = 14 + Math.floor(i / 3) * 32; s += '<rect x="' + x + '" y="' + y + '" width="28" height="28" rx="6" fill="#fffdf5" stroke="#1d1a2f" stroke-width="3"/><text x="' + (x + 14) + '" y="' + (y + 20) + '" font-size="16" fill="#1d1a2f">' + n + '</text>'; });
    return s + '</svg>';
  })(),
  rec() { const b = store.get('tq_best', null); return b != null ? 'Record : ' + b + ' coups' : null; },
  init(root) {
    const SIZES = [3, 4, 5], bk = () => lv === 1 ? 'tq_best' : 'tq_best_' + lv;
    let tl, moves, done, N, NN, btns = [], best;
    root.innerHTML = '<div class="play"><div class="tq board-box"></div><p class="msg"></p><button class="btn">Mélanger</button><p class="hint">Touche une tuile de la même ligne ou colonne que la case vide, ou utilise les flèches.</p></div>';
    const grid = root.querySelector('.tq'), msg = root.querySelector('.msg');
    let lv = MJ.diff(root, 'tq_lv', 1, v => { lv = v; build(); fresh(); }, ['Facile', 'Normal', 'Difficile']);
    const stats = () => ui.stats([['Coups', moves], ['Record', best == null ? '–' : best]]);
    function build() {
      N = SIZES[lv]; NN = N * N; best = store.get(bk(), null);
      grid.style.gridTemplateColumns = 'repeat(' + N + ',minmax(0,1fr))';
      grid.style.fontSize = N === 5 ? '.8em' : '';
      grid.innerHTML = Array.from({ length: NN }, (_, i) => '<button data-p="' + i + '"></button>').join('');
      btns = [...grid.children];
      btns.forEach(b => b.onclick = () => slide(+b.dataset.p));
    }
    function render() { btns.forEach((b, i) => { const n = tl[i]; b.textContent = n || ''; b.className = !n ? 'empty' : n === i + 1 ? 'ok' : ''; b.disabled = !n || done; }); stats(); }
    const rects = () => { const o = {}; btns.forEach(b => { if (b.textContent) o[b.textContent] = b.getBoundingClientRect(); }); return o; };
    function flipFrom(before) {
      btns.forEach(b => { const o = before[b.textContent]; if (!o || !b.animate) return; const r = b.getBoundingClientRect(), dx = o.left - r.left, dy = o.top - r.top; if (dx || dy) b.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 140, easing: 'cubic-bezier(.2,.8,.3,1)' }); });
    }
    function slide(i) {
      if (done) return false; let e = tl.indexOf(0);
      const before = rects();
      if (i < 0 || i >= NN || i === e) return false;
      const sameRow = Math.floor(i / N) === Math.floor(e / N), sameCol = i % N === e % N;
      if (!sameRow && !sameCol) return false;
      const stp = sameRow ? (i > e ? 1 : -1) : (i > e ? N : -N);
      while (e !== i) { tl[e] = tl[e + stp]; tl[e + stp] = 0; e += stp; moves++; }
      MJ.pop(1.6);
      if (tl.every((n, k) => n === (k + 1) % NN)) {
        done = true; const rec = best == null || moves < best; if (rec) { best = moves; store.set(bk(), best); }
        msg.textContent = 'Résolu en ' + moves + ' coups' + (rec ? ', nouveau record !' : ' !'); MJ.tone(880, .3);
      }
      render(); flipFrom(before); return true;
    }
    function fresh() {
      tl = [...Array(NN - 1).keys()].map(n => n + 1).concat(0); let e = NN - 1, prev = -1;
      for (let k = 0; k < 120 * N; k++) {
        const opts = [e - N, e + N, e % N ? e - 1 : -1, e % N < N - 1 ? e + 1 : -1].filter(x => x >= 0 && x < NN && x !== prev);
        const j = opts[rnd(opts.length)]; tl[e] = tl[j]; tl[j] = 0; prev = e; e = j;
      }
      moves = 0; done = false; msg.textContent = 'Les tuiles bien placées deviennent vertes.'; render();
    }
    root.querySelector('.btn').onclick = fresh;
    build(); fresh();
    return {
      key(e) {
        const d = KEYS[e.key]; if (!d) return; const em = tl.indexOf(0);
        const t = { L: em % N < N - 1 ? em + 1 : -1, R: em % N ? em - 1 : -1, U: em + N, D: em - N }[d];
        slide(t); return true;
      }
    };
  }
});

/* ---------- Réflexes ---------- */
MJ.add('reflexes', {
  name: 'Réflexes', c: '--c1', desc: "Touche dès que l'écran passe au vert.",
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><g stroke="#1d1a2f" stroke-width="4"><rect x="92" y="12" width="16" height="10" rx="3" fill="#fffdf5"/><circle cx="100" cy="66" r="40" fill="#fffdf5"/><circle cx="100" cy="66" r="30" fill="#22b573" stroke-width="3"/></g><path d="M100 66L116 48" stroke="#1d1a2f" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="66" r="5" fill="#1d1a2f"/><path d="M146 40l10-6M150 58h12M146 76l10 6" stroke="#fffdf5" stroke-width="5" stroke-linecap="round"/></svg>',
  rec() { const b = store.get('rx_best', 0); return b ? 'Record : ' + b + ' ms' : null; },
  init(root) {
    let state = 'idle', tries = [], t0 = 0, timer, best = store.get('rx_best', 0);
    root.innerHTML = '<div class="play"><button class="rx"><b>Prêt ?</b><span>Touche pour commencer une série de 5 essais.</span></button><p class="hint">Attends que le rouge passe au vert, puis touche le plus vite possible. Espace marche aussi.</p></div>';
    const pad = root.querySelector('.rx'), big = pad.querySelector('b'), sub = pad.querySelector('span');
    const avg = () => tries.length ? Math.round(tries.reduce((a, b) => a + b, 0) / tries.length) : 0;
    const stats = () => ui.stats([['Essai', tries.length + '/5'], ['Moyenne', tries.length ? avg() + ' ms' : '–'], ['Record', best ? best + ' ms' : '–']]);
    const set = (cls, b, s) => { pad.className = 'rx ' + cls; big.textContent = b; sub.textContent = s; };
    function arm() { if (tries.length >= 5) tries = []; stats(); state = 'wait'; set('wait', 'Attends…', 'Pas encore !'); timer = setTimeout(() => { state = 'go'; t0 = performance.now(); set('go', 'Touche !', ''); }, 1200 + Math.random() * 2600); }
    function hit() {
      if (state === 'wait') { clearTimeout(timer); state = 'early'; set('early', 'Trop tôt !', 'Touche pour réessayer.'); MJ.tone(160, .2, 'square', .06); return; }
      if (state === 'go') {
        const ms = Math.round(performance.now() - t0); tries.push(ms); MJ.tone(880, .08);
        if (!best || ms < best) { best = ms; store.set('rx_best', best); }
        state = 'result';
        if (tries.length >= 5) set('', ms + ' ms', 'Série finie ! Moyenne : ' + avg() + ' ms. Touche pour rejouer.');
        else set('', ms + ' ms', 'Touche pour l\'essai suivant (' + tries.length + '/5).');
        stats(); return;
      }
      arm();
    }
    pad.addEventListener('pointerdown', e => { e.preventDefault(); hit(); });
    stats();
    return { cleanup() { clearTimeout(timer); }, key(e) { if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) hit(); return true; } } };
  }
});

/* ---------- Quiz ---------- */
MJ.add('quiz', {
  name: 'Quiz', c: '--c5', desc: '10 questions de culture générale.',
  thumb: '<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M52 14H148Q160 14 160 26V54Q160 66 148 66H96L80 78V66H52Q40 66 40 54V26Q40 14 52 14Z" fill="#fffdf5" stroke="#1d1a2f" stroke-width="3"/><text x="100" y="54" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="34" fill="#7b3ff2">?</text><g stroke="#1d1a2f" stroke-width="3"><rect x="40" y="84" width="56" height="13" rx="6.5" fill="#fffdf5"/><rect x="104" y="84" width="56" height="13" rx="6.5" fill="#22b573"/><rect x="40" y="102" width="56" height="13" rx="6.5" fill="#fffdf5"/><rect x="104" y="102" width="56" height="13" rx="6.5" fill="#fffdf5"/></g></svg>',
  rec() { const b = store.get('quiz_best', null); return b != null ? 'Record : ' + b + '/10' : null; },
  init(root) {
    const Q = [
      ["Quelle est la capitale de l'Australie ?", 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
      ['Combien de côtés a un hexagone ?', '6', '5', '7', '8'],
      ['Quelle planète est la plus proche du Soleil ?', 'Mercure', 'Vénus', 'Mars', 'La Terre'],
      ['Qui a peint La Joconde ?', 'Léonard de Vinci', 'Michel-Ange', 'Raphaël', 'Botticelli'],
      ['Quel est le plus grand océan du monde ?', 'Le Pacifique', "L'Atlantique", "L'océan Indien", "L'Arctique"],
      ["Combien de joueurs d'une équipe de football sont sur le terrain ?", '11', '10', '9', '12'],
      ['Quel gaz les plantes absorbent-elles pour la photosynthèse ?', 'Le dioxyde de carbone', "L'oxygène", "L'azote", "L'hélium"],
      ['En quelle année a eu lieu la prise de la Bastille ?', '1789', '1792', '1776', '1815'],
      ["Quel est le symbole chimique de l'or ?", 'Au', 'Ag', 'Or', 'Fe'],
      ['Quelle langue parle-t-on principalement au Brésil ?', 'Le portugais', "L'espagnol", "L'anglais", 'Le français'],
      ['Quel est le plus long fleuve de France ?', 'La Loire', 'La Seine', 'Le Rhône', 'La Garonne'],
      ['Qui a écrit « Les Misérables » ?', 'Victor Hugo', 'Émile Zola', 'Gustave Flaubert', 'Alexandre Dumas'],
      ['Quelle est la plus haute montagne du monde ?', "L'Everest", 'Le K2', 'Le mont Blanc', 'Le Kilimandjaro'],
      ['Combien y a-t-il de minutes dans une journée ?', '1 440', '1 240', '1 400', '1 640'],
      ['Quel est le plus grand animal du monde ?', 'La baleine bleue', "L'éléphant d'Afrique", 'Le cachalot', 'Le requin-baleine'],
      ['Quelle est la capitale du Canada ?', 'Ottawa', 'Toronto', 'Montréal', 'Vancouver'],
      ['Dans quel pays se trouve le Machu Picchu ?', 'Le Pérou', 'La Bolivie', 'Le Chili', 'Le Mexique'],
      ['Combien de touches blanches a un piano standard ?', '52', '36', '48', '88'],
      ['Quel est le plus long os du corps humain ?', 'Le fémur', 'Le tibia', "L'humérus", 'Le radius'],
      ['Quelle est la monnaie du Japon ?', 'Le yen', 'Le won', 'Le yuan', 'Le baht'],
      ['Qui a composé « La Flûte enchantée » ?', 'Mozart', 'Beethoven', 'Bach', 'Vivaldi'],
      ['Quelle est la vitesse de la lumière, environ ?', '300 000 km/s', '30 000 km/s', '3 000 km/s', '3 millions de km/s'],
      ["Combien d'étoiles compte le drapeau de l'Union européenne ?", '12', '15', '27', '10'],
      ["Quel pays a la forme d'une botte ?", "L'Italie", 'La Grèce', "L'Espagne", 'La Croatie'],
      ['Quel est le plus petit pays du monde ?', 'Le Vatican', 'Monaco', 'Saint-Marin', 'Le Liechtenstein'],
      ['Quelle planète surnomme-t-on la planète rouge ?', 'Mars', 'Jupiter', 'Vénus', 'Saturne'],
      ["En quelle année l'homme a-t-il marché sur la Lune pour la première fois ?", '1969', '1965', '1972', '1959'],
      ['Que mange principalement le panda géant ?', 'Du bambou', "De l'eucalyptus", 'Du riz', 'Des baies'],
      ['Combien de cordes a une guitare classique ?', '6', '4', '7', '12'],
      ["Dans quelle ville se trouve le siège de l'ONU ?", 'New York', 'Genève', 'Bruxelles', 'Paris'],
      ['Quel est le plus grand désert chaud du monde ?', 'Le Sahara', 'Le Gobi', 'Le Kalahari', "L'Atacama"],
      ["Combien d'os compte le squelette d'un adulte ?", '206', '186', '226', '306'],
      ['Qui a formulé la théorie de la relativité ?', 'Albert Einstein', 'Isaac Newton', 'Niels Bohr', 'Marie Curie'],
      ['Quelle est la ville fédérale (capitale) de la Suisse ?', 'Berne', 'Zurich', 'Genève', 'Lausanne'],
      ['Quel métal est liquide à température ambiante ?', 'Le mercure', 'Le plomb', "L'étain", 'Le zinc'],
      ['Combien de pattes a une araignée ?', '8', '6', '10', '12'],
      ['Dans quel sport utilise-t-on un volant ?', 'Le badminton', 'Le tennis', 'Le squash', 'Le tennis de table'],
      ['Qui a écrit « Le Petit Prince » ?', 'Antoine de Saint-Exupéry', 'Jules Verne', 'Albert Camus', 'Marcel Pagnol'],
      ['Quelle mer borde Marseille ?', 'La Méditerranée', 'La Manche', 'La mer du Nord', 'La mer Baltique'],
      ['Combien de temps met la Terre pour faire le tour du Soleil ?', 'Environ 365 jours', 'Environ 30 jours', '24 heures', 'Environ 100 jours']
    ].map(q => q.map(tr));
    let round, idx, score, best = store.get('quiz_best', null);
    root.innerHTML = '<div class="play"><div class="qz board-box"><h3></h3><div class="ans"></div></div><p class="msg"></p><button class="btn" hidden>Question suivante</button></div>';
    const h = root.querySelector('h3'), ans = root.querySelector('.ans'), msg = root.querySelector('.msg'), next = root.querySelector('.btn');
    const stats = () => ui.stats([['Question', Math.min(idx + 1, 10) + '/10'], ['Score', score], ['Record', best == null ? '–' : best + '/10']]);
    function show() {
      const q = round[idx]; h.textContent = q[0];
      const opts = shuffle(q.slice(1));
      ans.innerHTML = ''; opts.forEach(o => { const b = document.createElement('button'); b.textContent = o; b.onclick = () => pick(b, o === q[1]); ans.appendChild(b); });
      msg.textContent = ''; next.hidden = true; stats();
    }
    function pick(btn, ok) {
      const q = round[idx];
      [...ans.children].forEach(b => { b.disabled = true; if (b.textContent === q[1]) b.classList.add('good'); });
      if (ok) { score++; msg.textContent = 'Bonne réponse !'; MJ.tone(880, .12); } else { btn.classList.add('bad'); msg.textContent = 'Raté, la réponse était : ' + q[1] + '.'; MJ.tone(180, .2, 'square', .06); }
      idx++; stats();
      if (idx >= 10) {
        const rec = best == null || score > best; if (rec) { best = score; store.set('quiz_best', best); }
        msg.textContent += ' Score final : ' + score + '/10' + (rec ? ', nouveau record !' : '.');
        next.textContent = 'Nouvelle partie';
      } else next.textContent = 'Question suivante';
      next.hidden = false; stats();
    }
    function fresh() { round = shuffle(Q.slice()).slice(0, 10); idx = 0; score = 0; show(); }
    next.onclick = () => idx >= 10 ? fresh() : show();
    fresh();
    return { key(e) { if (e.key === 'Enter' && !next.hidden) { next.click(); return true; } const n = +e.key; if (n >= 1 && n <= 4 && ans.children[n - 1] && !ans.children[n - 1].disabled) { ans.children[n - 1].click(); return true; } } };
  }
});

/* ---------- Mot du jour ---------- */
MJ.add('mot', {
  name: 'Mot du jour', c: '--c2', desc: 'Trouve le mot de 5 lettres en 6 essais.',
  thumb: (() => {
    const L = EN ? 'BEACH' : 'PLAGE', S = ['#127a4a', '#ffb627', '#8b879c', '#8b879c', '#127a4a'];
    let s = '<svg viewBox="0 0 200 120" aria-hidden="true" font-family="Fredoka,sans-serif" font-weight="700" text-anchor="middle">';
    for (let i = 0; i < 5; i++) { const x = 22 + i * 32; s += '<rect x="' + x + '" y="20" width="28" height="28" rx="5" fill="' + S[i] + '" stroke="#1d1a2f" stroke-width="3"/><text x="' + (x + 14) + '" y="41" font-size="18" fill="' + (S[i] === '#ffb627' ? '#1d1a2f' : '#fff') + '">' + L[i] + '</text>'; s += '<rect x="' + x + '" y="56" width="28" height="28" rx="5" fill="#fffdf5" stroke="#1d1a2f" stroke-width="3"/><rect x="' + x + '" y="92" width="28" height="28" rx="5" fill="#fffdf5" stroke="#1d1a2f" stroke-width="3" opacity=".6"/>'; }
    return s + '</svg>';
  })(),
  rec() { const t = store.get(EN ? 'wd_t_en' : 'wd_t', null); return t && t.w ? plural(t.w, 'mot trouvé', 'mots trouvés') : null; },
  init(root) {
    const WORDS = EN ? ['ABOUT', 'APPLE', 'BEACH', 'BLACK', 'BRAIN', 'BREAD', 'BRICK', 'BROWN', 'CANDY', 'CHAIR', 'CHALK', 'CHEST', 'CLOCK', 'CLOUD', 'COAST', 'CRANE', 'CROWN', 'DANCE', 'DREAM', 'DRINK', 'EAGLE', 'EARTH', 'FIELD', 'FLAME', 'FLOOR', 'FRUIT', 'GHOST', 'GIANT', 'GLASS', 'GRAPE', 'GRASS', 'GREEN', 'HEART', 'HORSE', 'HOUSE', 'JUICE', 'KNIFE', 'LEMON', 'LIGHT', 'MAGIC', 'MONEY', 'MOUSE', 'MUSIC', 'NIGHT', 'NORTH', 'OCEAN', 'OLIVE', 'PAINT', 'PAPER', 'PARTY', 'PEACH', 'PIANO', 'PILOT', 'PLANE', 'PLANT', 'PLATE', 'QUEEN', 'QUIET', 'RIVER', 'ROBOT', 'ROUND', 'SALAD', 'SHEEP', 'SHELL', 'SHIRT', 'SMILE', 'SNAKE', 'SPACE', 'SPOON', 'SPORT', 'STAIR', 'STONE', 'STORM', 'SUGAR', 'SWEET', 'TABLE', 'TIGER', 'TOAST', 'TOWER', 'TRAIN', 'TRUCK', 'WATER', 'WHALE', 'WHEEL', 'WORLD', 'ZEBRA'] : ['ARBRE', 'AVION', 'BALLE', 'BANDE', 'BARBE', 'BATON', 'BLANC', 'BOIRE', 'BRUIT', 'CADRE', 'CALME', 'CANOT', 'CARTE', 'CHANT', 'CHAUD', 'CHIEN', 'CHOSE', 'CIDRE', 'CLOWN', 'COEUR', 'CORDE', 'CORPS', 'COUPE', 'COURS', 'CRABE', 'CRAIE', 'CREME', 'DANSE', 'DOIGT', 'DROIT', 'ECOLE', 'FABLE', 'FERME', 'FLEUR', 'FORET', 'FORME', 'FRERE', 'FROID', 'FRUIT', 'GALET', 'GLACE', 'GOMME', 'GRAIN', 'GRAND', 'GUIDE', 'HERBE', 'HIVER', 'HOTEL', 'IMAGE', 'JAUNE', 'JOUET', 'LAPIN', 'LARGE', 'LIVRE', 'LOUPE', 'LUNDI', 'MAGIE', 'MARDI', 'MERLE', 'MONDE', 'NEIGE', 'NUAGE', 'OCEAN', 'OMBRE', 'ONCLE', 'ORAGE', 'ORDRE', 'PATTE', 'PECHE', 'PERLE', 'PHARE', 'PIANO', 'PLAGE', 'PLUIE', 'POIRE', 'POMME', 'PORTE', 'POULE', 'PRUNE', 'RADIO', 'REGLE', 'REINE', 'ROBOT', 'ROCHE', 'ROUGE', 'ROUTE', 'SABLE', 'SALON', 'SAPIN', 'SAUCE', 'SINGE', 'SOUPE', 'SPORT', 'STYLO', 'SUCRE', 'TABLE', 'TANTE', 'TARTE', 'TEMPS', 'TERRE', 'TIGRE', 'TITRE', 'TRAIN', 'VACHE', 'VALSE', 'VERRE', 'VIDEO', 'VILLE', 'VOILE', 'ZEBRE'].filter(w => w.length === 5);
    const d = new Date(), today = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    const dayN = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    const daily = WORDS[(dayN * 37) % WORDS.length];
    const KT = EN ? 'wd_t_en' : 'wd_t', KD = EN ? 'wd_day_en' : 'wd_day', t = store.get(KT, { w: 0, p: 0, s: 0 });
    let target, rows, cur, done, mode, flipRow = -1, typed = -1;
    root.innerHTML = '<div class="play"><div class="seg"><button data-m="jour">Mot du jour</button><button data-m="bonus">Mot bonus</button></div><div class="wd"></div><p class="msg"></p><div class="kb">' +
      AZERTY.map((r, i) => '<div class="kbr">' + (i === 2 ? '<button class="wide" data-k="Enter">Entrée</button>' : '') + [...r].map(l => '<button data-k="' + l + '">' + l + '</button>').join('') + (i === 2 ? '<button class="wide" data-k="Backspace" aria-label="Effacer">⌫</button>' : '') + '</div>').join('') + '</div></div>';
    const grid = root.querySelector('.wd'), msg = root.querySelector('.msg'), keys = [...root.querySelectorAll('.kbr button')], segs = [...root.querySelectorAll('.seg button')];
    grid.innerHTML = '<div class="wt"></div>'.repeat(30);
    const tiles = [...grid.children];
    const stats = () => ui.stats([['Essai', Math.min(rows.length + (done ? 0 : 1), 6) + '/6'], ['Trouvés', t.w], ['Série', t.s]]);
    function score(g) {
      const res = Array(5).fill('b'), left = {};
      for (let i = 0; i < 5; i++) { if (g[i] === target[i]) res[i] = 'g'; else left[target[i]] = (left[target[i]] || 0) + 1; }
      for (let i = 0; i < 5; i++) if (res[i] !== 'g' && left[g[i]]) { res[i] = 'y'; left[g[i]]--; }
      return res;
    }
    function render() {
      tiles.forEach((el, k) => {
        const r = Math.floor(k / 5), c = k % 5, row = rows[r];
        el.style.setProperty('--i', c);
        if (row) { el.textContent = row[c]; el.className = 'wt ' + score(row)[c] + (r === flipRow ? ' flip' : ''); }
        else if (r === rows.length && !done) { el.textContent = cur[c] || ''; el.className = 'wt' + (cur[c] ? ' on' : '') + (c === typed ? ' typed' : ''); }
        else { el.textContent = ''; el.className = 'wt'; }
      });
      const st = {}; rows.forEach(row => score(row).forEach((s, i) => { const l = row[i], p = st[l]; if (s === 'g' || (s === 'y' && p !== 'g') || !p) st[l] = s; }));
      keys.forEach(k => { const l = k.dataset.k; k.className = (k.classList.contains('wide') ? 'wide ' : '') + (st[l] || ''); });
      segs.forEach(s => s.setAttribute('aria-pressed', s.dataset.m === mode));
      stats(); flipRow = -1; typed = -1;
    }
    function save() { if (mode === 'jour') store.set(KD, { key: today, rows, done }); }
    function finish(won) {
      done = true; t.p++;
      if (won) { t.w++; t.s++; msg.textContent = ['Génial !', 'Magnifique !', 'Bravo !', 'Bien joué !', 'Pas mal !', 'Ouf, de justesse !'][rows.length - 1] + ' Le mot était ' + target + '.'; MJ.tone(880, .3); }
      else { t.s = 0; msg.textContent = 'Dommage, le mot était ' + target + '.'; }
      if (mode === 'jour') msg.textContent += ' Reviens demain, ou essaie un mot bonus.';
      store.set(KT, t);
    }
    function press(k) {
      if (done) return;
      if (k === 'Backspace') { cur = cur.slice(0, -1); }
      else if (k === 'Enter') {
        if (cur.length < 5) { msg.textContent = 'Il faut 5 lettres.'; return; }
        rows.push(cur); flipRow = rows.length - 1; cur = ''; msg.textContent = '';
        MJ.pop(1.2);
        if (rows[rows.length - 1] === target) finish(true); else if (rows.length === 6) finish(false);
        save();
      } else if (/^[A-Z]$/.test(k) && cur.length < 5) { cur += k; typed = cur.length - 1; }
      render();
    }
    function load(m) {
      mode = m; cur = '';
      if (m === 'jour') {
        target = daily; const sv = store.get(KD, null);
        if (sv && sv.key === today && Array.isArray(sv.rows)) { rows = sv.rows; done = !!sv.done; msg.textContent = done ? 'Tu as déjà joué le mot du jour. Essaie un mot bonus !' : 'Partie du jour reprise.'; }
        else { rows = []; done = false; msg.textContent = 'Vert : bonne place. Jaune : lettre mal placée. Gris : absente.'; }
      } else { do { target = WORDS[rnd(WORDS.length)]; } while (target === daily); rows = []; done = false; msg.textContent = 'Un mot au hasard, autant que tu veux.'; }
      render();
    }
    keys.forEach(k => k.onclick = () => press(k.dataset.k));
    segs.forEach(s => s.onclick = () => load(s.dataset.m));
    load('jour');
    return { key(e) { if (e.key === 'Enter' || e.key === 'Backspace') { press(e.key); return true; } const l = norm(e.key); if (/^[A-Z]$/.test(l)) { press(l); return true; } } };
  }
});
})();
