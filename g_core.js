// OUTPLAY · motore comune dei giochi: abbinamento online (1v1 fino a 4v4), bot, schermate condivise
window.OPG = { mods: [], reg(f) { this.mods.push(f); } };
window.OP_GAMES = function (A) {
  const G = { views: {}, acts: {}, afters: {}, routes: [], busy: [], peers: [], submits: {}, inputs: {}, keys: [], boardTabs: [], hub: [], playing: [] };
  const { esc, fmt, clamp } = A;
  const $ = (s) => document.querySelector(s);

  // ---------- utilità ----------
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const hashN = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const tween = (ms, fn, ease) => new Promise((res) => { const t0 = performance.now(); const e = ease || ((t) => 1 - Math.pow(1 - t, 3)); const step = (now) => { const t = Math.min(1, (now - t0) / ms); fn(e(t), t); if (t < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
  const BOTN = ['Rex', 'Nova', 'Vega', 'Orso', 'Lince', 'Kobra', 'Falco', 'Zara', 'Ombra', 'Nero', 'Ruggine', 'Lama'];
  const LEVELS = { easy: 'Facile', mid: 'Medio', hard: 'Difficile' };
  const BOTFAC = ['#6C727F', '#A17655', '#2E3941', '#5D6A40', '#844069', '#273EA1'];
  function bot(i, fac) { return { nick: BOTN[(i + Math.floor(Math.random() * BOTN.length)) % BOTN.length], fac: fac || BOTFAC[i % BOTFAC.length], forza: 99, av: A.randomAvatar(), bot: true }; }
  const meInfo = () => ({ nick: A.me.nick, fac: A.me.fac, forza: A.me.forza, av: A.me.av, frame: A.me.frame });
  function ensure(k) { const g = A.me.games; if (!g[k]) g[k] = { f: 0, w: 0, l: 0, d: 0, s: 0, best: 0, bonus: 0 }; return g[k]; }

  // ---------- ricerca e stanze online ----------
  const MM = { seek: null, cur: null, stk: 0, pot: null };
  const STAKES = [0, 50, 100, 250, 500];
  function presence() { return { gs: MM.seek ? { g: MM.seek.g, n: MM.seek.n, at: MM.seek.at, lvl: MM.seek.lvl || 1, st: MM.seek.st || 0 } : null }; }
  function seek(g, n, onFound, lvl) {
    if (!A.room) { A.toast('Online non disponibile in questa vista'); return; }
    if (MM.stk > A.wallet.oc) { A.toast('Non hai abbastanza OC per questa posta'); return; }
    MM.seek = { g, n, at: Date.now(), onFound, lvl, st: MM.stk }; A.setPresence(); A.render(); setTimeout(tryPair, 500);
  }
  // ---------- posta in OC ----------
  function payStake(key, st) { if (!st) { MM.pot = null; return; } A.ledger('Posta · ' + key, -st); A.saveMe(); MM.pot = { key, st }; }
  function refundStake() { const p = MM.pot; if (!p) return; A.ledger('Posta restituita', p.st); A.saveMe(); MM.pot = null; }
  function settleStake(key, res) {
    const p = MM.pot; if (!p || p.key !== key) return '';
    MM.pot = null;
    if (res === 'w') { A.ledger('Posta vinta · ' + key, p.st * 2); A.saveMe(); return ' Posta: +' + p.st * 2 + ' OC.'; }
    if (res === 'd') { A.ledger('Posta restituita · ' + key, p.st); A.saveMe(); return ' Posta restituita.'; }
    return ' Posta persa: −' + p.st + ' OC.';
  }
  window.OP_STAKE = { get: () => MM.stk, set: (v) => { MM.stk = +v || 0; }, pay: payStake, refund: refundStake, settle: settleStake, list: STAKES };
  function stopSeek() { MM.seek = null; A.setPresence(); }
  function tryPair() {
    const s = MM.seek; if (!s || !A.room) return;
    const seekers = A.room.peers().filter((p) => p.kind === 'viewer' && (!p.isMe || p.sameTab) && p.presence?.gs && p.presence.gs.g === s.g && p.presence.gs.n === s.n
    )
      .sort((a, b) => (a.presence.gs.at - b.presence.gs.at) || (a.peer < b.peer ? -1 : 1));
    if (seekers.length < s.n * 2) { A.renderBg(); return; }
    let ta = null, tb = null;
    if (s.n === 1) { ta = [seekers[0]]; tb = [seekers[1]]; }
    else {
      const by = {}; seekers.forEach((p) => { (by[p.presence.fac] = by[p.presence.fac] || []).push(p); });
      const gr = Object.values(by).filter((x) => x.length >= s.n);
      if (gr.length) { ta = gr[0].slice(0, s.n); tb = gr[0].length >= s.n * 2 ? gr[0].slice(s.n, s.n * 2) : (gr[1] ? gr[1].slice(0, s.n) : null); }
    }
    if (!ta || !tb) { A.renderBg(); return; }
    const all = ta.concat(tb), mine = all.find((p) => p.sameTab); if (!mine) { A.renderBg(); return; }
    const ids = all.map((p) => p.peer).sort();
    const name = ('g-' + s.g + '-' + s.n + '-' + hashN(ids.join('|')).toString(36)).toLowerCase().slice(0, 48);
    const info = (p, team) => ({ nick: String(p.presence.nick || 'Giocatore').slice(0, 16), fac: p.presence.fac, forza: +p.presence.forza || 99, av: p.presence.av, frame: p.presence.frame, lvl: +p.presence.gs?.lvl || 1, team });
    const players = {}; ta.forEach((p) => { players[p.peer] = info(p, 'a'); }); tb.forEach((p) => { players[p.peer] = info(p, 'b'); });
    const cb = s.onFound; MM.seek = null;
    // posta diversa? si gioca con la più bassa
    payStake(s.g, Math.min(...all.map((p) => +(p.presence.gs && p.presence.gs.st) || 0)));
    cb({ name, players, myId: mine.peer, host: ids[0] === mine.peer, order: ids });
  }
  // apre la stanza; h = { start(): payload (solo host), onStart(d), onMsg(peer, d), onLeft(peer) }
  async function open(m, h) {
    MM.cur = { name: m.name, room: null, h, started: false };
    A.setPresence();
    try {
      const r = await A.room.join(m.name);
      if (!MM.cur || MM.cur.name !== m.name) { r.leave(); return; }
      MM.cur.room = r;
      r.on('gm', (msg) => {
        const c = MM.cur; if (!c || c.name !== m.name || msg.sameTab) return;
        const d = msg.data || {};
        if (d.t === 'start') { if (c.started) return; c.started = true; h.onStart(d); return; }
        if (d.t === 'quit') { h.onLeft(msg.peer, true); return; }
        h.onMsg(msg.peer, d);
      });
      r.onPeers((ch) => {
        const c = MM.cur; if (!c || c.name !== m.name) return;
        if (m.host && !c.sent) {
          const here = new Set(ch.peers.map((p) => p.peer));
          if (Object.keys(m.players).every((id) => here.has(id))) {
            c.sent = true; const payload = Object.assign({ t: 'start' }, h.start());
            c.started = true; h.onStart(payload);
            let k = 0; const send = () => r.emit('gm', payload).catch(() => {}); send();
            const iv = setInterval(() => { if (++k > 3 || MM.cur !== c) { clearInterval(iv); return; } send(); }, 1500);
          }
        }
        ch.left.forEach((p) => { if (!p.sameTab && m.players[p.peer]) h.onLeft(p.peer, false); });
      });
    } catch (e) { A.toast('Partita online non disponibile'); MM.cur = null; refundStake(); h.onFail && h.onFail(); }
  }
  function send(d) { const c = MM.cur; if (c?.room) c.room.emit('gm', d).catch(() => {}); }
  function close(quit) { const c = MM.cur; if (!c) return; if (quit) send({ t: 'quit' }); if (c.room) c.room.leave().catch(() => {}); MM.cur = null; A.setPresence(); }

  // ---------- schermate condivise ----------
  const seg = (items, cur, act) => '<div class="seg" style="grid-template-columns:repeat(' + items.length + ',minmax(0,1fr))">' + items.map(([v, l]) => '<button data-act="' + act + '" data-v="' + v + '" class="' + (String(cur) === String(v) ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
  // o: { key, kicker, title, hero, desc, sizes, n, lvl, actN, actL, actBot, actSeek, extra, stats }
  function modeView(o) {
    const s = MM.seek && MM.seek.g === o.key;
    const g = ensure(o.key);
    return '<div class="stack fade">' +
      '<div><a class="lbl" href="' + ({ rigori: '#calcio', tiki: '#calcio', chie: '#calcio', sudoku: '#tavolo', parola: '#quizzone', anagrammi: '#quizzone' }[o.key] || '#gioca') + '">← ' + ({ rigori: 'Calcio', tiki: 'Calcio', chie: 'Calcio', sudoku: 'Giochi da tavolo', parola: 'Quiz', anagrammi: 'Quiz' }[o.key] || 'Gioca') + '</a><p class="lbl acc" style="margin:14px 0 0">' + o.kicker + '</p><h1 class="h-l" style="margin-top:4px;font-size:clamp(48px,15vw,72px)">' + o.title + '</h1><p class="sub">' + o.desc + '</p></div>' +
      (o.hero || '') +
      (o.sizes && o.sizes.length > 1 ? '<section class="stack" style="--g:8px"><p class="lbl">Squadre</p>' + seg(o.sizes.map((x) => [x, x + 'v' + x]), o.n, o.actN) + (o.n > 1 ? '<p class="muted" style="margin:8px 0 0">Online giochi in squadra solo con chi ha la tua stessa fazione.</p>' : '') + '</section>' : '') +
      '<section class="stack"><p class="lbl">Online · classificata</p>' +
        (A.room && !s ? '<div class="stack" style="--g:6px"><span class="muted" style="font-size:12px">Posta in OC: chi vince prende il doppio, col pareggio torna indietro. Hai ' + fmt(A.wallet.oc) + ' OC.</span>' + seg(STAKES.map((v) => [v, v ? v + ' OC' : 'Gratis']), MM.stk, 'gstake') + '</div>' : '') +
        (!A.room ? '<p class="muted">Online non disponibile in questa vista.</p>' : s ? '<div class="tint"><b class="lbl acc" style="display:block">Cerco ' + (o.n > 1 ? o.n * 2 - 1 + ' giocatori' : 'un avversario') + '…</b><span class="muted">Resta su questa pagina: chi cerca la stessa partita entra con te.</span></div><button class="ghost" data-act="gseekoff">Annulla ricerca</button>' : A.btn('Cerca partita' + (o.sizes && o.sizes.length > 1 ? ' ' + o.n + 'v' + o.n : ''), o.actSeek)) + '</section>' +
      '<section class="stack"><p class="lbl">Contro bot · allenamento</p>' + seg(Object.entries(LEVELS), o.lvl, o.actL) + '<button class="ghost" data-act="' + o.actBot + '">Gioca contro bot' + (o.sizes && o.sizes.length > 1 ? ' ' + o.n + 'v' + o.n : '') + '</button><p class="muted" style="margin:0">Contro i bot la FORZA non cambia: vinci OC.</p></section>' +
      (o.extra || '') +
      '<section><div class="grid3"><div class="stat on"><b>' + fmt(g.f + 99) + '</b><span>Forza gioco</span></div><div class="stat"><b>' + g.w + '</b><span>Vittorie</span></div><div class="stat"><b>' + g.s + '</b><span>Serie</span></div></div></section>' +
      '</div>';
  }
  function endBlock(o) {
    // o: { res: 'w'|'l'|'d', score, delta, bonus, note, again, back }
    const t = o.res === 'w' ? 'Vittoria' : o.res === 'l' ? 'Sconfitta' : 'Pareggio';
    return '<div class="stack" style="--g:12px;border-top:1px solid var(--hl2);padding-top:18px"><p class="lbl acc" style="margin:0">' + (o.kicker || '') + '</p><h2 class="h-xl" style="font-size:clamp(64px,22vw,104px)">' + t + '</h2>' +
      (o.score ? '<p style="margin:0;font:400 40px/1 var(--D)">' + o.score + '</p>' : '') +
      (o.delta != null ? '<p style="margin:0;font:400 40px/1 var(--D);color:' + (o.delta >= 0 ? 'var(--ft)' : '#E5484D') + '">' + (o.delta > 0 ? '+' : '') + o.delta + ' FORZA</p>' + (o.bonus ? '<p class="acc" style="margin:0;font-weight:600">Bonus serie: +' + o.bonus + '</p>' : '') : '') +
      (o.note ? '<p class="muted" style="margin:0">' + esc(o.note) + '</p>' : '') +
      '<div class="grid3" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button class="btn c" data-act="' + o.again + '"><span>Rigioca</span></button><button class="ghost" data-act="' + o.back + '">Esci</button></div></div>';
  }
  // risultato comune: FORZA online, OC con i bot
  function settle(key, res, opp, coef, online, ocWin) {
    ensure(key);
    if (online) { const r = A.applyResult(key, res, opp, coef); if (res === 'w') A.ledger('Vittoria online', 20); const sn = settleStake(key, res); if (window.OP_TOUR) window.OP_TOUR(res); A.saveMe(); return { delta: r.delta, bonus: r.bonus, note: sn.trim() }; }
    if (res === 'w') { A.ledger('Vittoria contro bot', ocWin || 5); A.saveMe(); return { delta: null, note: '+' + (ocWin || 5) + ' OC. Contro i bot la FORZA non cambia.' }; }
    A.saveMe(); return { delta: null, note: 'Allenamento: la FORZA non cambia.' };
  }
  const person = (p, size, side) => '<div style="display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0">' + A.av(p.av, p.fac, size || 52, p.frame) + '<span style="font:400 16px/1 var(--D);text-transform:uppercase;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(p.nick) + '</span>' + (side ? '<span class="muted" style="font-size:12px">' + side + '</span>' : '') + '</div>';

  // ---------- pubblico ----------
  const core = { G, rng, hashN, norm, sleep, tween, bot, meInfo, ensure, seek, stopSeek, open, send, close, modeView, endBlock, settle, person, seg, LEVELS, MM, $ };
  G.acts.gseekoff = () => { stopSeek(); A.render(); };
  G.acts.gstake = (v) => { MM.stk = +v || 0; A.render(); };
  G.routes.push(() => { if (MM.seek) stopSeek(); });
  G.peers.push(tryPair);
  if (!document.getElementById('opfx')) { const d = document.createElement('div'); d.innerHTML = '<svg id="opfx" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="chalkf" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter></svg>'; document.body.appendChild(d.firstChild); }
  window.OPG.mods.forEach((f) => f(A, core));
  return {
    views: G.views,
    click(act, v, el, e) { const f = G.acts[act]; if (!f) return false; f(v, el, e); return true; },
    after(view) { const f = G.afters[view]; if (f) f(); },
    busy() { return G.busy.some((f) => f()); },
    route(h, prev) { G.routes.forEach((f) => f(h, prev)); },
    presence() { return Object.assign(presence(), { gplay: !!MM.cur || G.playing.some((f) => f()) }); },
    peers() { G.peers.forEach((f) => f()); },
    submit(e) { const f = G.submits[e.target.id]; if (!f) return false; f(e); return true; },
    input(e) { const k = e.target.dataset?.gin; if (!k || !G.inputs[k]) return false; G.inputs[k](e); return true; },
    key(e) { G.keys.forEach((f) => f(e)); },
    boardTabs: G.boardTabs, hub: G.hub,
  };
};
