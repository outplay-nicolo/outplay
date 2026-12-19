// OUTPLAY · Tiki-Taka-Toe: lavagna tattica 3×3, squadre e nazionali, un calciatore per casella
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc;
  // ---------- archivio calciatori (condiviso con Chi è?) ----------
  const P = (window.OP_DATA2?.PLAYERS || []).map(([n, nat, cl], i) => ({ i, n, nat, cl, set: new Set(cl), k: C.norm(n), last: C.norm(n).split(' ').slice(-1)[0] }));
  const NATS = { ITA: 'Italia', FRA: 'Francia', BRA: 'Brasile', ESP: 'Spagna', ARG: 'Argentina', GER: 'Germania', ENG: 'Inghilterra', NED: 'Olanda', POR: 'Portogallo', BEL: 'Belgio', CRO: 'Croazia', URU: 'Uruguay', COL: 'Colombia', SWE: 'Svezia', POL: 'Polonia', SRB: 'Serbia', SEN: 'Senegal', NOR: 'Norvegia', BIH: 'Bosnia', CHI: 'Cile', KOR: 'Corea del Sud', SUI: 'Svizzera', DEN: 'Danimarca', TUR: 'Turchia', USA: 'Stati Uniti', NGA: 'Nigeria', CIV: 'Costa d’Avorio', UKR: 'Ucraina', SVK: 'Slovacchia', EGY: 'Egitto', CMR: 'Camerun', GEO: 'Georgia', MAR: 'Marocco', WAL: 'Galles', SVN: 'Slovenia', GAB: 'Gabon', ALG: 'Algeria', ARM: 'Armenia', SCO: 'Scozia', MEX: 'Messico', CAN: 'Canada', GUI: 'Guinea' };
  const SHORT = { Juventus: 'JUV', Milan: 'MIL', Inter: 'INT', 'Real Madrid': 'RMA', Barcellona: 'BAR', Chelsea: 'CHE', 'Manchester United': 'MUN', PSG: 'PSG', Roma: 'ROM', 'Bayern Monaco': 'BAY', 'Manchester City': 'MCI', Arsenal: 'ARS', Napoli: 'NAP', Liverpool: 'LIV', 'Atletico Madrid': 'ATM', 'Borussia Dortmund': 'BVB', Fiorentina: 'FIO', Benfica: 'BEN', Parma: 'PAR', Atalanta: 'ATA', Lazio: 'LAZ', Monaco: 'ASM', Sampdoria: 'SAM', Galatasaray: 'GAL', Valencia: 'VAL', Tottenham: 'TOT', Porto: 'POR', Ajax: 'AJA', PSV: 'PSV', Fenerbahce: 'FEN', Udinese: 'UDI', Lille: 'LIL', 'River Plate': 'RIV', Genoa: 'GEN', Corinthians: 'COR', 'Bayer Leverkusen': 'B04', 'Boca Juniors': 'BOC', Marsiglia: 'OM', Lione: 'OL', Everton: 'EVE', 'West Ham': 'WHU', Siviglia: 'SEV', Newcastle: 'NEW', Sassuolo: 'SAS', Empoli: 'EMP' };
  const CLUBS = (() => { const c = {}; P.forEach((p) => p.set.forEach((x) => { c[x] = (c[x] || 0) + 1; })); return Object.keys(c).filter((x) => c[x] >= 9 && SHORT[x]); })();
  const TOPN = ['ITA', 'FRA', 'BRA', 'ESP', 'ARG', 'GER', 'ENG', 'NED', 'POR'];
  const fits = (p, cat) => (cat.t === 'n' ? p.nat === cat.v : p.set.has(cat.v));
  function findPlayer(txt) {
    const q = C.norm(txt); if (q.length < 3) return null;
    const exact = P.find((p) => p.k === q); if (exact) return exact;
    const bySur = P.filter((p) => p.last === q || p.k.endsWith(' ' + q)); if (bySur.length === 1) return bySur[0];
    return null;
  }
  function suggest(txt) { const q = C.norm(txt); if (q.length < 2) return []; return P.filter((p) => p.k.includes(q)).sort((a, b) => (a.k.startsWith(q) ? 0 : 1) - (b.k.startsWith(q) ? 0 : 1) || a.n.localeCompare(b.n)).slice(0, 6); }
  function flag(code, w) {
    const h = Math.round(w * 2 / 3), v = (a, b, c) => '<rect width="' + w / 3 + '" height="' + h + '" fill="' + a + '"/><rect x="' + w / 3 + '" width="' + w / 3 + '" height="' + h + '" fill="' + b + '"/><rect x="' + 2 * w / 3 + '" width="' + w / 3 + '" height="' + h + '" fill="' + c + '"/>', hz = (a, b, c, m) => '<rect width="' + w + '" height="' + h + '" fill="' + a + '"/><rect y="' + h * (m ? 0.25 : 1 / 3) + '" width="' + w + '" height="' + h * (m ? 0.5 : 1 / 3) + '" fill="' + b + '"/><rect y="' + h * (m ? 0.75 : 2 / 3) + '" width="' + w + '" height="' + h * (m ? 0.25 : 1 / 3) + '" fill="' + c + '"/>';
    const body = { ITA: v('#2E8B57', '#F4F1E8', '#C8333A'), FRA: v('#2B4C9B', '#F4F1E8', '#D23A3A'), BEL: v('#111', '#F3CE3A', '#D23A3A'), GER: hz('#111', '#D23A3A', '#F3CE3A'), NED: hz('#C8333A', '#F4F1E8', '#2B4C9B'), ESP: hz('#C8333A', '#F3CE3A', '#C8333A', 1), ARG: hz('#7CB8E6', '#F4F1E8', '#7CB8E6'), POR: '<rect width="' + w + '" height="' + h + '" fill="#D23A3A"/><rect width="' + w * 0.4 + '" height="' + h + '" fill="#2E7D3A"/><circle cx="' + w * 0.4 + '" cy="' + h / 2 + '" r="' + h * 0.18 + '" fill="#F3CE3A"/>', BRA: '<rect width="' + w + '" height="' + h + '" fill="#2E8B3A"/><path d="M' + w / 2 + ' ' + h * 0.12 + ' L' + w * 0.9 + ' ' + h / 2 + ' L' + w / 2 + ' ' + h * 0.88 + ' L' + w * 0.1 + ' ' + h / 2 + ' Z" fill="#F3CE3A"/><circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + h * 0.2 + '" fill="#2B4C9B"/>', ENG: '<rect width="' + w + '" height="' + h + '" fill="#F4F1E8"/><rect x="' + w * 0.43 + '" width="' + w * 0.14 + '" height="' + h + '" fill="#C8333A"/><rect y="' + h * 0.4 + '" width="' + w + '" height="' + h * 0.2 + '" fill="#C8333A"/>' }[code] || '<rect width="' + w + '" height="' + h + '" fill="#555"/>';
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" style="display:block;opacity:.9;filter:saturate(.75)">' + body + '</svg>';
  }
  function crest(club, size) {
    const s = size || 40, code = SHORT[club] || club.slice(0, 3).toUpperCase();
    return '<svg width="' + s + '" height="' + s * 1.15 + '" viewBox="0 0 40 46" aria-hidden="true" class="chalk"><path d="M4 4 H36 V24 C36 34 28 40 20 43 C12 40 4 34 4 24 Z" fill="none" stroke="#EDE9DD" stroke-width="2"/><path d="M8 8 H32" stroke="#EDE9DD" stroke-opacity=".4"/><text x="20" y="29" text-anchor="middle" font-family="Anton" font-size="' + (code.length > 3 ? 10 : 13) + '" fill="#EDE9DD" letter-spacing=".5">' + code + '</text></svg>';
  }
  C.fb = { P, NATS, findPlayer, suggest, flag, crest, SHORT };

  // ---------- griglia ----------
  function makeGrid(seed, minAns) {
    const r = C.rng(seed);
    for (let tries = 0; tries < 4000; tries++) {
      const clubs = A.shuffle(CLUBS).slice(0, 6);
      const rows = [], cols = clubs.slice(3, 6).map((v) => ({ t: 'c', v }));
      const nn = r() < 0.75 ? (r() < 0.5 ? 1 : 2) : 0, natPick = TOPN.slice().sort(() => r() - 0.5).slice(0, nn);
      natPick.forEach((v) => rows.push({ t: 'n', v }));
      clubs.slice(0, 3 - nn).forEach((v) => rows.push({ t: 'c', v }));
      rows.sort(() => r() - 0.5);
      let ok = true; const ans = [];
      for (const ro of rows) { for (const co of cols) { const a = P.filter((p) => fits(p, ro) && fits(p, co)).map((p) => p.i); if (a.length < minAns || (ro.t === 'c' && ro.v === co.v)) { ok = false; break; } ans.push(a); } if (!ok) break; }
      if (ok) return { rows, cols, ans };
    }
    return null;
  }
  // il mescolamento deve essere uguale per entrambi i giocatori online: uso un generatore con seme
  function seededGrid(seed, minAns) { const sh = A.shuffle; const r = C.rng(seed); A.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; try { return makeGrid(seed, minAns); } finally { A.shuffle = sh; } }
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const win = (b) => { for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { s: b[l[0]], l }; return b.every(Boolean) ? { s: 'draw', l: [] } : null; };

  // ---------- stato ----------
  let T = null, ui = { lvl: 'mid' }, tm = 0;
  const TURN = 30000;
  function start(o) {
    const grid = seededGrid(o.seed, o.mode === 'bot' && o.lvl === 'easy' ? 4 : 2);
    T = Object.assign({ b: Array(9).fill(''), who: Array(9).fill(null), used: new Set(), sel: -1, msg: '', res: null, seq: 0, fails: 0 }, o, { grid });
    T.turn = 'x'; T.deadline = Date.now() + TURN;
    Object.assign(T, { carry: 0, carryB: 0, extMe: 0, extRep: 0, shortMe: 0, shortB: 0, hints: {}, counts: 0, retry: 0, botPP: false });
    ppInit();
    location.hash = '#tiki'; A.render(); tick();
    if (T.mode === 'bot' && T.side !== 'x') botTurn();
  }
  function tick() {
    clearInterval(tm);
    tm = setInterval(() => {
      if (!T || T.res || T.phase === 'wait') return;
      const bar = document.getElementById('tbar'), left = Math.max(0, T.deadline - Date.now());
      if (bar) bar.style.width = (left / TURN * 100) + '%';
      const sec = document.getElementById('tsec'); if (sec) sec.textContent = Math.ceil(left / 1000) + 's';
      if (T.pp && !T.pp.used) C.pp.tick(T.pp);
      if (left <= 0 && T.turn === T.side && !T.busy) commit(-1, null, 'Tempo scaduto: turno perso.');
    }, 200);
  }
  const myTurn = () => T && !T.res && T.turn === T.side && T.phase !== 'wait';
  // ---------- Passpartout ----------
  function ppInit() {
    T.pp = C.pp.ctx({
      key: 'tiki', online: T.mode === 'online', me: { fac: A.me.fac, nick: A.me.nick }, opps: [T.opp], mates: [],
      phase: () => T.b.filter(Boolean).length / 6 + T.seq / 16,
      behind: () => T.b.filter((v) => v && v !== T.side).length > T.b.filter((v) => v === T.side).length,
      can: () => myTurn(),
      say: (pw, k) => say(pw, k),
      hook: {
        time(who, s, rep) { if (who === 'me') { if (s > 0) { T.extMe = s; T.extRep = rep; if (myTurn()) T.deadline += s * 1000; } else short('me', -s); } else short('them', Math.abs(s)); },
        freeze(who, s) { short(who, s * 1.5); },
        hint(lvl, rep) { const free = T.b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0 && T.grid.ans[i].some((pid) => !T.used.has(pid))); const pick = T.sel >= 0 && free.includes(T.sel) ? [T.sel] : []; free.sort(() => Math.random() - 0.5).forEach((i) => { if (pick.length < (lvl >= 3 ? 2 : 1) && !pick.includes(i)) pick.push(i); }); pick.forEach((i) => { const pid = T.grid.ans[i].find((q) => !T.used.has(q)); if (pid != null) T.hints[i] = { pid, full: lvl >= 2 }; }); A.render(); },
        peek(lvl) { T.counts = lvl; A.render(); },
        scramble(who) { short(who, 4); if (who === 'me') { T.inp = ''; } },
        glitch(who, s) { short(who, s); },
        now(who, f) { if (who === 'me') { T.carry += f; checkCarry(); } else T.carryB += f; },
        undo() { T.retry++; },
      },
    });
    C.pp.use(T.pp);
  }
  function short(who, s) { if (who === 'me') { if (myTurn()) T.deadline = Math.max(Date.now() + 3000, T.deadline - s * 1000); else T.shortMe += s; } else T.shortB += s; }
  function checkCarry() { if (T.carry >= 0.5 && myTurn()) { T.carry -= 1; T.again = true; A.toast('Passpartout: farai una doppia mossa'); } }
  function say(pw, k) {
    const p = C.pp.scale(pw.p, k || 1), f = pw.f;
    if (f === 'tempo') return [p.me && '+' + p.me + ' s sul tuo turno', (p.opp || p.frz) && 'avversario con meno tempo'].filter(Boolean).join(', ');
    if (f === 'bonus' || f === 'doppio') return 'la prossima casella presa ti avvicina a una doppia mossa' + ((p.v || 0) >= 0.5 || (p.x || 0) >= 1.5 ? ': doppia mossa!' : '');
    if (f === 'indizio') return p.lvl >= 2 ? 'ti suggerisco un calciatore giusto' : 'ti do l’iniziale di un calciatore giusto';
    if (f === 'scudo') return p.blk ? (p.blk >= 0.7 ? 'l’avversario salta il prossimo turno' : 'l’avversario avrà meno tempo') : 'se sbagli, tieni il turno';
    if (f === 'chance') return 'se sbagli, riprovi senza perdere il turno';
    if (f === 'occhio') return 'vedi quante risposte ha ogni casella';
    if (f === 'sabot') return p.cut ? (p.cut >= 0.7 ? 'l’avversario salta il prossimo turno' : 'l’avversario avrà meno tempo') : 'avversario confuso e di fretta';
    return pw.desc;
  }
  function turnStart() {
    if (!T || T.res) return;
    if (T.turn === T.side) {
      const M = T.pp && T.pp.M.me;
      if (M && M.cuts.length) { const c = M.cuts.shift(); if (c >= 0.7) { setTimeout(() => { if (myTurn()) commit(-1, null, 'Sei stato bloccato: salti il turno.'); }, 700); return; } T.deadline = Date.now() + TURN * (1 - c * 0.7); }
      if (T.shortMe) { T.deadline = Math.max(Date.now() + 3000, T.deadline - T.shortMe * 1000); T.shortMe = 0; }
      if (T.extMe && T.extRep > 0) { T.deadline += T.extMe * 1000; T.extRep--; if (!T.extRep) T.extMe = 0; }
      if (T.pp && !T.pp.used) C.pp.auto(T.pp);
      checkCarry();
    }
  }
  function commit(cell, pid, msg) {
    // mossa mia: valido, applico, invio
    const ok = cell >= 0 && pid != null && valid(cell, pid), seq = T.seq;
    if (!ok && cell >= 0 && pid != null && T.pp) {
      if (T.retry > 0) { T.retry--; T.msg = 'Seconda chance: riprova.'; T.inp = ''; A.render(); return; }
      const r = C.pp.bad(T.pp, 'me'); if (r.retry || r.forgive) { T.msg = (r.retry ? 'Seconda chance' : 'Scudo') + ': tieni il turno.'; T.inp = ''; if (r.give) T.carry += r.give; A.render(); return; }
    }
    let again = false;
    if (ok && T.pp) { const v = C.pp.good(T.pp, 'me', 10); T.carry += (v - 10) / 10; if (T.again || T.carry >= 0.5) { if (!T.again) T.carry -= 1; T.again = false; again = !win(Object.assign(T.b.slice(), { [cell]: T.side })); } }
    apply(T.side, cell, ok ? pid : null, again);
    T.msg = msg || (ok ? (again ? 'Doppia mossa: tocca ancora a te!' : '') : 'Sbagliato: turno all’avversario.');
    if (T.mode === 'online') C.send({ t: 'mv', seq, cell, pid: ok ? pid : null, again: again ? 1 : 0 });
    after();
  }
  function valid(cell, pid) { const p = P[pid]; return !!p && !T.b[cell] && !T.used.has(pid) && fits(p, T.grid.rows[Math.floor(cell / 3)]) && fits(p, T.grid.cols[cell % 3]); }
  function apply(side, cell, pid, again) {
    if (cell >= 0 && pid != null) { T.b[cell] = side; T.who[cell] = pid; T.used.add(pid); T.last = cell; T.fails = 0; delete T.hints[cell]; } else T.fails++;
    T.turn = again ? side : side === 'x' ? 'o' : 'x'; T.seq++; T.sel = -1; T.inp = ''; T.deadline = Date.now() + TURN;
  }
  function after() {
    const w = win(T.b);
    if (w) { T.wl = w.l; finish(w.s === 'draw' ? 'd' : w.s === T.side ? 'w' : 'l'); return; }
    if (T.fails >= 8) { finish('d', 'Troppi errori di fila: pareggio.'); return; }
    turnStart();
    A.render();
    if (T.mode === 'bot' && T.turn !== T.side) botTurn();
  }
  function botTurn() {
    T.busy = true;
    const MB = T.pp && T.pp.M.them;
    if (MB && MB.cuts.length) { const c = MB.cuts.shift(); if (c >= 0.7) { setTimeout(() => { if (!T || T.res) return; T.busy = false; apply(T.turn, -1, null); T.msg = T.opp.nick + ' è bloccato e salta il turno.'; after(); }, 900); return; } }
    if (T.pp && !T.botPP && T.b.filter(Boolean).length >= 2) { T.botPP = true; C.pp.botTick(T.pp, T.opp.fac, T.opp.nick, true); }
    const lag = T.shortB ? Math.min(0.5, T.shortB / 20) : 0; T.shortB = 0;
    const lvl = T.lvl, acc = { easy: 0.55, mid: 0.75, hard: 0.92 }[lvl];
    const me2 = T.turn, them = me2 === 'x' ? 'o' : 'x', free = T.b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    const canFill = (i) => T.grid.ans[i].some((pid) => !T.used.has(pid));
    const choices = free.filter(canFill);
    const tryLine = (s) => { for (const i of choices) { const t = T.b.slice(); t[i] = s; if (win(t)?.s === s) return i; } return -1; };
    let cell = lvl === 'easy' ? -1 : tryLine(me2); if (cell < 0 && lvl !== 'easy') cell = tryLine(them);
    if (cell < 0) cell = choices.includes(4) && Math.random() < 0.6 ? 4 : choices[Math.floor(Math.random() * choices.length)];
    setTimeout(() => {
      if (!T || T.res || T.turn !== me2) return;
      T.busy = false;
      if (cell == null || cell < 0) { apply(me2, -1, null); T.msg = T.opp.nick + ' passa.'; after(); return; }
      const ok = Math.random() < acc - lag, opts = T.grid.ans[cell].filter((pid) => !T.used.has(pid));
      if (ok && opts.length) { const pid = opts[Math.floor(Math.random() * opts.length)]; let again = false; if (T.pp) { const v = C.pp.good(T.pp, 'them', 10); T.carryB += (v - 10) / 10; if (T.carryB >= 0.5) { T.carryB -= 1; again = !win(Object.assign(T.b.slice(), { [cell]: me2 })); } } apply(me2, cell, pid, again); T.msg = T.opp.nick + ' scrive ' + P[pid].n + '.' + (again ? ' Doppia mossa!' : ''); }
      else { apply(me2, -1, null); T.msg = T.opp.nick + ' sbaglia la casella.'; }
      after();
    }, 1800 + Math.random() * 3200);
  }
  function finish(res, note) {
    if (!T || T.res) return;
    clearInterval(tm);
    const online = T.mode === 'online', r = C.settle('tiki', res, T.opp.forza, 0.6, online, 8);
    T.res = res; T.delta = r.delta; T.bonus = r.bonus; T.note = note || r.note;
    if (online) C.close(false);
    A.render();
  }

  // ---------- viste ----------
  function head(cat) {
    if (cat.t === 'n') return '<div class="tk-h">' + flag(cat.v, 34) + '<span>' + esc(NATS[cat.v]) + '</span></div>';
    return '<div class="tk-h">' + crest(cat.v, 30) + '<span>' + esc(cat.v) + '</span></div>';
  }
  function mark(side, fresh) {
    const col = side === T.side ? 'var(--ft)' : '#EDE9DD';
    return side === 'x' ? '<svg viewBox="0 0 40 40" class="tk-m' + (fresh ? ' draw' : '') + '" aria-hidden="true"><path d="M8 8 L32 32 M32 8 L8 32" stroke="' + col + '" stroke-width="4.5" stroke-linecap="round" fill="none" pathLength="1"/></svg>' : '<svg viewBox="0 0 40 40" class="tk-m' + (fresh ? ' draw' : '') + '" aria-hidden="true"><circle cx="20" cy="20" r="13" stroke="' + col + '" stroke-width="4.5" fill="none" pathLength="1"/></svg>';
  }
  function board() {
    const g = T.grid, cells = [];
    for (let i = 0; i < 9; i++) {
      const v = T.b[i], p = T.who[i] != null ? P[T.who[i]] : null, hot = T.wl && T.wl.includes(i);
      cells.push('<button class="tk-c' + (T.sel === i ? ' sel' : '') + (hot ? ' hot' : '') + '" data-act="tcell" data-v="' + i + '" ' + (!myTurn() || v ? 'disabled' : '') + ' aria-label="' + (v ? (p ? p.n : '') : 'Casella libera: ' + catName(g.rows[Math.floor(i / 3)]) + ' e ' + catName(g.cols[i % 3])) + '">' + (v ? mark(v, T.last === i) + '<span class="tk-n">' + esc(p ? p.n.split(' ').slice(-1)[0] : '') + '</span>' : (T.res ? '<span class="tk-q">' + T.grid.ans[i].length + '</span>' : (T.counts ? '<span class="tk-q pp">' + T.grid.ans[i].filter((q) => !T.used.has(q)).length + '</span>' : '') + (T.hints[i] ? '<span class="tk-hint">' + esc(T.hints[i].full ? P[T.hints[i].pid].n : P[T.hints[i].pid].n.split(' ').slice(-1)[0][0] + '…') + '</span>' : ''))) + '</button>');
    }
    return '<div class="tk-board"><div class="tk-g"><div class="tk-corner">' + (T.res ? '' : '<span class="lbl" style="color:#EDE9DD;font-size:10px;letter-spacing:.14em">' + (myTurn() ? 'Tocca a te' : 'Turno avv.') + '</span><b id="tsec">' + Math.ceil(Math.max(0, T.deadline - Date.now()) / 1000) + 's</b>') + '</div>' + g.cols.map(head).join('') +
      [0, 1, 2].map((r) => head(g.rows[r]) + cells.slice(r * 3, r * 3 + 3).join('')).join('') + '</div><div style="height:3px;background:#0E1712"><div id="tbar" style="height:3px;background:var(--f);width:100%"></div></div></div>';
  }
  const catName = (c) => (c.t === 'n' ? NATS[c.v] : c.v);
  function vGame() {
    if (!T) return C.modeView({ key: 'tiki', kicker: 'Calcio · 1v1', title: 'Tiki-Taka-Toe', desc: 'Tris sulla lavagna tattica. Per prendere una casella scrivi un calciatore che ha giocato in entrambe le squadre (o nella squadra e per la nazionale) di riga e colonna. Sbagli, perdi il turno. 30 secondi a mossa.', n: 1, lvl: ui.lvl, actL: 'tlvl', actBot: 'tbot', actSeek: 'tseek', hero: heroSvg() });
    if (T.phase === 'wait') return '<div class="stack fade"><p class="lbl acc">Tiki-Taka-Toe · online</p><h1 class="h-l">Preparo la lavagna…</h1><button class="ghost" data-act="tleave">Annulla</button></div>';
    const sel = T.sel;
    return '<div class="stack fade" style="--g:14px">' +
      '<div class="row"><div class="row" style="gap:10px;justify-content:flex-start">' + A.av(A.me.av, A.me.fac, 40, A.me.frame) + '<div><b style="font:400 18px/1 var(--D);text-transform:uppercase">Tu</b><div class="muted" style="font-size:12px">' + (T.side === 'x' ? 'Croce' : 'Cerchio') + '</div></div></div><span class="lbl">' + (T.mode === 'online' ? 'Classificata' : 'Bot ' + C.LEVELS[T.lvl].toLowerCase()) + '</span><div class="row" style="gap:10px"><div style="text-align:right"><b style="font:400 18px/1 var(--D);text-transform:uppercase">' + esc(T.opp.nick) + '</b><div class="muted" style="font-size:12px">' + (T.side === 'x' ? 'Cerchio' : 'Croce') + '</div></div>' + A.av(T.opp.av, T.opp.fac, 40, T.opp.frame) + '</div></div>' +
      board() + (!T.res && T.pp ? C.pp.btn(T.pp) : '') +
      (T.msg ? '<p class="muted" style="margin:0" id="tmsg">' + esc(T.msg) + '</p>' : '') +
      (sel >= 0 && myTurn() ? '<form id="tform" class="stack" style="--g:8px" autocomplete="off"><p class="lbl" style="margin:0">' + esc(catName(T.grid.rows[Math.floor(sel / 3)])) + ' × ' + esc(catName(T.grid.cols[sel % 3])) + '</p><div class="row" style="gap:8px"><input id="tin" class="in1" data-gin="tin" value="' + esc(T.inp || '') + '" placeholder="Nome del calciatore" autocapitalize="words" spellcheck="false"><button class="btn c" style="width:auto;padding:0 18px"><span>Ok</span></button></div><div id="tsug"></div></form>' : '') +
      (myTurn() && sel < 0 ? '<p class="muted" style="margin:0">Scegli una casella.</p>' : '') +
      (T.res ? C.endBlock({ res: T.res, kicker: 'Tiki-Taka-Toe', delta: T.delta, bonus: T.bonus, note: (T.note || '') + ' I numeri nelle caselle sono le risposte possibili in archivio.', again: 'tagain', back: 'tleave' }) : '<div class="grid3" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + (myTurn() ? '<button class="ghost" data-act="tpass">Passa</button>' : '<span></span>') + '<button class="ghost" data-act="tleave">' + (T.mode === 'online' ? 'Arrenditi' : 'Esci') + '</button></div>') +
      '</div>';
  }
  function heroSvg() {
    return '<div class="tk-board" style="pointer-events:none"><div class="tk-g" style="grid-template-columns:repeat(4,minmax(0,1fr))"><div class="tk-corner"></div>' + head({ t: 'c', v: 'Juventus' }) + head({ t: 'c', v: 'Real Madrid' }) + head({ t: 'c', v: 'Inter' }) + head({ t: 'n', v: 'FRA' }) + '<div class="tk-c"><span class="tk-n" style="opacity:.8">Zidane</span></div><div class="tk-c"></div><div class="tk-c"></div>' + head({ t: 'c', v: 'Milan' }) + '<div class="tk-c"></div><div class="tk-c"><span class="tk-n" style="opacity:.8">Kaká</span></div><div class="tk-c"></div></div></div>';
  }
  function after2() {
    const i = document.getElementById('tin'); if (!i) return; if (T && T.inp) G.inputs.tin({ target: i }); if (document.activeElement !== i && !('ontouchstart' in window)) i.focus({ preventScroll: true });
  }

  // ---------- online ----------
  function onFound(m) {
    const oppId = Object.keys(m.players).find((id) => id !== m.myId), opp = m.players[oppId];
    T = { mode: 'online', phase: 'wait', opp, m };
    location.hash = '#tiki'; A.render();
    C.open(m, {
      start: () => ({ seed: Math.floor(Math.random() * 1e9), x: m.order[Math.random() < 0.5 ? 0 : 1] }),
      onStart: (d) => { if (!T || T.phase !== 'wait') return; start({ mode: 'online', phase: 'play', opp, m, seed: +d.seed, side: d.x === m.myId ? 'x' : 'o' }); },
      onMsg: (peer, d) => {
        if (!T || T.mode !== 'online' || T.res) return;
        if (d.t === 'pp') { C.pp.incoming(T.pp, d, T.opp.nick); A.render(); return; }
        if (d.t === 'ppnull') { C.pp.nulled(T.pp); return; }
        if (d.t !== 'mv' || d.seq !== T.seq || T.turn === T.side) return;
        const cell = Math.floor(+d.cell), pid = d.pid == null ? null : Math.floor(+d.pid);
        const them = T.side === 'x' ? 'o' : 'x';
        const ok = cell >= 0 && cell < 9 && pid != null && valid(cell, pid);
        apply(them, ok ? cell : -1, ok ? pid : null, ok && !!d.again);
        T.msg = ok ? T.opp.nick + ' scrive ' + P[pid].n + '.' + (d.again ? ' Doppia mossa!' : '') : T.opp.nick + (cell < 0 ? ' passa.' : ' sbaglia la casella.');
        after();
      },
      onLeft: () => { if (T && !T.res) finish('w', 'L’avversario ha lasciato la partita.'); },
      onFail: () => { T = null; A.render(); },
    });
  }

  // ---------- registrazione ----------
  G.views.tiki = vGame;
  G.afters.tiki = after2;
  G.playing.push(() => !!T && T.mode === 'online' && !T.res);
  G.busy.push(() => !!T && !T.res && T.sel >= 0);
  G.routes.push((h) => { if (h !== 'tiki' && T) { if (T.mode === 'online' && !T.res && T.phase !== 'wait') C.settle('tiki', 'l', T.opp.forza, 0.6, true); if (T.mode === 'online') C.close(!T.res); clearInterval(tm); T = null; } });
  G.acts.tlvl = (v) => { ui.lvl = v; A.render(); };
  G.acts.tbot = () => start({ mode: 'bot', lvl: ui.lvl, opp: C.bot(2), seed: Math.floor(Math.random() * 1e9), side: Math.random() < 0.5 ? 'x' : 'o', phase: 'play' });
  G.acts.tseek = () => C.seek('tiki', 1, onFound);
  G.acts.tcell = (v) => { if (!myTurn()) return; T.sel = +v; T.msg = ''; A.render(); };
  G.acts.tpass = () => { if (myTurn()) commit(-1, null, 'Hai passato il turno.'); };
  G.acts.tsug = (v) => { if (!myTurn() || T.sel < 0) return; const p = P[+v]; commit(T.sel, p.i, valid(T.sel, p.i) ? '' : 'No: ' + p.n + ' non va in quella casella' + (T.used.has(p.i) ? ' (già usato)' : '') + '. Turno all’avversario.'); };
  G.acts.tagain = () => { if (!T) return; if (T.mode === 'bot') G.acts.tbot(); else { T = null; A.render(); C.seek('tiki', 1, onFound); } };
  G.acts.tleave = () => { if (T && T.mode === 'online' && !T.res && T.phase !== 'wait') { C.settle('tiki', 'l', T.opp.forza, 0.6, true); C.close(true); } else if (T && T.mode === 'online') C.close(true); clearInterval(tm); T = null; A.render(); };
  G.inputs.tin = (e) => { if (T) T.inp = e.target.value; const box = document.getElementById('tsug'); if (!box) return; box.innerHTML = suggest(e.target.value).map((p) => '<button type="button" class="tk-s" data-act="tsug" data-v="' + p.i + '">' + esc(p.n) + '<small>' + esc(NATS[p.nat] || p.nat) + '</small></button>').join(''); };
  G.submits.tform = () => {
    if (!myTurn() || T.sel < 0) return;
    const txt = document.getElementById('tin').value, p = findPlayer(txt);
    if (!p) { const s = suggest(txt); if (s.length === 1) { G.acts.tsug(String(s[0].i)); return; } A.toast(s.length ? 'Scegli il nome dalla lista' : 'Calciatore non in archivio'); return; }
    G.acts.tsug(String(p.i));
  };
  G.hub.push({ href: '#tiki', t: 'Tiki-Taka-Toe', h: '1v1 · calcio' });
  G.boardTabs.push(['tiki', 'Tiki-Taka']);
});
