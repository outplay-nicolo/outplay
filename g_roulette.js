// OUTPLAY · Roulette europea a tavolo condiviso. L'estrazione la fa il server ogni minuto (sim/roulette).
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc, fmt = A.fmt;
  const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  const CHIPS = [[10, '#2B4C9B'], [25, '#2E7D4F'], [100, '#141414'], [500, '#6A3FA0']];
  const col = (n) => (n === 0 ? 'g' : RED.has(n) ? 'r' : 'b');
  // vincite: ritorno totale (puntata compresa)
  function pays(k, n) {
    if (k[0] === 'n') return +k.slice(1) === n ? 36 : 0;
    if (n === 0) return 0;
    const m = { red: RED.has(n), black: !RED.has(n), even: n % 2 === 0, odd: n % 2 === 1, low: n <= 18, high: n >= 19, d1: n <= 12, d2: n > 12 && n <= 24, d3: n > 24, c1: n % 3 === 1, c2: n % 3 === 2, c3: n % 3 === 0 }[k];
    return m ? (k[0] === 'd' || k[0] === 'c' ? 3 : 2) : 0;
  }
  const LBL = { red: 'Rosso', black: 'Nero', even: 'Pari', odd: 'Dispari', low: '1–18', high: '19–36', d1: '1ª 12', d2: '2ª 12', d3: '3ª 12', c1: '2:1', c2: '2:1', c3: '2:1' };

  let R = { doc: null, sub: null, chip: 25, bets: {}, hist: [], round: 0, spinning: false, shown: 0, last: null, others: {}, room: null, joined: false, tm: 0, win: null };
  const nextRound = () => Math.floor(Date.now() / 60000) + 1;
  const closesAt = (r) => r * 60000 - 4000;
  function wal() { const w = A.wallet; if (w.cc == null) { w.cc = 1000; w.ccDay = A.today(); } if (!w.rb) w.rb = []; return w; }

  // ---------- dati condivisi ----------
  async function subscribe() {
    if (R.sub || !A.db) return;
    try {
      R.sub = A.db.doc('sim/roulette').onSnapshot((s) => {
        if (!s.exists) return;
        const d = s.data(); if (!(d.round > 0)) return;
        const first = !R.doc; R.doc = { round: +d.round, n: Math.max(0, Math.min(36, Math.floor(+d.n))), hist: (Array.isArray(d.hist) ? d.hist : []).slice(0, 24).map((x) => Math.max(0, Math.min(36, Math.floor(+x)))) };
        settleOld();
        if (first) { R.shown = R.doc.round; if (A.S.view === 'roulette' && !R.spinning) A.render(); return; }
        if (R.doc.round > R.shown) spin(R.doc.round, R.doc.n);
      }, () => {});
    } catch (e) { /* senza db niente roulette condivisa */ }
  }
  async function joinTable() {
    if (R.joined || !A.room) return; R.joined = true;
    try {
      const r = await A.room.join('roulette-1'); R.room = r;
      r.presence({ nick: A.me.nick, fac: A.me.fac, av: A.me.av }).catch(() => {});
      r.on('gm', (m) => { const d = m.data || {}; if (d.t !== 'rb' || m.sameTab) return; R.others[m.peer] = { r: +d.r, bets: (d.bets || {}), at: Date.now() }; paintOthers(); });
      r.onPeers(() => { if (A.S.view === 'roulette' && !R.spinning) paintPlayers(); });
    } catch (e) { R.joined = false; }
  }
  function leaveTable() { if (R.room) { R.room.leave().catch(() => {}); R.room = null; } R.joined = false; R.others = {}; }
  function sendBets() { if (R.room) R.room.emit('gm', { t: 'rb', r: R.round, bets: R.bets }).catch(() => {}); }

  // ---------- puntate ----------
  function place(k) {
    const w = wal(), r = nextRound();
    if (R.spinning || Date.now() > closesAt(r)) { A.toast('Puntate chiuse: aspetta il prossimo giro'); return; }
    if (R.round !== r) { R.round = r; R.bets = {}; }
    if (w.cc < R.chip) { A.toast('Casino Coins insufficienti'); return; }
    w.cc -= R.chip; R.bets[k] = (R.bets[k] || 0) + R.chip; R.last = { k, v: R.chip };
    saveBets(); paintBets(); sendBets();
  }
  function undo() { const w = wal(); if (!R.last || R.round !== nextRound() || Date.now() > closesAt(R.round)) return; const { k, v } = R.last; if (!R.bets[k]) return; R.bets[k] -= v; if (R.bets[k] <= 0) delete R.bets[k]; w.cc += v; R.last = null; saveBets(); paintBets(); sendBets(); }
  function repeat() {
    const w = wal(), prev = R.prevBets; if (!prev) return; const r = nextRound(); if (Date.now() > closesAt(r)) return;
    const tot = Object.values(prev).reduce((a, b) => a + b, 0); if (tot > w.cc) { A.toast('Casino Coins insufficienti'); return; }
    if (R.round !== r) { R.round = r; R.bets = {}; }
    Object.entries(prev).forEach(([k, v]) => { R.bets[k] = (R.bets[k] || 0) + v; }); w.cc -= tot; saveBets(); paintBets(); sendBets();
  }
  function saveBets() { const w = wal(); w.rb = w.rb.filter((b) => b.r !== R.round); if (Object.keys(R.bets).length) w.rb.push({ r: R.round, bets: Object.assign({}, R.bets) }); A.saveMe(); }
  // regola le puntate di giri già estratti (anche se avevi chiuso l'app)
  function settleOld() {
    const w = wal(), d = R.doc; if (!d || !w.rb.length) return;
    let changed = false;
    w.rb = w.rb.filter((b) => {
      const idx = d.round - b.r; if (idx < 0) return true; // non ancora estratto
      if (b.r === R.round && R.spinning) return true;
      if (idx >= d.hist.length) { changed = true; return false; } // troppo vecchio: perso nei dati
      if (b.r === R.round && R.doc.round === b.r && R.shown < b.r) return true; // lo gestisce l'animazione
      const n = d.hist[idx]; let won = 0; Object.entries(b.bets).forEach(([k, v]) => { won += v * pays(k, n); });
      if (won) { w.cc += won; A.toast('Roulette: uscito ' + n + ', +' + fmt(won) + ' CC'); }
      changed = true; return false;
    });
    if (changed) A.saveMe();
  }

  // ---------- giro ----------
  async function spin(round, n) {
    R.spinning = true; R.shown = round;
    const mine = R.round === round ? Object.assign({}, R.bets) : null;
    if (A.S.view === 'roulette') {
      const wheel = document.getElementById('rwheel'), ball = document.getElementById('rball2'), st = document.getElementById('rstatus');
      if (wheel && ball) {
        if (st) st.textContent = 'Rien ne va plus';
        const idx = ORDER.indexOf(n), seg = 360 / 37;
        const w0 = R.wRot || 0, w1 = w0 + 720 + Math.random() * 360, b0 = R.bRot || 0;
        const target = w1 + idx * seg; // angolo assoluto della tasca vincente
        let b1 = target - 360 * 4; while (b1 > b0 - 1080) b1 -= 360;
        await C.tween(7200, (e) => {
          const wr = w0 + (w1 - w0) * e, br = b0 + (b1 - b0) * e;
          wheel.setAttribute('transform', 'rotate(' + wr + ' 150 150)');
          const rad = e < 0.72 ? 134 : 134 - (134 - 100) * Math.min(1, (e - 0.72) / 0.2), bounce = e > 0.72 && e < 0.92 ? Math.abs(Math.sin(e * 60)) * 6 * (1 - (e - 0.72) / 0.2) : 0;
          const a = (br - 90) * Math.PI / 180;
          ball.setAttribute('cx', 150 + Math.cos(a) * (rad + bounce)); ball.setAttribute('cy', 150 + Math.sin(a) * (rad + bounce));
        }, (t) => 1 - Math.pow(1 - t, 3.2));
        R.wRot = w1 % 360; R.bRot = b1 % 360;
      }
    }
    // vincita
    const w = wal(); let won = 0, staked = 0;
    if (mine) { Object.entries(mine).forEach(([k, v]) => { staked += v; won += v * pays(k, n); }); if (won) w.cc += won; w.rb = w.rb.filter((b) => b.r !== round); w.ccNet = (w.ccNet || 0) + won - staked; A.saveMe(); R.prevBets = mine; }
    R.win = mine ? { n, won, staked } : { n, won: 0, staked: 0, none: true };
    R.bets = {}; R.round = nextRound(); R.others = {}; R.spinning = false;
    if (A.S.view === 'roulette') A.render();
  }

  // ---------- grafica ----------
  function wheelSvg() {
    const seg = 360 / 37; let p = '', t = '';
    ORDER.forEach((n, i) => {
      const a0 = (i * seg - seg / 2 - 90) * Math.PI / 180, a1 = (i * seg + seg / 2 - 90) * Math.PI / 180;
      const pt = (r, a) => (150 + Math.cos(a) * r).toFixed(2) + ' ' + (150 + Math.sin(a) * r).toFixed(2);
      p += '<path d="M' + pt(142, a0) + ' A142 142 0 0 1 ' + pt(142, a1) + ' L' + pt(96, a1) + ' A96 96 0 0 0 ' + pt(96, a0) + ' Z" fill="' + (n === 0 ? '#1E7A45' : RED.has(n) ? '#B3262C' : '#141414') + '" stroke="#C9A85A" stroke-width=".6"/>';
      const am = (i * seg - 90) * Math.PI / 180;
      t += '<text x="' + (150 + Math.cos(am) * 128).toFixed(1) + '" y="' + (150 + Math.sin(am) * 128).toFixed(1) + '" transform="rotate(' + (i * seg) + ' ' + (150 + Math.cos(am) * 128).toFixed(1) + ' ' + (150 + Math.sin(am) * 128).toFixed(1) + ')" text-anchor="middle" dominant-baseline="central" font-family="Anton" font-size="10" fill="#F4F1E8">' + n + '</text>';
    });
    let spokes = ''; for (let k = 0; k < 4; k++) spokes += '<rect x="146" y="72" width="8" height="78" rx="4" fill="url(#rgold)" transform="rotate(' + k * 90 + ' 150 150)"/>';
    return '<svg viewBox="0 0 300 300" class="ru-wheel" aria-label="Ruota della roulette"><defs><radialGradient id="rwood" cx=".5" cy=".5" r=".5"><stop offset=".86" stop-color="#5A3418"/><stop offset=".93" stop-color="#7A4A24"/><stop offset="1" stop-color="#2E1A0C"/></radialGradient><linearGradient id="rgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3DFA0"/><stop offset=".5" stop-color="#B8923F"/><stop offset="1" stop-color="#7A5E22"/></linearGradient><radialGradient id="rcone" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#8A5A30"/><stop offset="1" stop-color="#3A2210"/></radialGradient><radialGradient id="rballg" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#BDB8AE"/></radialGradient></defs>' +
      '<circle cx="150" cy="150" r="150" fill="url(#rwood)"/><circle cx="150" cy="150" r="146" fill="none" stroke="#C9A85A" stroke-width="1.5"/>' +
      '<g id="rwheel" transform="rotate(' + (R.wRot || 0) + ' 150 150)">' + p + t + '<circle cx="150" cy="150" r="96" fill="url(#rcone)" stroke="#C9A85A"/>' + spokes + '<circle cx="150" cy="150" r="14" fill="url(#rgold)"/><circle cx="150" cy="150" r="5" fill="#F3DFA0"/></g>' +
      '<circle id="rball2" cx="150" cy="16" r="5.2" fill="url(#rballg)" style="filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))"/></svg>';
  }
  function spot(k, label, cls) { return '<button class="ru-s ' + (cls || '') + '" data-act="rubet" data-v="' + k + '" aria-label="Punta su ' + label + '"><span>' + label + '</span><i class="ru-c" data-k="' + k + '"></i><i class="ru-o" data-k="' + k + '"></i></button>'; }
  function table() {
    let rows = '';
    for (let r = 0; r < 12; r++) for (let c = 1; c <= 3; c++) { const n = r * 3 + c; rows += spot('n' + n, String(n), 'num ' + col(n)); }
    return '<div class="ru-table"><div class="ru-zero">' + spot('n0', '0', 'num g') + '</div><div class="ru-grid">' + rows + spot('c1', '2:1', 'out') + spot('c2', '2:1', 'out') + spot('c3', '2:1', 'out') + '</div>' +
      '<div class="ru-dz">' + spot('d1', '1ª 12', 'out') + spot('d2', '2ª 12', 'out') + spot('d3', '3ª 12', 'out') + '</div>' +
      '<div class="ru-ev">' + spot('low', '1–18', 'out') + spot('even', 'Pari', 'out') + spot('red', '<b class="ru-dm r"></b>', 'out') + spot('black', '<b class="ru-dm b"></b>', 'out') + spot('odd', 'Dispari', 'out') + spot('high', '19–36', 'out') + '</div></div>';
  }
  function chipSvg(v, c, s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="22" fill="' + c + '"/><circle cx="23" cy="23" r="22" fill="none" stroke="#F2F0EB" stroke-width="5" stroke-dasharray="6 8.4"/><circle cx="23" cy="23" r="14.5" fill="' + c + '" stroke="#F2F0EB" stroke-opacity=".55"/><text x="23" y="27.5" text-anchor="middle" font-family="Anton" font-size="' + (v >= 100 ? 12 : 13) + '" fill="#F2F0EB">' + v + '</text></svg>'; }
  function paintBets() {
    document.querySelectorAll('.ru-c').forEach((el) => { const v = R.round === nextRound() ? R.bets[el.dataset.k] : 0; el.innerHTML = v ? '<b>' + (v >= 1000 ? Math.round(v / 100) / 10 + 'k' : v) + '</b>' : ''; el.classList.toggle('on', !!v); });
    const tot = Object.values(R.bets).reduce((a, b) => a + b, 0), el = document.getElementById('rutot'); if (el) el.textContent = fmt(tot);
    const bal = document.getElementById('rubal'); if (bal) bal.textContent = fmt(wal().cc);
  }
  function paintOthers() {
    const r = nextRound(), by = {};
    Object.entries(R.others).forEach(([peer, o]) => { if (o.r !== r) return; const p = (R.room?.peers?.() || []).find((x) => x.peer === peer); const fac = p?.presence?.fac || '#888'; Object.keys(o.bets || {}).forEach((k) => { (by[k] = by[k] || []).push(fac); }); });
    document.querySelectorAll('.ru-o').forEach((el) => { const f = by[el.dataset.k] || []; el.innerHTML = f.slice(0, 4).map((c) => '<b style="background:' + esc(String(c)) + '"></b>').join(''); });
  }
  function paintPlayers() { const el = document.getElementById('ruplayers'); if (!el || !R.room) return; const ps = R.room.peers().filter((p) => !p.sameTab); el.innerHTML = ps.length ? ps.slice(0, 6).map((p) => '<span title="' + esc(String(p.presence?.nick || '')) + '">' + A.av(p.presence?.av || {}, p.presence?.fac || '#888', 30) + '</span>').join('') + '<span class="muted" style="font-size:12px;align-self:center">' + ps.length + ' al tavolo</span>' : '<span class="muted" style="font-size:12px">Sei solo al tavolo. Gli altri compaiono qui appena entrano.</span>'; }
  function tick() {
    clearInterval(R.tm);
    R.tm = setInterval(() => {
      if (A.S.view !== 'roulette') return;
      const st = document.getElementById('rstatus'); if (!st || R.spinning) return;
      const r = nextRound(), left = closesAt(r) - Date.now();
      st.textContent = left > 0 ? 'Puntate aperte · ' + Math.ceil(left / 1000) + 's' : 'Puntate chiuse · giro in arrivo';
      st.classList.toggle('closed', left <= 0);
      if (R.round !== r && !R.spinning) { R.round = r; R.bets = {}; paintBets(); }
    }, 250);
  }
  function vRoulette() {
    init();
    const w = wal(), hist = (R.doc?.hist || []).slice(0, 14);
    const win = R.win && !R.win.none ? '<div class="ru-win ' + (R.win.won ? 'w' : '') + '"><span class="ru-n ' + col(R.win.n) + '">' + R.win.n + '</span><b>' + (R.win.won ? '+' + fmt(R.win.won) + ' CC' : 'Niente stavolta') + '</b></div>' : R.win ? '<div class="ru-win"><span class="ru-n ' + col(R.win.n) + '">' + R.win.n + '</span><b class="muted" style="font-weight:400">Ultimo numero</b></div>' : '';
    return '<div class="stack fade" style="--g:14px">' +
      '<div class="row" style="align-items:flex-end"><div><a class="lbl" href="#casino">← Casino</a><h1 class="h-m" style="font-size:38px;margin-top:8px">Roulette</h1></div><div style="text-align:right"><b id="rubal" style="font:400 30px/1 var(--D)">' + fmt(w.cc) + '</b><div class="lbl" style="font-size:11px">Casino Coins</div></div></div>' +
      '<div class="ru-top">' + wheelSvg() + '<div class="ru-side"><p id="rstatus" class="ru-st">…</p>' + win + '<div class="ru-hist">' + hist.map((n) => '<span class="ru-n sm ' + col(n) + '">' + n + '</span>').join('') + '</div><div id="ruplayers" class="ru-pl"></div></div></div>' +
      (A.db ? '' : '<p class="muted">La roulette condivisa funziona sull’app online.</p>') +
      table() +
      '<div class="row" style="justify-content:center;gap:10px">' + CHIPS.map(([v, c]) => '<button class="bj-chip' + (R.chip === v ? ' sel' : '') + '" data-act="ruchip" data-v="' + v + '" aria-label="Fiche da ' + v + '">' + chipSvg(v, c, 50) + '</button>').join('') + '</div>' +
      '<div class="row"><span class="muted">Sul tavolo</span><b id="rutot" style="font:400 24px/1 var(--D)">0</b></div>' +
      '<div class="grid3" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><button class="ghost" data-act="ruundo">Annulla ultima</button><button class="ghost" data-act="rurep">Ripeti puntate</button></div>' +
      '<p class="muted" style="margin:0;font-size:12px">Un giro al minuto, uguale per tutti: il numero lo estrae il server, nessuno può saperlo prima. Le puntate chiudono 4 secondi prima. Pieno 35 a 1, dozzine e colonne 2 a 1, rosso/nero, pari/dispari e 1–18/19–36 alla pari. Casino Coins senza valore.</p></div>';
  }
  function init() { subscribe(); joinTable(); tick(); }
  function after() { paintBets(); paintOthers(); paintPlayers(); const ball = document.getElementById('rball2'); if (ball && R.bRot != null) { const a = (R.bRot - 90) * Math.PI / 180; ball.setAttribute('cx', 150 + Math.cos(a) * 100); ball.setAttribute('cy', 150 + Math.sin(a) * 100); } }

  G.views.roulette = vRoulette;
  G.afters.roulette = after;
  G.busy.push(() => A.S.view === 'roulette');
  G.routes.push((h) => { if (h !== 'roulette') { leaveTable(); clearInterval(R.tm); } });
  G.acts.ruchip = (v) => { R.chip = +v; document.querySelectorAll('[data-act=ruchip]').forEach((b) => b.classList.toggle('sel', +b.dataset.v === R.chip)); };
  G.acts.rubet = (v) => place(v);
  G.acts.ruundo = undo;
  G.acts.rurep = repeat;
  C.roulette = { subscribe };
});
