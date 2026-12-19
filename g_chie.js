// OUTPLAY · Chi è? La carriera esce un trasferimento alla volta: indovina il calciatore. Da 1v1 a 4v4
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc, FB = C.fb;
  const ROUNDS = 5, STEP = 3500, TAIL = 6000;
  let Z = null, ui = { n: 1, lvl: 'mid' }, tm = 0;
  const POOL = FB.P.filter((p) => new Set(p.cl).size >= 3).map((p) => p.i);
  function clues(p) { const out = []; p.cl.forEach((c) => { if (out[out.length - 1] !== c) out.push(c); }); return out.slice(0, 8).map((c) => ({ t: 'c', v: c })).concat([{ t: 'n', v: p.nat }]); }
  const ptsAt = (k) => Math.max(30, 100 - 12 * k);

  function build(seed) { const r = C.rng(seed), pool = POOL.slice(), out = []; while (out.length < ROUNDS && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out; }
  function start(o) {
    Z = Object.assign({ r: -1, score: {}, res: null, inp: '' }, o);
    Z.list = build(Z.seed);
    Object.keys(Z.players).forEach((id) => { Z.score[id] = 0; });
    Z.ppLag = 0; Z.extra = 0; Z.lagB = 0; Z.dumb = 0; Z.retry = null; Z.carry = 0;
    ppInit();
    location.hash = '#chie'; nextRound();
  }
  function ppInit() {
    const mine = Z.players[Z.myId].team, opps = Object.values(Z.players).filter((p) => p.team !== mine), mates = Object.entries(Z.players).filter(([id, p]) => p.team === mine && id !== Z.myId).map(([, p]) => p);
    Z.pp = C.pp.ctx({
      key: 'chie', online: Z.mode === 'online', me: { fac: A.me.fac, nick: A.me.nick }, opps, mates,
      phase: () => (Z.r + (Z.got && Z.got[Z.myId] != null ? 1 : 0)) / ROUNDS,
      behind: () => teamScore(mine) < teamScore(mine === 'a' ? 'b' : 'a'),
      can: () => !Z.res && !Z.reveal && Z.got[Z.myId] == null,
      say: (pw, k) => say(pw, k),
      hook: {
        time(who, s, rep) { if (who === 'me') { Z.ppLag += s; Z.end += s * 1000; if (rep > 1) Z.carry = s; } else Z.lagB += Math.max(0, -s); },
        freeze(who, s) { if (who === 'me') { Z.lock = Math.max(Z.lock, Date.now() + s * 1000); A.render(); setTimeout(() => Z && A.render(), s * 1000 + 50); } else Z.lagB += s; },
        hint(lvl) { Z.extra += lvl; if (lvl >= 3) Z.initial = true; A.render(); },
        peek(lvl) { Z.extra += lvl >= 2 ? 2 : 1; A.render(); },
        scramble(who) { if (who === 'me') { Z.inp = ''; Z.scr = Z.r; A.render(); } else Z.dumb += 0.25; },
        glitch(who, s) { if (who !== 'me') Z.lagB += s; },
        now(who, f) { const v = Math.round(100 * f); if (who === 'me') { Z.score[Z.myId] += v; if (Z.mode === 'online') C.send({ t: 'cb', v }); } else { const b = Object.keys(Z.players).find((id) => Z.players[id].bot && Z.players[id].team !== mine); if (b) Z.score[b] += v; } A.render(); },
        undo() { Z.retry = { keep: 1 }; },
      },
    });
    C.pp.use(Z.pp);
  }
  function say(pw, k) {
    const p = C.pp.scale(pw.p, k || 1), f = pw.f;
    if (f === 'tempo') return [p.me && 'i punti scendono ' + p.me + ' s più tardi', p.opp && 'avversari rallentati', p.frz && 'avversari bloccati ' + p.frz + ' s'].filter(Boolean).join(', ');
    if (f === 'bonus') return p.now ? '+' + Math.round(100 * p.v) + ' punti subito' : '+' + Math.round(100 * p.v) + '% sul prossimo indovinato' + (p.rep > 1 ? ' (×' + p.rep + ')' : '');
    if (f === 'indizio') return 'vedi ' + p.lvl + ' tassell' + (p.lvl > 1 ? 'i' : 'o') + ' di carriera in più' + (p.lvl >= 3 ? ' e l’iniziale' : '');
    if (f === 'scudo') return p.blk ? 'il prossimo punto avversario vale ' + Math.round(100 * (1 - p.blk)) + '%' : 'un tentativo sbagliato senza blocco';
    if (f === 'doppio') return 'il prossimo calciatore vale ×' + p.x;
    if (f === 'chance') return 'sbagli? riprovi subito, senza blocco';
    if (f === 'occhio') return 'vedi in anticipo un pezzo di carriera';
    if (f === 'sabot') return p.cut ? 'il prossimo punto avversario vale ' + Math.round(100 * (1 - p.cut)) + '%' : 'avversari confusi e rallentati';
    return pw.desc;
  }
  function nextRound() {
    Z.r++;
    if (Z.r >= ROUNDS) { finish(); return; }
    const p = FB.P[Z.list[Z.r]];
    Z.cl = clues(p); Z.shown = 1; Z.t0 = Date.now(); Z.got = {}; Z.lock = 0; Z.reveal = false; Z.inp = ''; Z.wrong = '';
    Z.ppLag = Z.carry || 0; Z.carry = 0; Z.extra = 0; Z.initial = false; Z.scr = -1; Z.retry = null;
    if (Z.pp && Z.mode === 'bot' && Z.r >= 1) { const foe = Object.values(Z.players).find((q) => q.bot && q.team !== Z.players[Z.myId].team); if (foe) setTimeout(() => Z && !Z.res && C.pp.botTick(Z.pp, foe.fac, foe.nick), 2000 + Math.random() * 4000); }
    Z.end = Z.t0 + STEP * (Z.cl.length - 1) + TAIL;
    if (Z.mode === 'bot') scheduleBots();
    A.render(); loop();
  }
  function loop() {
    clearInterval(tm);
    tm = setInterval(() => {
      if (!Z || Z.res || Z.reveal) return;
      const now = Date.now(), want = Math.min(Z.cl.length, 1 + Math.floor((now - Z.t0) / STEP));
      const bar = document.getElementById('zbar'); if (bar) bar.style.width = Math.max(0, (Z.end - now) / (Z.end - Z.t0) * 100) + '%';
      const pt = document.getElementById('zpts'); if (pt) pt.textContent = Z.got[Z.myId] != null ? 'Preso: +' + Z.got[Z.myId] : 'Vale ' + ptsAt(myStep()) + ' punti';
      if (Z.pp && !Z.pp.used) { C.pp.auto(Z.pp); C.pp.tick(Z.pp); }
      if (want > Z.shown) { Z.shown = want; A.render(); }
      if (now >= Z.end || allIn()) endRound();
    }, 150);
  }
  const allIn = () => Object.keys(Z.players).every((id) => Z.got[id] != null);
  function endRound() {
    if (Z.reveal) return;
    Z.reveal = true; clearInterval(tm);
    Object.keys(Z.players).forEach((id) => { if (Z.got[id] == null) Z.got[id] = 0; });
    A.render();
    setTimeout(() => { if (Z && !Z.res) nextRound(); }, 2600);
  }
  const myStep = () => Math.min(Z.shown - 1, Math.max(0, Math.floor((Date.now() - Z.t0 - (Z.ppLag || 0) * 1000) / STEP)));
  function guess(pid) {
    if (!Z || Z.reveal || Z.got[Z.myId] != null) return;
    if (Date.now() < Z.lock) { A.toast('Aspetta un attimo'); return; }
    const ok = pid === Z.list[Z.r];
    if (!ok) {
      Z.wrong = FB.P[pid].n; Z.inp = '';
      const r = Z.pp ? (Z.retry ? { retry: true, keep: Z.retry.keep } : C.pp.bad(Z.pp, 'me')) : {};
      if (r.retry) { Z.retry = { keep: r.keep }; A.toast('Seconda chance: riprova subito'); }
      else if (r.forgive) { if (r.give) Z.pp.M.me.goods.push({ add: r.give }); A.toast('Scudo: nessun blocco'); }
      else { Z.lock = Date.now() + 2500; if (r.penalty) { const v = Math.round(100 * r.penalty); Z.score[Z.myId] -= v; if (Z.mode === 'online') C.send({ t: 'cb', v: -v }); } }
      A.render(); return;
    }
    let pts = ptsAt(myStep());
    if (Z.pp) { pts = C.pp.good(Z.pp, 'me', pts, myStep() <= 2); if (Z.retry) { pts = Math.round(pts * Math.min(1.3, Z.retry.keep)); Z.retry = null; } }
    Z.got[Z.myId] = pts; Z.score[Z.myId] += pts; Z.inp = '';
    if (Z.mode === 'online') C.send({ t: 'ca', r: Z.r, p: pts });
    A.render();
    if (allIn()) endRound();
  }
  function scheduleBots() {
    const lv = Z.lvl, r = Z.r;
    Object.entries(Z.players).forEach(([id, p]) => {
      if (!p.bot) return;
      const prob = { easy: 0.5, mid: 0.7, hard: 0.88 }[lv], at = { easy: [3, 6], mid: [2, 4], hard: [1, 3] }[lv];
      if (Math.random() > prob) return;
      const k = Math.min(Z.cl.length - 1, at[0] + Math.floor(Math.random() * (at[1] - at[0] + 1)));
      const foe = p.team !== Z.players[Z.myId].team;
      if (foe && Math.random() < (Z.dumb || 0)) return;
      const go = () => { if (!Z || Z.r !== r || Z.reveal || Z.got[id] != null) return; if (foe && Z.lagB > 0) { const d = Z.lagB; Z.lagB = 0; setTimeout(go, d * 1000); return; } const kk = Math.min(Z.cl.length - 1, Math.floor((Date.now() - Z.t0) / STEP)); let pts = ptsAt(kk); if (foe && Z.pp) pts = C.pp.good(Z.pp, 'them', pts); Z.got[id] = pts; Z.score[id] += pts; if (allIn()) endRound(); else A.render(); };
      setTimeout(go, k * STEP + 600 + Math.random() * 2200);
    });
  }
  const teamScore = (t) => Object.entries(Z.players).filter(([, p]) => p.team === t).reduce((s, [id]) => s + Z.score[id], 0);
  function finish(note) {
    if (!Z || Z.res) return;
    clearInterval(tm);
    const mine = Z.players[Z.myId].team, a = teamScore(mine), b = teamScore(mine === 'a' ? 'b' : 'a');
    const res = a > b ? 'w' : a < b ? 'l' : 'd';
    const opp = Object.values(Z.players).filter((p) => p.team !== mine), oppF = opp.reduce((s, p) => s + (p.forza || 99), 0) / Math.max(1, opp.length);
    const r = C.settle('chie', res, oppF, 0.8, Z.mode === 'online', 6);
    Z.res = res; Z.delta = r.delta; Z.bonus = r.bonus; Z.note = note || r.note; Z.final = a + ' – ' + b;
    if (Z.mode === 'online') C.close(false);
    A.render();
  }

  // ---------- viste ----------
  function strip() {
    const mine = Z.players[Z.myId].team, side = (t) => Object.entries(Z.players).filter(([, p]) => p.team === t).map(([id, p]) => '<div style="display:flex;flex-direction:column;align-items:center;gap:3px;width:46px"><div style="position:relative">' + A.av(p.av, p.fac, 38, p.frame) + (Z.got[id] > 0 ? '<span class="zc-ok">✓</span>' : '') + '</div><span style="font-size:11px;max-width:46px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (id === Z.myId ? 'Tu' : esc(p.nick)) + '</span></div>').join('');
    return '<div class="row" style="align-items:flex-start"><div style="display:flex;gap:4px">' + side(mine) + '</div><b style="font:400 34px/1 var(--D);padding-top:4px">' + teamScore(mine) + '<span style="color:#555"> – </span>' + teamScore(mine === 'a' ? 'b' : 'a') + '</b><div style="display:flex;gap:4px;flex-direction:row-reverse">' + side(mine === 'a' ? 'b' : 'a') + '</div></div>';
  }
  function card(c, i, last) {
    const isN = c.t === 'n';
    return '<div class="zc-card' + (last ? ' new' : '') + '" style="--i:' + i + '"><span class="zc-yr">' + (isN ? 'NAZ' : String(i + 1).padStart(2, '0')) + '</span>' + (isN ? FB.flag(c.v, 30) : FB.crest(c.v, 26)) + '<b>' + esc(isN ? FB.NATS[c.v] || c.v : c.v) + '</b>' + (isN ? '<small>Nazionalità</small>' : '') + '</div>';
  }
  function vGame() {
    if (!Z) return C.modeView({ key: 'chie', kicker: 'Calcio · da 1v1 a 4v4', title: 'Chi è?', desc: 'La carriera di un calciatore esce un trasferimento alla volta, come in un tabellone di mercato. Prima indovini, più punti fai (da 100 a 30). Un errore ti blocca per 2,5 secondi. 5 calciatori a partita.', sizes: [1, 2, 3, 4], n: ui.n, lvl: ui.lvl, actN: 'zn', actL: 'zlvl', actBot: 'zbot', actSeek: 'zseek', hero: hero() });
    if (Z.phase === 'wait') return '<div class="stack fade"><p class="lbl acc">Chi è? · online</p><h1 class="h-l">Apro il mercato…</h1><p class="sub">Aspetto che tutti siano nella stanza.</p><button class="ghost" data-act="zleave">Annulla</button></div>';
    if (Z.res) return '<div class="stack fade">' + strip() + C.endBlock({ res: Z.res, kicker: 'Chi è? · ' + (Z.mode === 'online' ? 'classificata' : 'bot'), score: Z.final, delta: Z.delta, bonus: Z.bonus, note: Z.note, again: 'zagain', back: 'zleave' }) + '<section class="stack" style="--g:6px"><p class="lbl">I calciatori</p>' + Z.list.map((pid, i) => '<div class="row rule" style="padding:8px 0"><span>' + (i + 1) + '. ' + esc(FB.P[pid].n) + '</span><span class="muted">' + esc(FB.NATS[FB.P[pid].nat] || '') + '</span></div>').join('') + '</section></div>';
    const p = FB.P[Z.list[Z.r]], got = Z.got[Z.myId] != null, locked = Date.now() < Z.lock;
    return '<div class="stack fade" style="--g:14px">' + strip() +
      '<div class="zc-stage"><div class="row" style="align-items:flex-start"><div><p class="lbl acc" style="margin:0">Calciatore ' + (Z.r + 1) + ' di ' + ROUNDS + '</p><h1 class="h-m" style="font-size:40px;margin-top:6px">' + (Z.reveal ? esc(p.n) : 'Chi è?') + '</h1><p id="zpts" class="muted" style="margin:4px 0 0">' + (got ? 'Preso: +' + Z.got[Z.myId] : 'Vale ' + ptsAt(Z.shown - 1) + ' punti') + '</p></div>' + silhouette(p) + '</div>' +
      '<div class="zc-line' + (Z.scr === Z.r ? ' pp-scr' : '') + '">' + Z.cl.slice(0, Z.reveal ? Z.cl.length : Math.min(Z.cl.length, Z.shown + (Z.extra || 0))).map((c, i, arr) => card(c, i, !Z.reveal && i === arr.length - 1)).join('') + '</div>' +
      (Z.initial && !Z.reveal ? '<p class="an-hint" style="display:inline-block;margin:10px 0 0">' + esc(p.n.split(' ').slice(-1)[0][0].toUpperCase()) + '…</p>' : '') +
      '<div style="height:3px;background:#1E1E1E;margin-top:12px"><div id="zbar" style="height:3px;background:var(--f);width:100%"></div></div></div>' +
      (Z.reveal ? '<p class="muted" style="margin:0">' + (Z.got[Z.myId] > 0 ? 'Preso.' : 'Era ' + esc(p.n) + '.') + ' Prossimo calciatore…</p>' :
        got ? '<div class="tint"><b class="acc">Giusto: +' + Z.got[Z.myId] + '.</b> <span class="muted">Aspetto gli altri.</span></div>' :
        '<form id="zform" class="stack" style="--g:8px" autocomplete="off"><div class="row" style="gap:8px"><input id="zin" class="in1" data-gin="zin" value="' + esc(Z.inp) + '" placeholder="' + (locked ? 'Errore: aspetta…' : 'Scrivi il calciatore') + '" spellcheck="false"><button class="btn c" style="width:auto;padding:0 18px"><span>Ok</span></button></div>' + (Z.wrong ? '<p class="muted" style="margin:0;color:#E5484D">' + esc(Z.wrong) + ': no.</p>' : '') + '<div id="zsug"></div></form>') +
      (Z.pp && !Z.reveal ? C.pp.btn(Z.pp) : '') +
      '<button class="ghost" data-act="zleave">' + (Z.mode === 'online' ? 'Arrenditi' : 'Esci') + '</button></div>';
  }
  function silhouette(p) {
    const a = Z.reveal ? (A.randomAvatar && null) : null;
    return '<div class="zc-sil' + (Z.reveal ? ' on' : '') + '"><svg viewBox="0 0 80 90" width="80" height="90" aria-hidden="true"><defs><radialGradient id="zsg" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="var(--f)" stop-opacity=".5"/><stop offset="1" stop-color="var(--f)" stop-opacity="0"/></radialGradient></defs><rect width="80" height="90" fill="url(#zsg)"/><path d="M10 90 C12 70 24 62 40 62 C56 62 68 70 70 90 Z" fill="#0B0B0B"/><ellipse cx="40" cy="38" rx="15" ry="18" fill="#0B0B0B"/><text x="40" y="47" text-anchor="middle" font-family="Anton" font-size="24" fill="var(--ft)">' + (Z.reveal ? esc(p.n.split(' ').map((w) => w[0]).join('').slice(0, 2)) : '?') + '</text></svg></div>';
  }
  function hero() {
    const demo = [{ t: 'c', v: 'Brescia' }, { t: 'c', v: 'Inter' }, { t: 'c', v: 'Reggina' }, { t: 'c', v: 'Milan' }];
    return '<div class="zc-stage" style="pointer-events:none"><div class="zc-line">' + demo.map((c, i) => card(c, i, false)).join('') + '<div class="zc-card" style="opacity:.35"><span class="zc-yr">05</span><b>?</b></div></div></div>';
  }
  function after() { const i = document.getElementById('zin'); if (!i) return; if (Z && Z.inp) G.inputs.zin({ target: i }); if (document.activeElement !== i && !('ontouchstart' in window)) { i.focus({ preventScroll: true }); i.setSelectionRange(i.value.length, i.value.length); } }

  // ---------- avvio ----------
  function botGame() {
    const n = ui.n, players = { me: Object.assign(C.meInfo(), { team: 'a' }) };
    for (let i = 1; i < n; i++) players['ba' + i] = Object.assign(C.bot(i, A.me.fac), { team: 'a' });
    for (let i = 0; i < n; i++) players['bb' + i] = Object.assign(C.bot(i + 4, ['#6C727F', '#A17655', '#2551B3', '#B22D5B'][Math.floor(Math.random() * 4)]), { team: 'b' });
    const fb = players.bb0.fac; for (let i = 1; i < n; i++) players['bb' + i].fac = fb;
    start({ mode: 'bot', lvl: ui.lvl, players, myId: 'me', seed: Math.floor(Math.random() * 1e9), n });
  }
  function onFound(m) {
    Z = { mode: 'online', phase: 'wait', players: m.players, myId: m.myId, n: ui.n };
    location.hash = '#chie'; A.render();
    C.open(m, {
      start: () => ({ seed: Math.floor(Math.random() * 1e9) }),
      onStart: (d) => { if (!Z || Z.phase !== 'wait') return; start({ mode: 'online', phase: 'play', players: m.players, myId: m.myId, seed: +d.seed, n: Z.n }); },
      onMsg: (peer, d) => {
        if (!Z || Z.res || !Z.players[peer]) return;
        const foeP = Z.players[peer].team !== Z.players[Z.myId].team;
        if (d.t === 'pp') { if (foeP) C.pp.incoming(Z.pp, d, Z.players[peer].nick); A.render(); return; }
        if (d.t === 'ppnull') { if (foeP) C.pp.nulled(Z.pp); return; }
        if (d.t === 'cb') { Z.score[peer] += Math.max(-150, Math.min(150, +d.v || 0)); A.render(); return; }
        if (d.t !== 'ca') return;
        if (d.r !== Z.r || Z.got[peer] != null || Z.reveal) return;
        const pts = Math.max(-150, Math.min(400, +d.p || 0)); Z.got[peer] = pts; Z.score[peer] += pts;
        if (allIn()) endRound(); else A.render();
      },
      onLeft: (peer) => { if (!Z || Z.res) return; if (Z.got) { if (Z.got[peer] == null) Z.got[peer] = 0; } const mine = Z.players[Z.myId].team; const left = Z.players[peer]; delete Z.players[peer]; if (left && left.team !== mine && !Object.values(Z.players).some((p) => p.team !== mine)) finish('Gli avversari hanno lasciato la partita.'); else A.render(); },
      onFail: () => { Z = null; A.render(); },
    });
  }

  // ---------- registrazione ----------
  G.views.chie = vGame;
  G.afters.chie = after;
  G.busy.push(() => !!Z && !Z.res && Z.phase !== 'wait');
  G.playing.push(() => !!Z && Z.mode === 'online' && !Z.res);
  G.routes.push((h) => { if (h !== 'chie' && Z) { if (Z.mode === 'online') { if (!Z.res && Z.phase !== 'wait') C.settle('chie', 'l', 99, 0.8, true); C.close(!Z.res); } clearInterval(tm); Z = null; } });
  G.acts.zn = (v) => { ui.n = +v; A.render(); };
  G.acts.zlvl = (v) => { ui.lvl = v; A.render(); };
  G.acts.zbot = botGame;
  G.acts.zseek = () => C.seek('chie', ui.n, onFound);
  G.acts.zsug = (v) => guess(+v);
  G.acts.zagain = () => { if (!Z) return; const online = Z.mode === 'online'; Z = null; if (online) { A.render(); C.seek('chie', ui.n, onFound); } else botGame(); };
  G.acts.zleave = () => { if (Z && Z.mode === 'online') { if (!Z.res && Z.phase !== 'wait') C.settle('chie', 'l', 99, 0.8, true); C.close(true); } clearInterval(tm); Z = null; A.render(); };
  G.inputs.zin = (e) => { if (!Z) return; Z.inp = e.target.value; const box = document.getElementById('zsug'); if (!box) return; box.innerHTML = FB.suggest(e.target.value).map((p) => '<button type="button" class="tk-s" data-act="zsug" data-v="' + p.i + '">' + esc(p.n) + '<small>' + esc(FB.NATS[p.nat] || p.nat) + '</small></button>').join(''); };
  G.submits.zform = () => { if (!Z) return; const txt = document.getElementById('zin').value, p = FB.findPlayer(txt); if (p) { guess(p.i); return; } const s = FB.suggest(txt); if (s.length === 1) { guess(s[0].i); return; } A.toast(s.length ? 'Scegli il nome dalla lista' : 'Calciatore non in archivio'); };
  G.hub.push({ href: '#chie', t: 'Chi è?', h: 'da 1v1 a 4v4 · calcio' });
  G.boardTabs.push(['chie', 'Chi è?']);
});
