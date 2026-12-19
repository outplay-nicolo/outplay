// OUTPLAY · Parola a duello: Wordle italiano su tabellone a palette, duello 1v1 e parola del giorno
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc;
  const WA = (window.OP_DATA2?.WA || '').split(' ').filter(Boolean), WG = new Set((window.OP_DATA2?.WG || '').split(' ').concat(WA));
  const ROWS = 6, LEN = 5, LIMIT = 180000;
  let W = null, ui = { lvl: 'mid' }, tm = 0;

  function score(guess, ans) {
    const res = Array(LEN).fill('b'), cnt = {};
    for (let i = 0; i < LEN; i++) { if (guess[i] === ans[i]) res[i] = 'g'; else cnt[ans[i]] = (cnt[ans[i]] || 0) + 1; }
    for (let i = 0; i < LEN; i++) if (res[i] !== 'g' && cnt[guess[i]]) { res[i] = 'y'; cnt[guess[i]]--; }
    return res.join('');
  }
  const dayKey = () => A.today();
  const dailyWord = () => WA[C.hashN('op-parola-' + dayKey()) % WA.length];

  // ---------- stato ----------
  function start(o) {
    W = Object.assign({ rows: [], pats: [], cur: '', done: false, win: false, t0: Date.now(), ms: 0, opp: null, oppRows: [], oppDone: false, oppWin: false, oppMs: 0, res: null, revRow: -1 }, o);
    Object.assign(W, { adj: 0, oppAdj: 0, extra: 0, ext: 0, frz: 0, lag: 0, hintPos: [], peek: 0, oppWords: [], leak: 0, kbScr: 0, msAdj: 0, oppMsAdj: 0 });
    if (W.mode !== 'daily') ppInit();
    location.hash = '#parola'; A.render(); loop();
    if (W.mode === 'bot') botRun();
  }
  // ---------- Passpartout ----------
  function ppInit() {
    W.pp = C.pp.ctx({
      key: 'parola', online: W.mode === 'online', me: { fac: A.me.fac, nick: A.me.nick }, opps: [W.opp], mates: [],
      phase: () => Math.max(W.rows.length / ROWS, (Date.now() - W.t0) / LIMIT),
      behind: () => W.oppRows.length > 0 && W.oppRows[W.oppRows.length - 1].split('').filter((c) => c === 'g').length > (W.pats.length ? W.pats[W.pats.length - 1].split('').filter((c) => c === 'g').length : 0),
      can: () => !W.done && !W.res,
      say: (pw, k) => say(pw, k),
      onApply: (pw, origin) => { if (origin === 'theirs' && pw.f === 'occhio') W.leak = pw.p.rep || 1; },
      hook: {
        time(who, s) { if (who === 'me') { if (s > 0) { W.ext += s; W.msAdj += s * 1000; } else { W.msAdj += s * 1000; W.ext += s; } } else W.lag += Math.abs(s); },
        freeze(who, s) { if (who === 'me') { W.frz = Date.now() + s * 1000; A.render(); setTimeout(() => W && A.render(), s * 1000 + 50); } else W.lag += s; },
        hint(lvl) { const known = new Set(W.hintPos); W.pats.forEach((p) => p.split('').forEach((c, i) => { if (c === 'g') known.add(i); })); const free = [0, 1, 2, 3, 4].filter((i) => !known.has(i)).sort(() => Math.random() - 0.5); W.hintPos = W.hintPos.concat(free.slice(0, lvl)); A.render(); },
        peek(lvl) { W.peek = lvl; A.render(); },
        scramble(who) { if (who === 'me') { W.kbScr = Date.now() + 8000; A.render(); setTimeout(() => W && A.render(), 8050); } else W.lag += 6; },
        glitch(who, s) { if (who !== 'me') W.lag += s; },
        now(who, f) { if (who === 'me') W.adj -= f; else W.oppAdj -= f; sendState(); },
        undo() { W.pp.M.me.retries.push({ keep: 1 }); },
      },
    });
    C.pp.use(W.pp);
  }
  function sendState() { if (W.mode === 'online') C.send({ t: 'pa', adj: Math.round(W.adj * 100) / 100, ma: W.msAdj }); }
  function say(pw, k) {
    const p = C.pp.scale(pw.p, k || 1), f = pw.f;
    if (f === 'tempo') return [p.me && '+' + p.me + ' s e vantaggio sul tempo', p.opp && '−' + p.opp + ' s all’avversario', p.frz && 'avversario bloccato ' + p.frz + ' s'].filter(Boolean).join(', ');
    if (f === 'bonus') return p.now ? 'conti ' + (Math.round(p.v * 10) / 10) + ' tentativi in meno' : 'se la trovi, conti ' + (Math.round(p.v * 10) / 10) + ' tentativi in meno';
    if (f === 'indizio') return 'ti svelo ' + p.lvl + ' letter' + (p.lvl > 1 ? 'e' : 'a') + ' al posto giusto';
    if (f === 'scudo') return p.blk ? 'all’avversario conta un tentativo in più' : 'il prossimo tentativo sbagliato non conta';
    if (f === 'doppio') return 'se la trovi al prossimo, conti ' + (Math.round((p.x - 1) * 10) / 10) + ' tentativi in meno';
    if (f === 'chance') return 'un tentativo extra che non conta';
    if (f === 'occhio') return 'vedi le lettere dell’avversario';
    if (f === 'sabot') return p.cut ? 'all’avversario conta un tentativo in più' : 'tastiera dell’avversario impazzita';
    return pw.desc;
  }
  function loop() {
    clearInterval(tm);
    if (W.mode === 'daily') return;
    tm = setInterval(() => {
      if (!W || W.res) return;
      const left = Math.max(0, W.t0 + LIMIT + (W.ext || 0) * 1000 - Date.now()), el = document.getElementById('wclock');
      if (W.pp && !W.pp.used) { C.pp.auto(W.pp); C.pp.tick(W.pp); }
      if (el) el.textContent = Math.floor(left / 60000) + ':' + String(Math.floor(left / 1000) % 60).padStart(2, '0');
      if (left <= 0) { if (!W.done) { W.done = true; W.win = false; W.ms = LIMIT; if (W.mode === 'online') C.send({ t: 'pg', row: W.rows.length, pat: '', done: true, win: false, ms: LIMIT }); } if (W.mode !== 'online' || !W.oppDone) { W.oppDone = true; if (W.mode === 'bot') W.oppMs = W.oppMs || LIMIT; } judge(); }
    }, 250);
  }
  function type(ch) {
    if (!W || W.done || W.anim || W.res) return;
    if (W.frz && Date.now() < W.frz) { A.toast('Sei congelato!'); return; }
    if (ch === 'del') W.cur = W.cur.slice(0, -1);
    else if (ch === 'ok') return submit();
    else if (W.cur.length < LEN && /^[a-z]$/.test(ch)) W.cur += ch;
    paintCur();
  }
  function paintCur() {
    const row = document.querySelector('.pf-row[data-r="' + W.rows.length + '"]'); if (!row) { A.render(); return; }
    row.querySelectorAll('.pf-t').forEach((t, i) => { const c = W.cur[i] || ''; if (t.textContent !== c.toUpperCase()) { t.textContent = c.toUpperCase(); t.classList.toggle('on', !!c); if (c) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); } } });
  }
  function submit() {
    const g = W.cur;
    if (g.length < LEN) { shake('Servono 5 lettere'); return; }
    if (!WG.has(g)) { shake('Non è nel dizionario'); return; }
    const pat = score(g, W.word);
    W.rows.push(g); W.pats.push(pat); W.cur = ''; W.revRow = W.rows.length - 1; W.anim = true;
    const win = pat === 'ggggg';
    if (W.pp) {
      if (win) { const v = C.pp.good(W.pp, 'me', 10); W.adj -= (v - 10) / 10; }
      else { const r = C.pp.bad(W.pp, 'me'); if (r.retry) { W.extra++; W.adj -= 1; A.toast('Seconda chance: tentativo gratis'); } else if (r.forgive || r.give) { W.adj -= (r.forgive || 0) * 0.8 + (r.give || 0); A.toast('Scudo: questo tentativo pesa meno'); } else if (r.penalty) W.adj += r.penalty; }
    }
    const out = W.rows.length >= ROWS + (W.extra || 0);
    if (win || out) { W.done = true; W.win = win; W.ms = Date.now() - W.t0; }
    if (W.mode === 'online') C.send({ t: 'pg', row: W.rows.length, pat, done: W.done, win: W.win, ms: W.ms, adj: Math.round(W.adj * 100) / 100, ma: W.msAdj, g: W.leak > 0 ? g : undefined });
    if (W.leak > 0) W.leak--;
    A.render();
    setTimeout(() => {
      if (!W) return; W.anim = false; W.revRow = -1;
      if (W.mode === 'daily' && W.done) dailyEnd();
      else if (W.done) judge();
    }, 1250);
  }
  function shake(msg) { const row = document.querySelector('.pf-row[data-r="' + W.rows.length + '"]'); if (row) { row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); } A.toast(msg); }
  function oppProgress(row, pat, done, win, ms, g) {
    if (pat) { W.oppRows.push(pat); W.oppWords.push(g || ''); }
    if (done) { W.oppDone = true; W.oppWin = !!win; W.oppMs = ms || 0; }
    const box = document.getElementById('wopp'); if (box) box.innerHTML = mini(W.oppRows);
    const st = document.getElementById('woppst'); if (st) st.textContent = oppStatus();
    if (W.done) judge();
  }
  const oppStatus = () => W.oppDone ? (W.oppWin ? 'Trovata in ' + W.oppRows.length : 'Non l’ha trovata') : W.oppRows.length + '/6 tentativi';
  function judge() {
    if (!W || W.res || !W.done || W.anim) return;
    if (!W.oppDone) { A.render(); return; }
    let res;
    if (W.win !== W.oppWin) res = W.win ? 'w' : 'l';
    else if (!W.win) res = 'd';
    else { const a = Math.round((W.rows.length + (W.adj || 0)) * 100), b = Math.round((W.oppRows.length + (W.oppAdj || 0)) * 100);
      if (a !== b) res = a < b ? 'w' : 'l';
      else { const ma = W.ms - (W.msAdj || 0), mb = W.oppMs - (W.oppMsAdj || 0); res = ma === mb ? 'd' : ma < mb ? 'w' : 'l'; } }
    clearInterval(tm);
    const r = C.settle('parola', res, W.opp.forza, 0.6, W.mode === 'online', 8);
    W.res = res; W.delta = r.delta; W.bonus = r.bonus; W.note = r.note;
    if (W.mode === 'online') C.close(false);
    A.render();
  }
  function dailyEnd() {
    const seen = A.me.seen || (A.me.seen = {});
    if (!seen.parola || seen.parola.d !== dayKey()) {
      seen.parola = { d: dayKey(), rows: W.rows, win: W.win };
      if (W.win) { const oc = 10 + (ROWS - W.rows.length) * 4; A.ledger('Parola del giorno', oc); W.note = '+' + oc + ' OC.'; }
      A.saveMe();
    }
    W.res = W.win ? 'w' : 'l'; A.render();
  }
  // il bot risolve davvero: sceglie parole coerenti con gli indizi ricevuti
  function botRun() {
    const lv = W.lvl, speed = { easy: [22000, 38000], mid: [14000, 26000], hard: [8000, 16000] }[lv], noise = { easy: 0.45, mid: 0.2, hard: 0 }[lv];
    let cand = WA.slice(), rows = 0; const word = W.word, game = W;
    const step = () => {
      if (W !== game || W.res || W.oppDone) return;
      let g;
      if (Math.random() < noise && rows < 3) { const all = Array.from(WG); g = all[Math.floor(Math.random() * all.length)]; }
      else g = cand[Math.floor(Math.random() * cand.length)] || word;
      if (W.lag > 0) { const d = W.lag; W.lag = 0; setTimeout(step, d * 1000); return; }
      const pat = score(g, word); rows++;
      cand = cand.filter((w) => score(g, w) === pat);
      const win = pat === 'ggggg', done = win || rows >= ROWS;
      if (W.pp && win) { const v = C.pp.good(W.pp, 'them', 10); W.oppAdj -= (v - 10) / 10; }
      if (W.pp && rows === 2 && !W.botPP) { W.botPP = true; C.pp.botTick(W.pp, W.opp.fac, W.opp.nick, true); }
      oppProgress(rows, pat, done, win, Date.now() - W.t0, g);
      if (!done) setTimeout(step, speed[0] + Math.random() * (speed[1] - speed[0]));
    };
    setTimeout(step, speed[0] * 0.8 + Math.random() * (speed[1] - speed[0]));
  }

  // ---------- viste ----------
  function keyState() { const st = {}; W.rows.forEach((g, r) => { if (r === W.revRow && W.anim) return; for (let i = 0; i < LEN; i++) { const c = g[i], p = W.pats[r][i]; if (p === 'g' || (p === 'y' && st[c] !== 'g') || (p === 'b' && !st[c])) st[c] = p; } }); return st; }
  function grid() {
    let h = '';
    for (let r = 0; r < ROWS + (W.extra || 0); r++) {
      const g = W.rows[r], pat = W.pats[r], isCur = r === W.rows.length && !W.done;
      h += '<div class="pf-row" data-r="' + r + '">';
      for (let i = 0; i < LEN; i++) {
        const c = g ? g[i] : isCur ? (W.cur[i] || '') : '', ghost = isCur && !c && W.hintPos && W.hintPos.includes(i) ? W.word[i] : '';
        h += '<div class="pf-t' + (pat ? ' ' + pat[i] : '') + (c ? ' on' : '') + (ghost ? ' ghost' : '') + (r === W.revRow ? ' rev' : '') + '" style="--i:' + i + '">' + esc((c || ghost).toUpperCase()) + '</div>';
      }
      h += '</div>';
    }
    return '<div class="pf-board">' + h + '</div>';
  }
  function mini(rows) { let h = ''; for (let r = 0; r < ROWS; r++) { h += '<div style="display:flex;gap:2px">'; for (let i = 0; i < LEN; i++) { const p = rows[r] ? rows[r][i] : '', w = W.peek && W.oppWords && W.oppWords[r] ? W.oppWords[r] : '', show = w && (W.peek >= 2 || i < 2); h += '<span class="pf-mini ' + p + (show ? ' lt' : '') + '">' + (show ? w[i].toUpperCase() : '') + '</span>'; } h += '</div>'; } return '<div style="display:flex;flex-direction:column;gap:2px">' + h + '</div>'; }
  function keyboard() {
    const scr = W.kbScr && Date.now() < W.kbScr, sh = (s) => s.split('').sort(() => Math.random() - 0.5).join('');
    const st = keyState(), rows = scr ? [sh('qwertyuiop'), sh('asdfghjkl'), '<' + sh('zxcvbnm') + '>'] : ['qwertyuiop', 'asdfghjkl', '<zxcvbnm>'], dead = new Set(['j', 'k', 'w', 'x', 'y']);
    return '<div class="pf-kb">' + rows.map((r) => '<div>' + r.split('').map((c) => c === '<' ? '<button class="pf-k wide" data-act="wk" data-v="ok">Invio</button>' : c === '>' ? '<button class="pf-k wide" data-act="wk" data-v="del" aria-label="Cancella">⌫</button>' : '<button class="pf-k ' + (st[c] || '') + (dead.has(c) ? ' dead' : '') + '" data-act="wk" data-v="' + c + '">' + c.toUpperCase() + '</button>').join('') + '</div>').join('') + '</div>';
  }
  function vGame() {
    if (!W) return vMode();
    if (W.phase === 'wait') return '<div class="stack fade"><p class="lbl acc">Parola · online</p><h1 class="h-l">Giro le palette…</h1><button class="ghost" data-act="wleave">Annulla</button></div>';
    const daily = W.mode === 'daily';
    const top = daily ? '<div class="row"><div><p class="lbl acc" style="margin:0">Parola del giorno</p><p class="muted" style="margin:4px 0 0">Uguale per tutti, cambia a mezzanotte.</p></div></div>' :
      '<div class="row" style="align-items:center"><div class="row" style="gap:10px;justify-content:flex-start">' + A.av(A.me.av, A.me.fac, 40, A.me.frame) + '<b style="font:400 18px/1 var(--D);text-transform:uppercase">Tu</b></div><div style="text-align:center"><b id="wclock" style="font:400 30px/1 var(--D)">3:00</b><div class="lbl" style="font-size:11px">' + (W.mode === 'online' ? 'Classificata' : 'Bot ' + C.LEVELS[W.lvl].toLowerCase()) + '</div></div><div class="row" style="gap:10px"><div style="text-align:right"><b style="font:400 18px/1 var(--D);text-transform:uppercase">' + esc(W.opp.nick) + '</b><div id="woppst" class="muted" style="font-size:12px">' + oppStatus() + '</div></div><div id="wopp">' + mini(W.oppRows) + '</div></div></div>';
    const endTxt = W.res ? (daily ? '<div class="stack" style="--g:10px;border-top:1px solid var(--hl2);padding-top:16px"><p class="lbl acc" style="margin:0">Parola del giorno</p><h2 class="h-l">' + (W.win ? 'Trovata in ' + W.rows.length : 'Era ' + W.word.toUpperCase()) + '</h2>' + (W.note ? '<p class="muted" style="margin:0">' + esc(W.note) + '</p>' : '') + '<p class="muted" style="margin:0">Torna domani per la prossima. Intanto sfida qualcuno a duello.</p><button class="ghost" data-act="wleave">Indietro</button></div>' :
      C.endBlock({ res: W.res, kicker: 'Parola: ' + W.word.toUpperCase(), score: (W.win ? W.rows.length : '✕') + ' – ' + (W.oppWin ? W.oppRows.length : '✕'), delta: W.delta, bonus: W.bonus, note: 'Tentativi: tu ' + (W.win ? W.rows.length : 'nessuna soluzione') + ', ' + W.opp.nick + ' ' + (W.oppWin ? W.oppRows.length : 'nessuna soluzione') + '. ' + (W.note || ''), again: 'wagain', back: 'wleave' })) :
      W.done ? '<div class="tint"><b class="acc">' + (W.win ? 'Trovata in ' + W.rows.length + '.' : 'Tentativi finiti.') + '</b> <span class="muted">Aspetto ' + esc(W.opp.nick) + '…</span></div>' : '';
    return '<div class="stack fade" style="--g:16px">' + top + grid() + endTxt + (!W.done && !W.res ? (W.pp ? C.pp.btn(W.pp) : '') + keyboard() : '') + (!W.res && !daily ? '<button class="ghost" data-act="wleave">' + (W.mode === 'online' ? 'Arrenditi' : 'Esci') + '</button>' : '') + '</div>';
  }
  function vMode() {
    const d = A.me.seen?.parola, doneToday = d && d.d === dayKey();
    const daily = '<section class="stack" style="--g:10px"><p class="lbl">Parola del giorno · da solo</p>' + (doneToday ? '<div class="tint"><b class="acc">' + (d.win ? 'Fatta in ' + d.rows.length + ' tentativi.' : 'Oggi non è andata.') + '</b> <span class="muted">La prossima arriva a mezzanotte.</span></div>' : '<button class="ghost" data-act="wdaily">Gioca la parola di oggi</button>') + '</section>';
    return C.modeView({ key: 'parola', kicker: 'Parole · 1v1', title: 'Parola', desc: 'Una parola italiana di 5 lettere, 6 tentativi, 3 minuti. Tu e l’avversario cercate la stessa parola nello stesso momento e vedete i colori dell’altro, mai le lettere. Vince chi la trova in meno tentativi; a parità, chi è più veloce.', n: 1, lvl: ui.lvl, actL: 'wlvl', actBot: 'wbot', actSeek: 'wseek', hero: heroBoard(), extra: daily });
  }
  function heroBoard() { const demo = [['calma', 'bgbbg'], ['palla', 'ggbbg'], ['parco', 'ggggg']]; return '<div class="pf-board" style="max-width:250px;pointer-events:none">' + demo.map(([w, p]) => '<div class="pf-row">' + w.split('').map((c, i) => '<div class="pf-t on ' + p[i] + '">' + c.toUpperCase() + '</div>').join('') + '</div>').join('') + '</div>'; }

  // ---------- online ----------
  function onFound(m) {
    const oppId = Object.keys(m.players).find((id) => id !== m.myId), opp = m.players[oppId];
    W = { mode: 'online', phase: 'wait', opp }; location.hash = '#parola'; A.render();
    C.open(m, {
      start: () => ({ w: Math.floor(Math.random() * WA.length) }),
      onStart: (d) => { if (!W || W.phase !== 'wait') return; start({ mode: 'online', opp, word: WA[Math.abs(Math.floor(+d.w)) % WA.length] }); },
      onMsg: (peer, d) => {
        if (!W || W.res || W.mode !== 'online') return;
        if (d.t === 'pp') { C.pp.incoming(W.pp, d, W.opp.nick); A.render(); return; }
        if (d.t === 'ppnull') { C.pp.nulled(W.pp); return; }
        if (d.t === 'pa') { W.oppAdj = Math.max(-6, Math.min(6, +d.adj || 0)); W.oppMsAdj = Math.max(-60000, Math.min(60000, +d.ma || 0)); return; }
        if (d.t !== 'pg') return;
        if (d.adj != null) W.oppAdj = Math.max(-6, Math.min(6, +d.adj || 0)); if (d.ma != null) W.oppMsAdj = Math.max(-60000, Math.min(60000, +d.ma || 0));
        const pat = /^[gyb]{5}$/.test(d.pat || '') ? d.pat : ''; if (!pat && !d.done) return; oppProgress(+d.row, pat, !!d.done, !!d.win && pat === 'ggggg', Math.max(0, Math.min(LIMIT + 60000, +d.ms || LIMIT)), typeof d.g === 'string' && /^[a-z]{5}$/.test(d.g) ? d.g : ''); },
      onLeft: () => { if (!W || W.res) return; clearInterval(tm); const r = C.settle('parola', 'w', W.opp.forza, 0.6, true, 8); W.res = 'w'; W.delta = r.delta; W.bonus = r.bonus; W.note = 'L’avversario ha lasciato la partita.'; W.oppDone = true; C.close(false); A.render(); },
      onFail: () => { W = null; A.render(); },
    });
  }

  // ---------- registrazione ----------
  G.views.parola = vGame;
  G.busy.push(() => !!W && !W.res && W.phase !== 'wait');
  G.playing.push(() => !!W && W.mode === 'online' && !W.res);
  G.routes.push((h) => { if (h !== 'parola' && W) { if (W.mode === 'online') { if (!W.res && W.phase !== 'wait') C.settle('parola', 'l', W.opp.forza, 0.6, true); C.close(!W.res); } clearInterval(tm); W = null; } });
  G.keys.push((e) => { if (!W || W.res || A.S.view !== 'parola' || e.ctrlKey || e.metaKey || e.altKey) return; if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; const k = e.key.toLowerCase(); if (k === 'enter') { e.preventDefault(); type('ok'); } else if (k === 'backspace') { e.preventDefault(); type('del'); } else if (/^[a-z]$/.test(k)) type(k); });
  G.acts.wk = (v) => type(v);
  G.acts.wlvl = (v) => { ui.lvl = v; A.render(); };
  G.acts.wbot = () => start({ mode: 'bot', lvl: ui.lvl, opp: C.bot(3), word: WA[Math.floor(Math.random() * WA.length)] });
  G.acts.wseek = () => C.seek('parola', 1, onFound);
  G.acts.wdaily = () => start({ mode: 'daily', opp: { nick: '', forza: 99 }, word: dailyWord() });
  G.acts.wagain = () => { if (!W) return; const online = W.mode === 'online'; W = null; if (online) { A.render(); C.seek('parola', 1, onFound); } else G.acts.wbot(); };
  G.acts.wleave = () => { if (W && W.mode === 'online') { if (!W.res && W.phase !== 'wait') C.settle('parola', 'l', W.opp.forza, 0.6, true); C.close(true); } clearInterval(tm); W = null; A.render(); };
  G.hub.push({ href: '#parola', t: 'Parola', h: '1v1 · parola del giorno' });
  G.boardTabs.push(['parola', 'Parola']);
});
