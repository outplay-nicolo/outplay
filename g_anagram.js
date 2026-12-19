// OUTPLAY · Anagrammi: 7 lettere, 60 secondi, più parole possibile. Da 1v1 a 4v4.
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc;
  const DICT = new Set((window.OP_DATA3?.AD || '').split(' ').filter(Boolean)), SEEDS = (window.OP_DATA3?.AS || '').split(' ').filter(Boolean);
  const TIME = 60000, PTS = { 3: 100, 4: 200, 5: 400, 6: 800, 7: 1500 };
  const LV = { a: 1, e: 1, i: 1, o: 1, u: 1, n: 1, r: 1, s: 1, t: 1, l: 1, c: 2, d: 2, m: 2, p: 3, g: 3, b: 4, f: 4, v: 4, h: 8, q: 10, z: 8 };
  let N = null, ui = { n: 1, lvl: 'mid' }, tm = 0;
  const canMake = (w, letters) => { const c = {}; letters.forEach((l) => { c[l] = (c[l] || 0) + 1; }); for (const ch of w) { if (!c[ch]) return false; c[ch]--; } return true; };
  function allWords(letters) { const out = []; DICT.forEach((w) => { if (w.length >= 3 && canMake(w, letters)) out.push(w); }); return out; }

  function start(o) {
    const r = C.rng(o.seed), seed = SEEDS[Math.floor(r() * SEEDS.length)] || 'parlate';
    const letters = seed.split('').sort(() => r() - 0.5);
    N = Object.assign({}, o, { seed, letters, order: letters.map((_, i) => i), pick: [], found: [], score: {}, cnt: {}, t0: Date.now() + 1200, res: null, words: {}, shake: 0 });
    N.all = allWords(letters);
    Object.keys(N.players).forEach((id) => { N.score[id] = 0; N.cnt[id] = 0; });
    location.hash = '#anagrammi'; A.render(); loop();
    if (N.mode === 'bot') scheduleBots();
  }
  function loop() {
    clearInterval(tm);
    tm = setInterval(() => {
      if (!N || N.res) return;
      const left = Math.max(0, N.t0 + TIME - Date.now()), el = document.getElementById('anclock'), bar = document.getElementById('anbar');
      if (el) el.textContent = Math.ceil(left / 1000);
      if (bar) bar.style.width = (left / TIME * 100) + '%';
      if (left <= 0) end();
    }, 200);
  }
  const word = () => N.pick.map((i) => N.letters[i]).join('');
  function tap(i) { if (!N || N.res || Date.now() < N.t0) return; if (N.pick.includes(i)) N.pick = N.pick.slice(0, N.pick.indexOf(i)); else N.pick.push(i); paint(); }
  function submit() {
    if (!N || N.res) return;
    const w = word(); if (!w) return;
    if (w.length < 3) return bad('Minimo 3 lettere');
    if (N.found.includes(w)) return bad('Già trovata');
    if (!DICT.has(w)) return bad('Non è nel dizionario');
    const p = PTS[w.length] || 0;
    N.found.unshift(w); N.score[N.myId] += p; N.cnt[N.myId]++; N.pick = []; N.flash = '+' + p + (w.length === 7 ? ' · tutte e 7!' : '');
    if (N.mode === 'online') C.send({ t: 'aw', s: N.score[N.myId], c: N.cnt[N.myId] });
    paint(true);
  }
  function bad(msg) { N.pick = []; N.flash = msg; N.shake++; paint(); }
  function shuffle() { if (!N) return; N.order = N.order.slice().sort(() => Math.random() - 0.5); paint(); }
  function scheduleBots() {
    const lv = N.lvl, rate = { easy: 0.25, mid: 0.4, hard: 0.6 }[lv], pool = N.all.slice().sort(() => Math.random() - 0.5), game = N;
    Object.entries(N.players).forEach(([id, p]) => {
      if (!p.bot) return;
      const mineN = Math.max(2, Math.round(pool.length * rate * (0.7 + Math.random() * 0.5)));
      const list = pool.slice().sort(() => Math.random() - 0.5).slice(0, mineN).sort((a, b) => a.length - b.length);
      list.forEach((w, k) => setTimeout(() => { if (N !== game || N.res) return; N.score[id] += PTS[w.length]; N.cnt[id]++; N.words[id] = (N.words[id] || []).concat(w); paintTeams(); }, 1200 + (k + 1) / (list.length + 1) * (TIME - 3000) + Math.random() * 1500));
    });
  }
  const teamScore = (t) => Object.entries(N.players).filter(([, p]) => p.team === t).reduce((s, [id]) => s + (N.score[id] || 0), 0);
  function end() {
    if (!N || N.res) return; clearInterval(tm);
    N.words[N.myId] = N.found.slice();
    if (N.mode === 'online') { C.send({ t: 'af', s: N.score[N.myId], w: N.found.slice(0, 60) }); setTimeout(() => finish(), 1800); N.res = 'wait'; A.render(); }
    else finish();
  }
  function finish(note) {
    if (!N || (N.res && N.res !== 'wait')) return;
    const mine = N.players[N.myId].team, a = teamScore(mine), b = teamScore(mine === 'a' ? 'b' : 'a'), res = a > b ? 'w' : a < b ? 'l' : 'd';
    const opp = Object.values(N.players).filter((p) => p.team !== mine), oppF = opp.reduce((s, p) => s + (p.forza || 99), 0) / Math.max(1, opp.length);
    const r = C.settle('anagrammi', res, oppF, 0.7, N.mode === 'online', 6);
    N.res = res; N.delta = r.delta; N.bonus = r.bonus; N.note = note || r.note; N.final = a + ' – ' + b;
    if (N.mode === 'online') C.close(false);
    A.render();
  }

  // ---------- grafica ----------
  function tile(i, used) { const l = N.letters[i]; return '<button class="an-t' + (used ? ' used' : '') + '" data-act="antile" data-v="' + i + '" aria-label="' + l + '">' + l.toUpperCase() + '<small>' + (LV[l] || 1) + '</small></button>'; }
  function strip() {
    const mine = N.players[N.myId].team, side = (t) => Object.entries(N.players).filter(([, p]) => p.team === t).map(([id, p]) => '<div class="an-p"><div style="position:relative">' + A.av(p.av, p.fac, 36, p.frame) + '</div><span>' + (id === N.myId ? 'Tu' : esc(p.nick)) + '</span><b>' + (N.cnt[id] || 0) + '</b></div>').join('');
    return '<div class="row" style="align-items:flex-start"><div style="display:flex;gap:4px">' + side(mine) + '</div><b id="anteams" style="font:400 clamp(18px,6vw,30px)/1 var(--D);padding-top:8px;white-space:nowrap">' + teamScore(mine) + '<span style="color:#555"> – </span>' + teamScore(mine === 'a' ? 'b' : 'a') + '</b><div style="display:flex;gap:4px;flex-direction:row-reverse">' + side(mine === 'a' ? 'b' : 'a') + '</div></div>';
  }
  function paintTeams() { const s = document.getElementById('anstrip'); if (s) s.innerHTML = strip(); }
  function paint(good) {
    const tray = document.getElementById('antray'), rack = document.getElementById('anrack'), f = document.getElementById('anfound'), fl = document.getElementById('anflash');
    if (tray) { tray.innerHTML = N.pick.map((i) => tile(i)).join('') || '<span class="muted">Tocca le lettere</span>'; tray.classList.remove('shake', 'good'); void tray.offsetWidth; if (N.flash && !good && N.shake) tray.classList.add('shake'); if (good) tray.classList.add('good'); }
    if (rack) rack.innerHTML = N.order.map((i) => tile(i, N.pick.includes(i))).join('');
    if (f) f.innerHTML = N.found.map((w) => '<span class="an-w l' + w.length + '">' + w.toUpperCase() + '</span>').join('');
    if (fl) { fl.textContent = N.flash || ''; N.flash = ''; }
    paintTeams();
  }
  function vGame() {
    if (!N) return C.modeView({ key: 'anagrammi', kicker: 'Parole · da 1v1 a 4v4', title: 'Anagrammi', desc: '7 lettere, 60 secondi. Componi più parole italiane possibile: 3 lettere 100 punti, 4 lettere 200, 5 lettere 400, 6 lettere 800, tutte e 7 1.500. In squadra si sommano i punti di tutti.', sizes: [1, 2, 3, 4], n: ui.n, lvl: ui.lvl, actN: 'ann', actL: 'anlvl', actBot: 'anbot', actSeek: 'anseek', hero: '<div class="an-rack" style="pointer-events:none">' + 'GIOCARE'.split('').map((l) => '<span class="an-t">' + l + '<small>' + (LV[l.toLowerCase()] || 1) + '</small></span>').join('') + '</div>' });
    if (N.phase === 'wait') return '<div class="stack fade"><p class="lbl acc">Anagrammi · online</p><h1 class="h-l">Mescolo le tessere…</h1><button class="ghost" data-act="anleave">Annulla</button></div>';
    if (N.res === 'wait') return '<div class="stack fade"><div id="anstrip">' + strip() + '</div><h1 class="h-l">Tempo!</h1><p class="sub">Conto i punti…</p></div>';
    if (N.res) {
      const missed = N.all.filter((w) => !N.found.includes(w)).sort((a, b) => b.length - a.length).slice(0, 12);
      return '<div class="stack fade">' + strip() + C.endBlock({ res: N.res, kicker: 'Anagrammi · ' + N.seed.toUpperCase(), score: N.final, delta: N.delta, bonus: N.bonus, note: N.note, again: 'anagain', back: 'anleave' }) + '<section class="stack" style="--g:8px"><p class="lbl">Le tue parole (' + N.found.length + ')</p><div class="an-found">' + N.found.map((w) => '<span class="an-w l' + w.length + '">' + w.toUpperCase() + '</span>').join('') + '</div><p class="lbl" style="margin-top:8px">Ti sono sfuggite</p><div class="an-found">' + missed.map((w) => '<span class="an-w off">' + w.toUpperCase() + '</span>').join('') + '</div></section></div>';
    }
    return '<div class="stack fade" style="--g:14px"><div id="anstrip">' + strip() + '</div>' +
      '<div class="an-board"><div class="row"><span class="lbl">' + (N.mode === 'online' ? 'Classificata' : 'Bot ' + C.LEVELS[N.lvl].toLowerCase()) + '</span><b id="anclock" style="font:400 34px/1 var(--D)">60</b></div><div style="height:3px;background:#2A1E12;margin:8px 0 14px"><div id="anbar" style="height:3px;background:var(--f);width:100%"></div></div>' +
      '<div id="antray" class="an-tray"></div><p id="anflash" class="an-flash"></p><div id="anrack" class="an-rack"></div></div>' +
      '<div class="grid3" style="gap:8px"><button class="ghost" data-act="anshuf">Mescola</button><button class="ghost" data-act="anclr">Cancella</button><button class="btn c" data-act="anok"><span>Invia</span></button></div>' +
      '<div id="anfound" class="an-found"></div><button class="ghost" data-act="anleave">' + (N.mode === 'online' ? 'Arrenditi' : 'Esci') + '</button></div>';
  }

  // ---------- avvio ----------
  function botGame() {
    const n = ui.n, players = { me: Object.assign(C.meInfo(), { team: 'a' }) };
    for (let i = 1; i < n; i++) players['ba' + i] = Object.assign(C.bot(i, A.me.fac), { team: 'a' });
    const fb = ['#6C727F', '#A17655', '#2551B3', '#B22D5B'][Math.floor(Math.random() * 4)];
    for (let i = 0; i < n; i++) players['bb' + i] = Object.assign(C.bot(i + 4, fb), { team: 'b' });
    start({ mode: 'bot', lvl: ui.lvl, players, myId: 'me', seed: Math.floor(Math.random() * 1e9) });
  }
  function onFound(m) {
    N = { mode: 'online', phase: 'wait', players: m.players, myId: m.myId }; location.hash = '#anagrammi'; A.render();
    C.open(m, {
      start: () => ({ seed: Math.floor(Math.random() * 1e9) }),
      onStart: (d) => { if (!N || N.phase !== 'wait') return; start({ mode: 'online', players: m.players, myId: m.myId, seed: +d.seed }); },
      onMsg: (peer, d) => {
        if (!N || !N.players[peer] || N.phase === 'wait') return;
        if (d.t === 'aw' || d.t === 'af') { N.score[peer] = Math.max(0, Math.min(200000, +d.s || 0)); if (d.c != null) N.cnt[peer] = Math.max(0, +d.c || 0); }
        if (d.t === 'af' && Array.isArray(d.w)) { const ok = d.w.filter((w) => typeof w === 'string' && DICT.has(w) && canMake(w, N.letters)); N.words[peer] = ok; N.score[peer] = ok.reduce((s, w) => s + (PTS[w.length] || 0), 0); N.cnt[peer] = ok.length; }
        if (!N.res) paintTeams();
      },
      onLeft: (peer) => { if (!N || (N.res && N.res !== 'wait')) return; const mine = N.players[N.myId].team, left = N.players[peer]; delete N.players[peer]; if (left && left.team !== mine && !Object.values(N.players).some((p) => p.team !== mine)) { clearInterval(tm); N.res = null; finish('Gli avversari hanno lasciato la partita.'); } },
      onFail: () => { N = null; A.render(); },
    });
  }
  G.views.anagrammi = vGame;
  G.afters.anagrammi = () => { if (N && !N.res && N.phase !== 'wait') paint(); };
  G.busy.push(() => !!N && !N.res && N.phase !== 'wait');
  G.playing.push(() => !!N && N.mode === 'online' && (!N.res || N.res === 'wait'));
  G.routes.push((h) => { if (h !== 'anagrammi' && N) { if (N.mode === 'online') { if (!N.res && N.phase !== 'wait') C.settle('anagrammi', 'l', 99, 0.7, true); C.close(!N.res); } clearInterval(tm); N = null; } });
  G.keys.push((e) => { if (!N || N.res || A.S.view !== 'anagrammi' || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase(); if (k === 'enter') { e.preventDefault(); submit(); return; } if (k === 'backspace') { e.preventDefault(); N.pick.pop(); paint(); return; } if (k === ' ') { e.preventDefault(); shuffle(); return; } if (/^[a-z]$/.test(k)) { const i = N.order.find((j) => N.letters[j] === k && !N.pick.includes(j)); if (i != null) tap(i); } });
  G.acts.antile = (v) => tap(+v);
  G.acts.anok = submit;
  G.acts.anclr = () => { if (N) { N.pick = []; paint(); } };
  G.acts.anshuf = shuffle;
  G.acts.ann = (v) => { ui.n = +v; A.render(); };
  G.acts.anlvl = (v) => { ui.lvl = v; A.render(); };
  G.acts.anbot = botGame;
  G.acts.anseek = () => C.seek('anagrammi', ui.n, onFound);
  G.acts.anagain = () => { if (!N) return; const online = N.mode === 'online'; N = null; if (online) { A.render(); C.seek('anagrammi', ui.n, onFound); } else botGame(); };
  G.acts.anleave = () => { if (N && N.mode === 'online') { if (!N.res && N.phase !== 'wait') C.settle('anagrammi', 'l', 99, 0.7, true); C.close(true); } clearInterval(tm); N = null; A.render(); };
  G.hub.push({ href: '#anagrammi', t: 'Anagrammi', h: 'da 1v1 a 4v4 · parole' });
  G.boardTabs.push(['anagrammi', 'Anagrammi']);
});
