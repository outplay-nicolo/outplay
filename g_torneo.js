// OUTPLAY · Torneo settimanale: iscrizione in OC, punti con le partite online, montepremi ai primi 3 la domenica sera.
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc, fmt = A.fmt;
  const FEE = 100, HOUSE = 500, SPLIT = [0.5, 0.3, 0.2], PTS = { w: 3, d: 1, l: 0 };
  const T = { rows: [], sub: null, wk: '' };

  // settimana ISO (lunedì–domenica, ora italiana del telefono)
  function weekOf(d) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7); return y + 'w' + w; }
  const wkNow = () => weekOf(new Date());
  function endOfWeek() { const d = new Date(); const day = d.getDay() || 7; const e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (8 - day), 0, 0, 0); return e.getTime(); }
  function wal() { const w = A.wallet; if (!w.tw) w.tw = []; if (!w.tcl) w.tcl = []; return w; }
  const joined = () => wal().tw.includes(wkNow());
  const path = (wk) => 'tourn/' + wk + '/' + A.uid;
  const sortRows = (rows) => rows.sort((a, b) => (b.pts - a.pts) || (b.w - a.w) || (a.at - b.at));
  const pot = (n) => n * FEE + HOUSE;

  function subscribe() {
    const wk = wkNow();
    if (T.sub && T.wk === wk) return;
    if (T.sub) { try { T.sub(); } catch (e) { /* niente */ } }
    T.wk = wk; T.rows = [];
    if (!A.db) return;
    try {
      T.sub = A.db.collection('tourn/' + wk).orderBy('pts', 'desc').limit(100).onSnapshot((s) => {
        T.rows = sortRows(s.docs.map((d) => Object.assign({ id: d.id }, d.data())).filter((r) => r && r.nick));
        if (A.S.view === 'torneo') A.render();
      }, () => {});
    } catch (e) { T.sub = null; }
  }
  async function myDoc() { const s = await A.db.doc(path(wkNow())).get(); return s.exists ? s.data() : null; }
  async function join() {
    if (!A.db) { A.toast('Il torneo funziona solo online'); return; }
    if (joined()) return;
    if (A.wallet.oc < FEE) { A.toast('Servono ' + FEE + ' OC per iscriversi'); return; }
    const me = A.me;
    try {
      await A.db.doc(path(wkNow())).set({ nick: me.nick, fac: me.fac, av: me.av, frame: me.frame || '', pts: 0, w: 0, d: 0, l: 0, fee: FEE, at: Date.now() });
      A.ledger('Iscrizione torneo', -FEE); wal().tw.push(wkNow()); wal().tw = wal().tw.slice(-12); A.saveMe();
      A.toast('Sei dentro al torneo della settimana!'); A.render();
    } catch (e) { A.toast('Iscrizione non riuscita, riprova'); }
  }
  // chiamato da ogni partita online finita
  window.OP_TOUR = async (res) => {
    if (!A.db || !joined() || !PTS.hasOwnProperty(res)) return;
    try {
      const d = (await myDoc()) || { nick: A.me.nick, fac: A.me.fac, av: A.me.av, pts: 0, w: 0, d: 0, l: 0, fee: FEE, at: Date.now() };
      d[res] = (d[res] || 0) + 1; d.pts = (d.pts || 0) + PTS[res]; d.nick = A.me.nick; d.fac = A.me.fac; d.av = A.me.av; d.frame = A.me.frame || '';
      await A.db.doc(path(wkNow())).set(d);
      if (res !== 'l') A.toast('Torneo: +' + PTS[res] + ' punt' + (PTS[res] === 1 ? 'o' : 'i'));
    } catch (e) { /* niente */ }
  };
  // a fine settimana chi è nei primi 3 ritira il premio la prima volta che apre l'app
  async function claim() {
    const w = wal(), now = wkNow();
    const todo = w.tw.filter((wk) => wk !== now && !w.tcl.includes(wk));
    for (const wk of todo) {
      try {
        const s = await A.db.collection('tourn/' + wk).orderBy('pts', 'desc').limit(100).get();
        const rows = sortRows(s.docs.map((d) => Object.assign({ id: d.id }, d.data())));
        const rank = rows.findIndex((r) => r.id === A.uid);
        w.tcl.push(wk); w.tcl = w.tcl.slice(-12);
        if (rank >= 0 && rank < 3) { const prize = Math.round(pot(rows.length) * SPLIT[rank]); A.ledger('Torneo ' + wk + ' · ' + (rank + 1) + '° posto', prize); A.toast('Torneo della settimana scorsa: ' + (rank + 1) + '° posto, +' + fmt(prize) + ' OC!'); }
        A.saveMe();
      } catch (e) { /* riprovo la prossima volta */ }
    }
  }
  let claimed = false;
  const poll = setInterval(() => { if (A.db && A.uid && !claimed) { claimed = true; claim(); clearInterval(poll); } }, 2000);

  function left() { const ms = Math.max(0, endOfWeek() - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60; return (d ? d + 'g ' : '') + h + 'h ' + m + 'm'; }
  function vTorneo() {
    subscribe();
    const rows = T.rows, n = rows.length, P = pot(n), me = rows.findIndex((r) => r.id === A.uid), j = joined();
    return '<div class="stack fade"><div><a class="lbl" href="#gioca">← Gioca</a><p class="lbl acc" style="margin:14px 0 0">Settimana ' + esc(T.wk.split('w')[1] || '') + ' · finisce tra ' + left() + '</p><h1 class="h-l" style="margin-top:4px;font-size:clamp(48px,15vw,72px)">Torneo</h1>' +
      '<p class="sub">Iscriviti con ' + FEE + ' OC. Ogni partita online vale punti: vittoria 3, pareggio 1. Domenica a mezzanotte i primi 3 si dividono il montepremi.</p></div>' +
      '<div class="tr-pot"><div><span class="lbl">Montepremi</span><b>' + fmt(P) + ' <small>OC</small></b></div><div class="tr-pz">' + SPLIT.map((s, i) => '<span><i>' + (i + 1) + '°</i>' + fmt(Math.round(P * s)) + '</span>').join('') + '</div></div>' +
      (j ? '<div class="tint"><b class="acc">Sei iscritto.</b> <span class="muted">' + (me >= 0 ? 'Sei ' + (me + 1) + '° con ' + rows[me].pts + ' punti.' : 'Gioca online per fare punti.') + '</span></div>' :
        '<button class="btn" data-act="tjoin"><span>Iscriviti · ' + FEE + ' OC</span></button><p class="muted" style="margin:0;font-size:12px">Hai ' + fmt(A.wallet.oc) + ' OC. Il montepremi parte da ' + HOUSE + ' OC offerti da OUTPLAY e cresce con ogni iscritto.</p>') +
      '<section class="stack" style="--g:6px"><p class="lbl">Classifica · ' + n + ' iscritt' + (n === 1 ? 'o' : 'i') + '</p>' +
      (n ? rows.slice(0, 50).map((r, i) => '<div class="tr-row' + (r.id === A.uid ? ' me' : '') + (i < 3 ? ' top' : '') + '"><span class="tr-n">' + (i + 1) + '</span>' + A.av(r.av, r.fac, 32, r.frame) + '<span class="tr-nm"><b>' + esc(r.nick) + '</b><small>' + (r.w || 0) + 'V · ' + (r.d || 0) + 'P · ' + (r.l || 0) + 'S</small></span><b class="tr-p">' + (r.pts || 0) + '</b></div>').join('') : '<p class="muted">Ancora nessuno. Il primo iscritto parte in vantaggio.</p>') +
      '</section></div>';
  }
  G.views.torneo = vTorneo;
  G.acts.tjoin = join;
  G.hub.unshift({ href: '#torneo', t: 'Torneo', h: 'settimanale · montepremi OC' });
});
