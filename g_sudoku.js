// OUTPLAY · Sudoku a duello: stessa griglia per i due, vince chi la chiude prima. Errore = 6 secondi fermo.
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc;
  const PEN = 6000;
  // ---------- generatore (soluzione unica) ----------
  const BOX = (i) => Math.floor(Math.floor(i / 9) / 3) * 3 + Math.floor((i % 9) / 3);
  function count(g, limit) {
    const rows = Array(9).fill(0), cols = Array(9).fill(0), boxes = Array(9).fill(0);
    for (let i = 0; i < 81; i++) if (g[i]) { const b = 1 << g[i]; rows[Math.floor(i / 9)] |= b; cols[i % 9] |= b; boxes[BOX(i)] |= b; }
    let n = 0;
    (function rec() {
      if (n >= limit) return;
      let best = -1, bestMask = 0, bestCount = 10;
      for (let i = 0; i < 81; i++) if (!g[i]) { const m = ~(rows[Math.floor(i / 9)] | cols[i % 9] | boxes[BOX(i)]) & 0x3FE; let c = 0, x = m; while (x) { x &= x - 1; c++; } if (c < bestCount) { best = i; bestMask = m; bestCount = c; if (c <= 1) break; } }
      if (best < 0) { n++; return; }
      if (!bestCount) return;
      for (let d = 1; d <= 9; d++) if (bestMask & (1 << d)) {
        const r = Math.floor(best / 9), c = best % 9, b = BOX(best), bit = 1 << d;
        g[best] = d; rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
        rec();
        g[best] = 0; rows[r] &= ~bit; cols[c] &= ~bit; boxes[b] &= ~bit;
        if (n >= limit) return;
      }
    })();
    return n;
  }
  function full(r) {
    const g = Array(81).fill(0);
    (function rec(i) {
      if (i === 81) return true;
      const ds = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => r() - 0.5);
      for (const d of ds) { if (ok(g, i, d)) { g[i] = d; if (rec(i + 1)) return true; g[i] = 0; } }
      return false;
    })(0);
    return g;
  }
  function ok(g, i, d) { const r = Math.floor(i / 9), c = i % 9, b = BOX(i); for (let k = 0; k < 81; k++) if (g[k] === d && (Math.floor(k / 9) === r || k % 9 === c || BOX(k) === b)) return false; return true; }
  function make(seed, lvl) {
    const r = C.rng(seed), sol = full(r), p = sol.slice(), target = { 1: 40, 2: 32, 3: 26 }[lvl] || 32;
    const order = Array.from({ length: 81 }, (_, i) => i).sort(() => r() - 0.5);
    let clues = 81;
    for (const i of order) { if (clues <= target) break; const s = p[i]; p[i] = 0; if (count(p.slice(), 2) !== 1) p[i] = s; else clues--; }
    return { p, sol };
  }

  // ---------- stato ----------
  let S = null, ui = { lvl: 'mid' }, tm = 0;
  const myLvl = () => { const g = C.ensure('sudoku'); return Math.max(1, Math.min(3, 1 + Math.floor(g.w / 3))); };
  function start(o) {
    const pz = make(o.seed, o.plvl);
    S = Object.assign({ g: pz.p.slice(), giv: pz.p.map((x) => !!x), sol: pz.sol, notes: Array.from({ length: 81 }, () => new Set()), sel: -1, notesMode: false, err: 0, t0: Date.now(), done: false, res: null, oppP: 0, oppDone: false, oppMs: 0, wrote: -1 }, o);
    S.need = S.g.filter((x) => !x).length;
    S.lockU = 0; S.carry = 0; S.botShift = 0; S.botSlow = 1; S.notesAll = 0;
    if (S.mode !== 'daily') ppInit();
    location.hash = '#sudoku'; A.render(); loop();
    if (S.mode === 'bot') botRun();
  }
  // ---------- Passpartout ----------
  function ppInit() {
    S.pp = C.pp.ctx({
      key: 'sudoku', online: S.mode === 'online', me: { fac: A.me.fac, nick: A.me.nick }, opps: [S.opp], mates: [],
      phase: () => progress() / 100,
      behind: () => progress() < S.oppP - 5,
      can: () => !S.res && !S.done,
      say: (pw, k) => say(pw, k),
      hook: {
        time(who, s) { if (who === 'me') { if (s > 0) autoFill(Math.max(1, Math.ceil(s / 5))); else lock(-s); } else S.botShift += Math.abs(s) * 1000; },
        freeze(who, s) { if (who === 'me') lock(s); else S.botShift += s * 1000; },
        hint(lvl) { autoFill(lvl); },
        peek(lvl) { S.notesAll = lvl; fillNotes(lvl); paint(); },
        scramble(who) { if (who === 'me') { S.notes.forEach((n) => n.clear()); lock(2); const g = document.getElementById('sdgrid'); if (g) { g.classList.remove('pp-scr'); void g.offsetWidth; g.classList.add('pp-scr'); } } else S.botSlow *= 1.15; },
        glitch(who, s) { if (who !== 'me') S.botShift += s * 1000; },
        now(who, f) { if (who === 'me') autoFill(Math.max(1, Math.round(f * 2))); else S.botShift -= f * 12000; },
      },
    });
    C.pp.use(S.pp);
  }
  function say(pw, k) {
    const p = C.pp.scale(pw.p, k || 1), f = pw.f;
    if (f === 'tempo') return [p.me && 'riempie ' + Math.max(1, Math.ceil(p.me / 5)) + ' caselle', p.opp && 'avversario fermo ' + p.opp + ' s', p.frz && 'avversario fermo ' + p.frz + ' s'].filter(Boolean).join(', ');
    if (f === 'bonus') return p.now ? 'riempie ' + Math.max(1, Math.round(p.v * 2)) + ' caselle subito' : 'i prossimi numeri giusti riempiono caselle extra';
    if (f === 'indizio') return 'rivela ' + p.lvl + ' casell' + (p.lvl > 1 ? 'e' : 'a');
    if (f === 'scudo') return p.blk ? 'l’avversario si blocca al prossimo numero' : 'il prossimo errore non ti blocca';
    if (f === 'doppio') return 'il prossimo numero giusto ne vale ' + Math.round(p.x);
    if (f === 'chance') return 'il prossimo errore non ti blocca';
    if (f === 'occhio') return 'vedi le note giuste ' + (p.lvl >= 3 ? 'su tutta la griglia' : p.lvl === 2 ? 'su riga e riquadro' : 'in un riquadro');
    if (f === 'sabot') return p.cut ? 'l’avversario si blocca al prossimo numero' : 'note cancellate e avversario fermo';
    return pw.desc;
  }
  function lock(s) { S.lockU = Math.max(S.lockU, Date.now()) + s * 1000; paint(); setTimeout(() => S && paint(), s * 1000 + 60); }
  function autoFill(n) {
    const empty = S.g.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    empty.sort((a, b) => cands(a).length - cands(b).length);
    empty.slice(0, n).forEach((i, k) => setTimeout(() => { if (!S || S.res || S.g[i]) return; S.g[i] = S.sol[i]; S.notes[i].clear(); S.wrote = i; paint(); afterPut(); }, k * 260));
  }
  function cands(i) { const out = []; for (let d = 1; d <= 9; d++) if (ok(S.g, i, d)) out.push(d); return out; }
  function fillNotes(lvl) {
    const sel = S.sel >= 0 ? S.sel : S.g.findIndex((x) => !x);
    for (let i = 0; i < 81; i++) { if (S.g[i]) continue; const inBox = BOX(i) === BOX(sel), inRow = Math.floor(i / 9) === Math.floor(sel / 9); if (lvl >= 3 || inBox || (lvl === 2 && inRow)) { S.notes[i] = new Set(cands(i)); } }
  }
  function afterPut() {
    if (S.mode === 'online') C.send({ t: 'sp', p: progress(), e: S.err });
    if (S.g.every((x) => x) && !S.done) { S.done = true; S.ms = Date.now() - S.t0; if (S.mode === 'online') C.send({ t: 'sd', ms: S.ms }); finish(S.mode === 'daily' ? 'w' : (S.oppDone ? 'l' : 'w')); }
  }
  const elapsed = () => (S.done ? S.ms : Date.now() - S.t0);
  const fmtT = (ms) => Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0');
  const progress = () => Math.round((1 - S.g.filter((x) => !x).length / S.need) * 100);
  function loop() { clearInterval(tm); tm = setInterval(() => { if (!S || S.res) return; const el = document.getElementById('sdclock'); if (el) el.textContent = fmtT(elapsed()); if (S.pp && !S.pp.used) { C.pp.auto(S.pp); C.pp.tick(S.pp); } }, 300); }
  function put(d) {
    if (!S || S.done || S.res || S.sel < 0 || S.giv[S.sel] || S.g[S.sel]) return;
    const i = S.sel;
    if (S.notesMode) { const n = S.notes[i]; n.has(d) ? n.delete(d) : n.add(d); paint(); return; }
    if (Date.now() < S.lockU) { A.toast('Sei fermo ancora ' + Math.ceil((S.lockU - Date.now()) / 1000) + ' s'); return; }
    if (S.sol[i] !== d) {
      const c = document.querySelector('.sd-c[data-v="' + i + '"]'); if (c) { c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad'); }
      const r = S.pp ? C.pp.bad(S.pp, 'me') : {};
      if (r.retry || r.forgive) { A.toast(r.retry ? 'Seconda chance: nessun blocco' : 'Scudo: nessun blocco'); if (r.give) S.pp.M.me.goods.push({ add: r.give }); return; }
      S.err++; lock(PEN / 1000 * (1 + (r.penalty || 0)));
      A.toast('Sbagliato: fermo ' + Math.round(PEN / 1000 * (1 + (r.penalty || 0))) + ' secondi');
      if (S.mode === 'online') C.send({ t: 'sp', p: progress(), e: S.err });
      return;
    }
    S.g[i] = d; S.notes[i].clear(); S.wrote = i;
    if (S.pp) { const v = C.pp.good(S.pp, 'me', 10); if (v < 10) lock((10 - v) / 10 * 6); else { S.carry += (v - 10) / 10; const n = Math.floor(S.carry + 1e-6); if (n > 0) { S.carry -= n; setTimeout(() => autoFill(n), 300); } } }
    // togli le note di quel numero da riga, colonna e riquadro
    for (let k = 0; k < 81; k++) if (Math.floor(k / 9) === Math.floor(i / 9) || k % 9 === i % 9 || BOX(k) === BOX(i)) S.notes[k].delete(d);
    if (S.mode === 'online') C.send({ t: 'sp', p: progress(), e: S.err });
    if (S.g.every((x) => x)) { S.done = true; S.ms = Date.now() - S.t0; if (S.mode === 'online') C.send({ t: 'sd', ms: S.ms }); finish(S.mode === 'daily' ? 'w' : (S.oppDone ? 'l' : 'w')); return; }
    paint();
  }
  function erase() { if (!S || S.sel < 0 || S.giv[S.sel]) return; S.notes[S.sel].clear(); paint(); }
  function botRun() {
    const T = { 1: 300000, 2: 480000, 3: 720000 }[S.plvl] * { easy: 1.45, mid: 1.0, hard: 0.72 }[S.lvl] * (0.85 + Math.random() * 0.3), game = S;
    if (S.pp) setTimeout(() => { if (S === game && !S.res) C.pp.botTick(S.pp, S.opp.fac, S.opp.nick, true); }, T * (0.4 + Math.random() * 0.3));
    let last = Date.now(), tt = 0;
    const step = () => { if (S !== game || S.res) return; const now = Date.now(); tt += (now - last) / (S.botSlow || 1); last = now; if (S.botShift) { tt -= S.botShift; S.botShift = 0; } tt = Math.max(0, tt); const t = tt, p = Math.min(100, Math.round(100 * Math.pow(t / T, 0.9))); S.oppP = p; paintOpp(); if (p >= 100) { S.oppDone = true; S.oppMs = t; if (!S.done) finish('l'); return; } setTimeout(step, 2500 + Math.random() * 2500); };
    setTimeout(step, 3000);
  }
  function finish(res, note) {
    if (!S || S.res) return;
    clearInterval(tm);
    if (S.mode === 'daily') {
      const seen = A.me.seen || (A.me.seen = {});
      if (!seen.sudoku || seen.sudoku.d !== A.today()) { seen.sudoku = { d: A.today(), ms: S.ms, err: S.err }; A.ledger('Sudoku del giorno', 20); S.note = '+20 OC.'; A.saveMe(); }
      S.res = 'w'; A.render(); return;
    }
    const r = C.settle('sudoku', res, S.opp.forza, 0.6, S.mode === 'online', 10);
    S.res = res; S.delta = r.delta; S.bonus = r.bonus; S.note = note || r.note;
    if (S.mode === 'online') C.close(false);
    A.render();
  }

  // ---------- grafica ----------
  function cell(i) {
    const v = S.g[i], sel = S.sel, same = sel >= 0 && S.g[sel] && v === S.g[sel], peer = sel >= 0 && (Math.floor(sel / 9) === Math.floor(i / 9) || sel % 9 === i % 9 || BOX(sel) === BOX(i));
    const cls = 'sd-c' + (S.giv[i] ? ' giv' : v ? ' mine' : '') + (i === sel ? ' sel' : peer ? ' peer' : '') + (same ? ' same' : '') + (i === S.wrote ? ' write' : '') + ((i % 9) % 3 === 2 && i % 9 !== 8 ? ' br' : '') + (Math.floor(i / 9) % 3 === 2 && Math.floor(i / 9) !== 8 ? ' bb' : '');
    const inner = v ? String(v) : S.notes[i].size ? '<span class="sd-n">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => '<i>' + (S.notes[i].has(d) ? d : '') + '</i>').join('') + '</span>' : '';
    return '<button class="' + cls + '" data-act="sdcell" data-v="' + i + '" aria-label="Riga ' + (Math.floor(i / 9) + 1) + ' colonna ' + (i % 9 + 1) + (v ? ', ' + v : ', vuota') + '">' + inner + '</button>';
  }
  function paint() { const b = document.getElementById('sdgrid'); if (b) { b.innerHTML = S.g.map((_, i) => cell(i)).join(''); b.classList.toggle('pp-frz', Date.now() < (S.lockU || 0)); } const pad = document.getElementById('sdpad'); if (pad) pad.innerHTML = padHtml(); const pr = document.getElementById('sdmine'); if (pr) pr.style.width = progress() + '%'; S.wrote = -1; }
  function paintOpp() { const el = document.getElementById('sdopp'); if (el) el.style.width = S.oppP + '%'; const t = document.getElementById('sdoppt'); if (t) t.textContent = S.oppP + '%'; }
  function padHtml() { const left = (d) => 9 - S.g.filter((x) => x === d).length; return [1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => '<button class="sd-k" data-act="sdnum" data-v="' + d + '" ' + (left(d) <= 0 ? 'disabled' : '') + '>' + d + '<small>' + Math.max(0, left(d)) + '</small></button>').join('') + '<button class="sd-k fn' + (S.notesMode ? ' on' : '') + '" data-act="sdnotes">Note</button><button class="sd-k fn" data-act="sderase">Cancella</button>'; }
  function vGame() {
    if (!S) return vMode();
    if (S.phase === 'wait') return '<div class="stack fade"><p class="lbl acc">Sudoku · online</p><h1 class="h-l">Preparo la griglia…</h1><button class="ghost" data-act="sdleave">Annulla</button></div>';
    const daily = S.mode === 'daily';
    const head = daily ? '<div class="row"><div><p class="lbl acc" style="margin:0">Sudoku del giorno</p><p class="muted" style="margin:4px 0 0">Uguale per tutti, livello medio.</p></div><b id="sdclock" style="font:400 30px/1 var(--D)">0:00</b></div>' :
      '<div class="stack" style="--g:6px"><div class="row"><span class="lbl">' + (S.mode === 'online' ? 'Classificata' : 'Bot ' + C.LEVELS[S.lvl].toLowerCase()) + ' · livello ' + S.plvl + '</span><b id="sdclock" style="font:400 30px/1 var(--D)">0:00</b></div>' +
      '<div class="sd-race"><span>Tu</span><div><i id="sdmine" style="width:' + progress() + '%"></i></div><b>' + (S.err ? S.err + ' err' : '') + '</b></div><div class="sd-race opp"><span>' + esc(S.opp.nick) + '</span><div><i id="sdopp" style="width:' + S.oppP + '%"></i></div><b id="sdoppt">' + S.oppP + '%</b></div></div>';
    const end = S.res ? (daily ? '<div class="stack" style="--g:10px;border-top:1px solid var(--hl2);padding-top:16px"><h2 class="h-l">Risolto in ' + fmtT(S.ms) + '</h2><p class="muted" style="margin:0">' + (S.err ? S.err + ' errori (+' + S.err * 10 + 's). ' : 'Zero errori. ') + esc(S.note || '') + '</p><button class="ghost" data-act="sdleave">Indietro</button></div>' : C.endBlock({ res: S.res, kicker: 'Sudoku', score: S.done ? fmtT(S.ms) : '', delta: S.delta, bonus: S.bonus, note: S.note, again: 'sdagain', back: 'sdleave' })) : '';
    return '<div class="stack fade" style="--g:14px">' + head + '<div class="sd-paper"><div id="sdgrid" class="sd-g' + (Date.now() < (S.lockU || 0) ? ' pp-frz' : '') + '">' + S.g.map((_, i) => cell(i)).join('') + '</div></div>' + end + (S.res ? '' : (S.pp ? C.pp.btn(S.pp) : '') + '<div id="sdpad" class="sd-pad">' + padHtml() + '</div><button class="ghost" data-act="sdleave">' + (S.mode === 'online' ? 'Arrenditi' : 'Esci') + '</button>') + '</div>';
  }
  function vMode() {
    const d = A.me.seen?.sudoku, today = d && d.d === A.today();
    const daily = '<section class="stack" style="--g:10px"><p class="lbl">Sudoku del giorno · da solo</p>' + (today ? '<div class="tint"><b class="acc">Fatto in ' + fmtT(d.ms) + '.</b> <span class="muted">Il prossimo a mezzanotte.</span></div>' : '<button class="ghost" data-act="sddaily">Gioca il sudoku di oggi</button>') + '</section>';
    return C.modeView({ key: 'sudoku', kicker: 'Logica · 1v1', title: 'Sudoku', desc: 'Stessa griglia, stesso momento. Vedi la barra dell’avversario ma non i suoi numeri. Ogni errore ti blocca per 6 secondi. Vince chi la chiude per primo. Più vinci, più le griglie diventano difficili (livello ' + myLvl() + ' di 3).', n: 1, lvl: ui.lvl, actL: 'sdlvl', actBot: 'sdbot', actSeek: 'sdseek', extra: daily, hero: '<div class="sd-paper" style="max-width:220px;pointer-events:none;transform:rotate(-2deg)"><div class="sd-g">' + '530070000600195000098000060800060003400803001700020006060000280000419005000080079'.split('').map((x, i) => '<span class="sd-c' + (x !== '0' ? ' giv' : '') + ((i % 9) % 3 === 2 && i % 9 !== 8 ? ' br' : '') + (Math.floor(i / 9) % 3 === 2 && Math.floor(i / 9) !== 8 ? ' bb' : '') + '">' + (x !== '0' ? x : '') + '</span>').join('') + '</div></div>' });
  }

  // ---------- online ----------
  function onFound(m) {
    const oppId = Object.keys(m.players).find((id) => id !== m.myId), opp = m.players[oppId];
    S = { mode: 'online', phase: 'wait', opp }; location.hash = '#sudoku'; A.render();
    const lvl = Math.min(myLvl(), opp.lvl || 1);
    C.open(m, {
      start: () => ({ seed: Math.floor(Math.random() * 1e9), lvl }),
      onStart: (d) => { if (!S || S.phase !== 'wait') return; start({ mode: 'online', opp, seed: +d.seed, plvl: Math.max(1, Math.min(3, +d.lvl || 2)) }); },
      onMsg: (peer, d) => { if (!S || S.res || S.mode !== 'online') return; if (d.t === 'pp') { C.pp.incoming(S.pp, d, S.opp.nick); return; } if (d.t === 'ppnull') { C.pp.nulled(S.pp); return; } if (d.t === 'sp') { S.oppP = Math.max(0, Math.min(100, +d.p || 0)); paintOpp(); } if (d.t === 'sd') { S.oppDone = true; S.oppP = 100; S.oppMs = +d.ms || 0; paintOpp(); if (!S.done) finish('l', S.opp.nick + ' ha chiuso la griglia prima di te.'); } },
      onLeft: () => { if (S && !S.res) finish('w', 'L’avversario ha lasciato la partita.'); },
      onFail: () => { S = null; A.render(); },
    });
  }

  G.views.sudoku = vGame;
  G.busy.push(() => !!S && !S.res && S.phase !== 'wait');
  G.playing.push(() => !!S && S.mode === 'online' && !S.res);
  G.routes.push((h) => { if (h !== 'sudoku' && S) { if (S.mode === 'online') { if (!S.res && S.phase !== 'wait') C.settle('sudoku', 'l', S.opp.forza, 0.6, true); C.close(!S.res); } clearInterval(tm); S = null; } });
  G.keys.push((e) => { if (!S || S.res || A.S.view !== 'sudoku') return; if (/^[1-9]$/.test(e.key)) { put(+e.key); return; } if (e.key === 'Backspace' || e.key === 'Delete') { erase(); return; } const mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (mv) { e.preventDefault(); S.sel = Math.max(0, Math.min(80, (S.sel < 0 ? 40 : S.sel) + mv)); paint(); } });
  G.acts.sdcell = (v) => { if (!S || S.res) return; S.sel = +v; paint(); };
  G.acts.sdnum = (v) => put(+v);
  G.acts.sderase = erase;
  G.acts.sdnotes = () => { if (!S) return; S.notesMode = !S.notesMode; paint(); };
  G.acts.sdlvl = (v) => { ui.lvl = v; A.render(); };
  G.acts.sdbot = () => start({ mode: 'bot', lvl: ui.lvl, opp: C.bot(5), seed: Math.floor(Math.random() * 1e9), plvl: myLvl() });
  G.acts.sdseek = () => C.seek('sudoku', 1, onFound, myLvl());
  G.acts.sddaily = () => start({ mode: 'daily', opp: { nick: '', forza: 99 }, seed: C.hashN('sudoku-' + A.today()), plvl: 2 });
  G.acts.sdagain = () => { if (!S) return; const online = S.mode === 'online'; S = null; if (online) { A.render(); C.seek('sudoku', 1, onFound, myLvl()); } else G.acts.sdbot(); };
  G.acts.sdleave = () => { if (S && S.mode === 'online') { if (!S.res && S.phase !== 'wait') C.settle('sudoku', 'l', S.opp.forza, 0.6, true); C.close(true); } clearInterval(tm); S = null; A.render(); };
  G.hub.push({ href: '#sudoku', t: 'Sudoku', h: '1v1 · sudoku del giorno' });
  G.boardTabs.push(['sudoku', 'Sudoku']);
});
