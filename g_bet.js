// OUTPLAY · Bet: pronostici con Punti Bet gratuiti sulle partite vere dei 5 grandi campionati
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc, fmt = A.fmt;
  const LG = [
    { k: 'sa', n: 'Serie A', c: '#2E8B57', q: 'Serie A (Italia)' },
    { k: 'pl', n: 'Premier League', c: '#6A3FA0', q: 'Premier League (Inghilterra)' },
    { k: 'll', n: 'LaLiga', c: '#C8333A', q: 'LaLiga (Spagna)' },
    { k: 'bl', n: 'Bundesliga', c: '#D23A3A', q: 'Bundesliga (Germania)' },
    { k: 'l1', n: 'Ligue 1', c: '#2B4C9B', q: 'Ligue 1 (Francia)' },
  ];
  const DAILY = 300, START = 1000, MARGIN = 1.06;
  const DATA = {}, SUB = {}, ST = { tab: 'sa', open: null, slip: [], stake: 50, busy: {}, err: {}, view: 'list' };
  let sample = null, sampleTried = false;

  // ---------- portafoglio ----------
  function wal() { const w = A.wallet; if (w.bp == null) { w.bp = START; w.bpDay = A.today(); w.bets = []; w.bpNet = 0; } return w; }

  // ---------- nomi squadre ----------
  const ALIAS = { internazionale: 'inter', 'inter milan': 'inter', 'ac milan': 'milan', 'as roma': 'roma', 'ss lazio': 'lazio', 'ssc napoli': 'napoli', 'hellas verona': 'verona', 'bayern munich': 'bayern', 'bayern munchen': 'bayern', 'fc bayern munchen': 'bayern', 'borussia dortmund': 'dortmund', 'bayer leverkusen': 'leverkusen', 'paris saint germain': 'psg', 'paris sg': 'psg', 'olympique marseille': 'marseille', 'olympique de marseille': 'marseille', 'olympique lyonnais': 'lyon', 'manchester united': 'man utd', 'man united': 'man utd', 'manchester city': 'man city', 'tottenham hotspur': 'tottenham', 'spurs': 'tottenham', 'atletico madrid': 'atletico', 'atletico de madrid': 'atletico', 'athletic club': 'athletic', 'athletic bilbao': 'athletic', 'real betis': 'betis', 'deportivo la coruna': 'deportivo', 'rc deportivo': 'deportivo', 'fc cologne': 'koln', '1 fc koln': 'koln', 'cologne': 'koln', 'borussia monchengladbach': 'gladbach', 'rb leipzig': 'leipzig', 'brighton hove albion': 'brighton', 'newcastle united': 'newcastle', 'nottingham forest': 'forest', 'as monaco': 'monaco', 'stade rennais': 'rennes', 'stade brestois': 'brest', 'ogc nice': 'nice', 'rc lens': 'lens', 'le havre ac': 'le havre', 'aj auxerre': 'auxerre', 'west ham united': 'west ham', 'leeds united': 'leeds', 'hull city': 'hull', 'coventry city': 'coventry', 'ipswich town': 'ipswich', 'celta vigo': 'celta', 'rc celta': 'celta', 'racing santander': 'racing', 'hamburg sv': 'hamburg', 'hamburger sv': 'hamburg', 'sc paderborn 07': 'paderborn', '1 fc union berlin': 'union berlin', 'tsg hoffenheim': 'hoffenheim', 'vfb stuttgart': 'stuttgart', 'sc freiburg': 'freiburg', 'werder bremen': 'bremen', 'sv werder bremen': 'bremen', 'eintracht frankfurt': 'frankfurt', 'fc augsburg': 'augsburg', 'sv elversberg': 'elversberg', 'schalke 04': 'schalke', 'mainz 05': 'mainz', 'fsv mainz 05': 'mainz', 'afc bournemouth': 'bournemouth', barcellona: 'barcelona', siviglia: 'sevilla', 'bayern monaco': 'bayern', 'werder brema': 'bremen', 'eintracht francoforte': 'frankfurt', colonia: 'koln', amburgo: 'hamburg', friburgo: 'freiburg', stoccarda: 'stuttgart', 'union berlino': 'union berlin', 'rb lipsia': 'leipzig', marsiglia: 'marseille', lione: 'lyon', nizza: 'nice', tolosa: 'toulouse', strasburgo: 'strasbourg', 'paris saint-germain': 'psg', 'borussia monchengladbach ': 'gladbach', 'brighton and hove albion': 'brighton', 'wolverhampton wanderers': 'wolves', 'real sociedad de futbol': 'real sociedad', 'rcd espanyol': 'espanyol', 'deportivo alaves': 'alaves', 'malaga cf': 'malaga', 'real racing club': 'racing', 'paris fc': 'paris fc', 'como 1907': 'como', 'frosinone calcio': 'frosinone' };
  function tkey(n) { let s = C.norm(n).replace(/\b(fc|ac|as|ssc|ss|us|calcio|cf|sc|club|afc|1907|1909)\b/g, ' ').replace(/\s+/g, ' ').trim(); const full = C.norm(n); return ALIAS[full] || ALIAS[s] || s; }
  const mkey = (m) => tkey(m.h) + '|' + tkey(m.a);

  // ---------- quote: modello di Poisson su gol fatti e subiti ----------
  function strength(lg) {
    const d = DATA[lg]; if (!d || !d.tb || !d.tb.length) return null;
    let gf = 0, p = 0; d.tb.forEach((t) => { gf += t.gf; p += t.p; }); const avg = p ? gf / p : 1.35;
    const map = {}; d.tb.forEach((t) => { const w = Math.min(1, t.p / 8) * 0.55; map[tkey(t.t)] = { att: 1 + ((t.p ? t.gf / t.p : avg) / avg - 1) * w, def: 1 + ((t.p ? t.ga / t.p : avg) / avg - 1) * w }; });
    return { avg, map };
  }
  const pois = (l, k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return Math.exp(-l) * Math.pow(l, k) / f; };
  function probs(lg, m) {
    const s = strength(lg), h = s?.map[tkey(m.h)] || { att: 1, def: 1 }, a = s?.map[tkey(m.a)] || { att: 1, def: 1 }, avg = s?.avg || 1.35;
    let lh = Math.min(3, Math.max(0.35, avg * 1.1 * h.att * a.def)), la = Math.min(2.8, Math.max(0.3, avg * 0.9 * a.att * h.def));
    // in diretta: gol già fatti + quelli attesi nel tempo che resta
    const live = isLive(m), r = live ? Math.max(0.02, (92 - minOf(m)) / 92) : 1, h0 = live ? m.hs || 0 : 0, a0 = live ? m.as || 0 : 0;
    lh *= r; la *= r;
    const grid = []; let p1 = 0, px = 0, p2 = 0, over = 0, gg = 0;
    for (let x = 0; x <= 8; x++) for (let y = 0; y <= 8; y++) { const i = x + h0, j = y + a0, p = pois(lh, x) * pois(la, y); grid.push([i, j, p]); if (i > j) p1 += p; else if (i === j) px += p; else p2 += p; if (i + j > 2) over += p; if (i > 0 && j > 0) gg += p; }
    return { p1, px, p2, over, gg, grid };
  }
  const odd = (p) => Math.min(99, Math.max(1.03, Math.round(100 / (p * MARGIN)) / 100));
  function markets(lg, m) {
    const p = probs(lg, m), cs = p.grid.filter(([i, j]) => i <= Math.max(4, (m.hs || 0) + 2) && j <= Math.max(4, (m.as || 0) + 2)).sort((x, y) => y[2] - x[2]).slice(0, 9);
    return [
      { k: '1x2', n: 'Esito finale', o: [['1', '1', p.p1], ['X', 'X', p.px], ['2', '2', p.p2]] },
      { k: 'ou', n: 'Under / Over 2,5', o: [['U', 'Under', 1 - p.over], ['O', 'Over', p.over]] },
      { k: 'gg', n: 'Gol / No gol', o: [['GG', 'Gol', p.gg], ['NG', 'No gol', 1 - p.gg]] },
      { k: 'cs', n: 'Risultato esatto', o: cs.map(([i, j, q]) => [i + '-' + j, i + '-' + j, q]) },
    ].map((mk) => Object.assign(mk, { o: mk.o.map(([v, l, q]) => ({ v, l, odd: odd(q) })) }));
  }
  function outcome(mk, v, m) {
    const hs = m.hs, as = m.as;
    if (mk === '1x2') return v === (hs > as ? '1' : hs === as ? 'X' : '2');
    if (mk === 'ou') return v === (hs + as > 2 ? 'O' : 'U');
    if (mk === 'gg') return v === (hs > 0 && as > 0 ? 'GG' : 'NG');
    if (mk === 'cs') return v === hs + '-' + as;
    return false;
  }

  // ---------- dati live ----------
  async function subscribe() {
    const db = A.db; if (!db) return;
    LG.forEach((l) => {
      if (SUB[l.k]) return;
      try { SUB[l.k] = db.doc('live/' + l.k).onSnapshot((snap) => { if (snap.exists) { DATA[l.k] = clean(snap.data()); settle(); } else DATA[l.k] = DATA[l.k] || { fx: [], tb: [], at: 0 }; if (A.S.view === 'bet') setTimeout(A.renderBg, 0); setTimeout(() => maybeRefresh(l.k), 0); }, () => {}); } catch (e) { /* ignoro */ }
    });
  }
  function clean(d) {
    const s = (x, n) => String(x ?? '').slice(0, n || 40);
    return {
      at: +d.at || 0, full: +d.full || +d.at || 0, src: s(d.src, 30),
      fx: (Array.isArray(d.fx) ? d.fx : []).slice(0, 80).map((m) => ({ id: s(m.id, 24), h: s(m.h), a: s(m.a), ko: s(m.ko, 30), st: ['NS', 'LIVE', 'HT', 'FT', 'PST'].includes(m.st) ? m.st : 'NS', min: Math.max(0, Math.min(130, +m.min || 0)), hs: Math.max(0, Math.min(20, Math.floor(+m.hs || 0))), as: Math.max(0, Math.min(20, Math.floor(+m.as || 0))) })),
      tb: (Array.isArray(d.tb) ? d.tb : []).slice(0, 24).map((t) => ({ t: s(t.t), p: Math.max(0, +t.p || 0), gf: Math.max(0, +t.gf || 0), ga: Math.max(0, +t.ga || 0), pts: Math.max(0, +t.pts || 0) })),
    };
  }
  const kot = (m) => Date.parse(m.ko) || 0;
  const liveList = (lg) => { const now = Date.now(); return (DATA[lg]?.fx || []).filter((m) => m.st !== 'FT' && m.st !== 'PST' && kot(m) && now > kot(m) - 3 * 60e3 && now < kot(m) + 135 * 60e3); };
  function needs(lg) {
    const d = DATA[lg]; if (!d) return false; const now = Date.now(), age = now - (d.at || 0);
    if (age > 3 * 3600e3) return true;
    if (liveList(lg).length) return age > 100e3; // partite in corso: ogni ~2 minuti
    const stale = d.fx.some((m) => m.st !== 'FT' && m.st !== 'PST' && kot(m) && now > kot(m) + 115 * 60e3);
    return stale && age > 5 * 60e3;
  }
  async function getSample() { if (sample || sampleTried) return sample; sampleTried = true; try { sample = await Promise.race([window.claude?.use?.('sample'), new Promise((r) => setTimeout(() => r(null), 15000))]); } catch (e) { sample = null; } return sample; }
  async function maybeRefresh(lg, force) {
    if (A.S.view !== 'bet' || ST.busy[lg] || !A.db) return;
    if (!force && !needs(lg)) return;
    const db = A.db, lock = db.doc('live/lock-' + lg);
    if (!(await getSample())) return;
    try { const l = await lock.get(); if (!force && l.exists && Date.now() - (+l.data().at || 0) < (liveList(lg).length ? 70e3 : 120e3)) return; await lock.set({ at: Date.now() }); } catch (e) { return; }
    const smp = await getSample(); if (!smp) return; // sul server i risultati arrivano da soli
    ST.busy[lg] = true; ST.err[lg] = ''; if (A.S.view === 'bet') A.render();
    try {
      const L = LG.find((x) => x.k === lg), known = (DATA[lg]?.tb || []).map((t) => t.t).slice(0, 24), now = new Date(), from = new Date(now - 3 * 864e5).toISOString().slice(0, 10), to = new Date(+now + 8 * 864e5).toISOString().slice(0, 10);
      const lv = liveList(lg), fast = !force && lv.length && Date.now() - (DATA[lg]?.full || DATA[lg]?.at || 0) < 3 * 3600e3;
      const prompt = fast ? 'Adesso sono le ' + now.toISOString() + ' (UTC). Cerca sul web il punteggio IN DIRETTA di queste partite di ' + L.q + ': ' + lv.map((m) => m.h + ' - ' + m.a).join('; ') + '. Per ognuna: stato (NS non iniziata, LIVE in corso, HT intervallo, FT finita, PST rinviata), minuto attuale, gol casa, gol trasferta. Usa una fonte di risultati in diretta (Flashscore, Diretta.it, ESPN, BBC Sport, Sky Sport). Non inventare: se non trovi una partita, omettila. Tieni i nomi delle squadre esattamente come scritti qui. Rispondi SOLO con JSON valido: {"fx":[{"h":"","a":"","ko":"","st":"LIVE","min":0,"hs":0,"as":0}],"tb":[],"src":"fonte"}' :
        'Adesso sono le ' + now.toISOString() + ' (UTC). Cerca sul web dati AGGIORNATI della stagione in corso di ' + L.q + '.\n' +
        '1) Tutte le partite di campionato con data dal ' + from + ' al ' + to + ' (comprese quelle in corso adesso): squadra di casa, squadra in trasferta, orario di inizio in UTC (ISO 8601), stato (NS = non iniziata, LIVE = in corso, HT = intervallo, FT = finita, PST = rinviata), minuto se in corso, gol casa e gol trasferta se iniziata.\n' +
        '2) La classifica attuale completa: squadra, partite giocate, gol fatti, gol subiti, punti.\n' +
        'Usa fonti affidabili (sito ufficiale della lega, ESPN, BBC Sport, Sky Sport, Flashscore). Non inventare: se un dato non lo trovi, ometti la partita.\n' + (known.length ? 'Per i nomi delle squadre usa esattamente questi, se corrispondono: ' + known.join(', ') + '.\n' : '') +
        'Rispondi SOLO con JSON valido in questa forma: {"fx":[{"h":"","a":"","ko":"","st":"NS","min":0,"hs":0,"as":0}],"tb":[{"t":"","p":0,"gf":0,"ga":0,"pts":0}],"src":"nome della fonte principale"}';
      const res = await smp.json(prompt, { webSearch: true, modelTier: 'default' });
      const nd = clean(res || {});
      if (!nd.fx.length && !nd.tb.length) throw new Error('vuoto');
      const old = DATA[lg] || { fx: [], tb: [] }, byKey = new Map(old.fx.map((m) => [mkey(m), m]));
      nd.fx.forEach((m) => {
        if (!Date.parse(m.ko)) { const o = old.fx.find((x) => mkey(x) === mkey(m) || (tkey(x.h) === tkey(m.h) && tkey(x.a) === tkey(m.a))); if (!o) return; m.ko = o.ko; }
        const k = mkey(m), prev = byKey.get(k) || old.fx.find((o) => (tkey(o.h) === tkey(m.h) || tkey(o.a) === tkey(m.a)) && Math.abs(kot(o) - Date.parse(m.ko)) < 36 * 3600e3);
        const id = prev ? prev.id : (lg + '-' + C.hashN(k + m.ko.slice(0, 10)).toString(36));
        if (prev && prev.st === 'FT' && m.st !== 'FT') return; // un risultato finale non torna indietro
        byKey.set(prev ? mkey(prev) : k, Object.assign({}, prev || {}, m, { id, h: prev ? prev.h : m.h, a: prev ? prev.a : m.a }));
      });
      const cutoff = Date.now() - 6 * 864e5;
      const fx = Array.from(byKey.values()).filter((m) => kot(m) > cutoff).sort((x, y) => kot(x) - kot(y)).slice(0, 80);
      const doc = { at: Date.now(), full: fast ? (old.full || old.at || 0) : Date.now(), src: nd.src || 'ricerca web', fx, tb: nd.tb.length ? nd.tb : old.tb };
      await db.doc('live/' + lg).set(doc);
      DATA[lg] = clean(doc); settle();
    } catch (e) { ST.err[lg] = e?.code === 'not_granted' ? 'Serve il permesso per aggiornare i risultati con la ricerca.' : e?.code === 'rate_limited' ? 'Troppe richieste: riprovo più tardi.' : 'Aggiornamento non riuscito: restano gli ultimi dati.'; }
    finally { ST.busy[lg] = false; if (A.S.view === 'bet') A.render(); }
  }

  // ---------- schedine ----------
  function findMatch(lg, id) { return (DATA[lg]?.fx || []).find((m) => m.id === id); }
  function settle() {
    const w = wal(); let changed = false;
    w.bets.forEach((b) => {
      if (b.st !== 'open') return;
      let allDone = true, lost = false, odd2 = 1;
      b.sel.forEach((s) => {
        const m = findMatch(s.lg, s.id); if (!m) { allDone = false; return; }
        if (m.st === 'PST') { s.r = 'void'; return; }
        if (m.st !== 'FT') { allDone = false; return; }
        s.r = outcome(s.mk, s.v, m) ? 'won' : 'lost'; s.fin = m.hs + '-' + m.as;
        if (s.r === 'lost') lost = true; else odd2 *= s.odd;
      });
      if (lost) { b.st = 'lost'; changed = true; w.bpNet = (w.bpNet || 0) - b.stake; }
      else if (allDone) { const win = Math.round(b.stake * odd2); b.st = b.sel.every((s) => s.r === 'void') ? 'void' : 'won'; b.win = win; w.bp += win; w.bpNet = (w.bpNet || 0) + win - b.stake; changed = true; A.toast(b.st === 'won' ? 'Schedina vinta: +' + fmt(win) + ' punti' : 'Schedina rimborsata'); }
    });
    if (changed) A.saveMe();
  }
  function toggleSel(lg, id, mk, v) {
    const m = findMatch(lg, id); if (!m || !open(m)) return;
    const mkObj = markets(lg, m).find((x) => x.k === mk), o = mkObj?.o.find((x) => x.v === v); if (!o) return;
    const i = ST.slip.findIndex((s) => s.id === id);
    if (i >= 0 && ST.slip[i].mk === mk && ST.slip[i].v === v) ST.slip.splice(i, 1);
    else { const s = { lg, id, mk, v, odd: o.odd, lbl: m.h + ' – ' + m.a, pick: mkObj.n + ': ' + o.l }; if (i >= 0) ST.slip[i] = s; else if (ST.slip.length < 10) ST.slip.push(s); else A.toast('Massimo 10 partite per schedina'); }
    A.render();
  }
  // minuto: la fonte gratuita non lo manda, lo stimo dal calcio d'inizio (15' di intervallo)
  const minOf = (m) => { if (m.min) return m.min; if (m.st === 'HT') return 45; const e = Math.floor((Date.now() - kot(m)) / 60000); if (e <= 0) return 1; return e <= 47 ? e : Math.min(95, Math.max(46, e - 15)); };
  const isLive = (m) => m.st === 'LIVE' || m.st === 'HT';
  const open = (m) => (m.st === 'NS' && kot(m) > Date.now() + 60e3) || (isLive(m) && minOf(m) <= 85);
  function place() {
    const w = wal(), stake = Math.floor(ST.stake);
    if (!ST.slip.length) return;
    if (!(stake >= 10)) { A.toast('Puntata minima 10 punti'); return; }
    if (stake > w.bp) { A.toast('Punti Bet insufficienti'); return; }
    for (const s of ST.slip) { const m = findMatch(s.lg, s.id); if (!m || !open(m)) { A.toast('Una partita è già iniziata: toglila dalla schedina'); return; } }
    const tot = ST.slip.reduce((p, s) => p * s.odd, 1);
    w.bp -= stake; w.bets.unshift({ id: Date.now().toString(36), at: Date.now(), stake, odd: Math.round(tot * 100) / 100, st: 'open', sel: ST.slip.map((s) => Object.assign({}, s)) }); w.bets = w.bets.slice(0, 40);
    ST.slip = []; A.saveMe(); A.toast('Schedina giocata'); ST.view = 'mine'; A.render();
  }

  // ---------- viste ----------
  const fmtT = (ms) => { const d = new Date(ms); return d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' }); };
  const fmtD = (ms) => { const d = new Date(ms); return d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Rome' }); };
  function ticker() {
    const live = []; LG.forEach((l) => (DATA[l.k]?.fx || []).forEach((m) => { if (m.st === 'LIVE' || m.st === 'HT' || (m.st === 'FT' && Date.now() - kot(m) < 12 * 3600e3)) live.push({ l, m }); }));
    if (!live.length) return '';
    const items = live.map(({ l, m }) => '<span class="bt-ti"><i style="background:' + l.c + '"></i>' + esc(m.h) + ' <b>' + m.hs + '–' + m.as + '</b> ' + esc(m.a) + ' <em class="' + (m.st === 'FT' ? '' : 'on') + '">' + (m.st === 'FT' ? 'Finale' : m.st === 'HT' ? 'Intervallo' : minOf(m) + '’') + '</em></span>').join('');
    return '<div class="bt-tick" aria-label="Risultati"><div class="bt-tr">' + items + items + '</div></div>';
  }
  function matchRow(lg, m) {
    const sel = ST.slip.find((s) => s.id === m.id), mk = markets(lg, m)[0], liveNow = m.st === 'LIVE' || m.st === 'HT', fin = m.st === 'FT', canBet = open(m), isOpen = ST.open === m.id;
    const odds = canBet ? '<div class="bt-odds">' + mk.o.map((o) => '<button class="bt-o' + (sel && sel.mk === '1x2' && sel.v === o.v ? ' on' : '') + '" data-act="bsel" data-v="' + lg + '|' + m.id + '|1x2|' + o.v + '"><small>' + o.l + '</small>' + o.odd.toFixed(2) + '</button>').join('') + '</div>' : '<div class="bt-score' + (liveNow ? ' live' : '') + '">' + (m.st === 'PST' ? '<small>Rinviata</small>' : (liveNow || fin ? m.hs + '<span>–</span>' + m.as : '<small>In attesa</small>')) + '</div>';
    return '<div class="bt-m' + (isOpen ? ' open' : '') + '"><button class="bt-mh" data-act="bopen" data-v="' + m.id + '"><span class="bt-t">' + (liveNow && canBet ? '<b class="bt-ls">' + m.hs + '–' + m.as + '</b>' : '') + (liveNow ? '<em class="bt-live">' + (m.st === 'HT' ? 'INT' : minOf(m) + '’') + '</em>' : fin ? '<em>Finale</em>' : fmtT(kot(m))) + '</span><span class="bt-tm"><b>' + esc(m.h) + '</b><b>' + esc(m.a) + '</b></span></button>' + odds + '</div>' +
      (isOpen && canBet ? '<div class="bt-more">' + markets(lg, m).slice(1).map((x) => '<p class="lbl" style="margin:10px 0 6px">' + x.n + '</p><div class="bt-odds wrap">' + x.o.map((o) => '<button class="bt-o' + (sel && sel.mk === x.k && sel.v === o.v ? ' on' : '') + '" data-act="bsel" data-v="' + lg + '|' + m.id + '|' + x.k + '|' + o.v + '"><small>' + o.l + '</small>' + o.odd.toFixed(2) + '</button>').join('') + '</div>').join('') + '</div>' : '');
  }
  function league(lg) {
    const d = DATA[lg];
    if (!A.db) return '<p class="muted">Il Bet live si attiva aprendo OUTPLAY da claude.ai.</p>';
    if (!d) return '<p class="muted">Carico le partite…</p>';
    const fx = d.fx.filter((m) => kot(m) > Date.now() - 36 * 3600e3);
    const days = {}; fx.forEach((m) => { const k = fmtD(kot(m)); (days[k] = days[k] || []).push(m); });
    const upd = (liveList(lg).length ? '<b style="color:#4ADE80">● Live</b> · aggiornamento automatico · ' : '') + (d.at ? 'ultimo alle ' + fmtT(d.at) + (d.src ? ' · fonte: ' + esc(d.src) : '') : 'mai aggiornato');
    return '<div class="row" style="margin:0 0 6px"><span class="muted" style="font-size:12px">' + (ST.busy[lg] ? '<span class="bt-spin"></span> Cerco risultati e calendario…' : upd) + '</span>' + (sample ? '<button class="lbl" data-act="brefresh" data-v="' + lg + '" style="background:none;border:0;padding:6px 0" ' + (ST.busy[lg] ? 'disabled' : '') + '>Aggiorna</button>' : '') + '</div>' +
      (ST.err[lg] ? '<p class="muted" style="margin:0 0 8px;color:#E5484D;font-size:13px">' + esc(ST.err[lg]) + '</p>' : '') +
      (Object.keys(days).length ? Object.entries(days).map(([k, ms]) => '<p class="lbl" style="margin:18px 0 6px">' + k + '</p>' + ms.map((m) => matchRow(lg, m)).join('')).join('') : '<p class="muted">Nessuna partita nei prossimi giorni (pausa del campionato o dati in arrivo).</p>') +
      (d.tb.length ? '<details class="bt-tb"><summary class="lbl">Classifica</summary><div>' + d.tb.slice().sort((a, b) => b.pts - a.pts).map((t, i) => '<div class="row"><span><b style="display:inline-block;width:22px">' + (i + 1) + '</b>' + esc(t.t) + '</span><span class="muted">' + t.p + ' G · ' + t.gf + ':' + t.ga + ' · <b style="color:var(--ink)">' + t.pts + '</b></span></div>').join('') + '</div></details>' : '');
  }
  function slip() {
    if (!ST.slip.length) return '';
    const tot = ST.slip.reduce((p, s) => p * s.odd, 1), w = wal();
    return '<div class="bt-slip"><div class="row"><b style="font:400 20px/1 var(--D);text-transform:uppercase">Schedina · ' + ST.slip.length + '</b><button class="lbl" data-act="bclear" style="background:none;border:0">Svuota</button></div>' +
      ST.slip.map((s) => '<div class="row bt-ss"><span><b>' + esc(s.pick) + '</b><br><span class="muted" style="font-size:12px">' + esc(s.lbl) + '</span></span><span class="row" style="gap:8px"><b>' + s.odd.toFixed(2) + '</b><button data-act="bdel" data-v="' + s.id + '" aria-label="Togli" style="background:none;border:0;color:var(--ink3);font-size:18px">×</button></span></div>').join('') +
      '<form id="bform" class="row" style="gap:8px;margin-top:10px"><label class="muted" style="font-size:12px;flex:none">Punti</label><input id="bstake" class="in1" data-gin="bstake" type="number" inputmode="numeric" min="10" max="' + w.bp + '" value="' + ST.stake + '" style="height:44px"><span style="flex:none;text-align:right"><span class="muted" style="font-size:12px">Quota ' + tot.toFixed(2) + '</span><br><b id="bwin" class="acc">Vinci ' + fmt(Math.round(ST.stake * tot)) + '</b></span></form>' +
      '<button class="btn c" data-act="bplace" style="margin-top:10px"><span>Gioca la schedina</span></button></div>';
  }
  function mine() {
    const w = wal();
    if (!w.bets.length) return '<p class="muted">Nessuna schedina ancora. Tocca una quota per iniziare.</p>';
    return w.bets.map((b) => { const lbl = { open: 'In corso', won: 'Vinta', lost: 'Persa', void: 'Rimborsata' }[b.st]; return '<div class="bt-bet ' + b.st + '"><div class="row"><b style="font:400 18px/1 var(--D);text-transform:uppercase">' + lbl + '</b><span class="muted" style="font-size:12px">' + new Date(b.at).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</span></div>' + b.sel.map((s) => '<div class="row" style="font-size:13px;margin-top:6px"><span>' + (s.r === 'won' ? '✓ ' : s.r === 'lost' ? '✕ ' : s.r === 'void' ? '○ ' : '· ') + esc(s.pick) + '<br><span class="muted">' + esc(s.lbl) + (s.fin ? ' · ' + s.fin : '') + '</span></span><b>' + s.odd.toFixed(2) + '</b></div>').join('') + '<div class="row" style="margin-top:8px;border-top:1px solid var(--hl);padding-top:8px"><span class="muted">' + fmt(b.stake) + ' punti × ' + b.odd.toFixed(2) + '</span><b>' + (b.st === 'won' || b.st === 'void' ? '+' + fmt(b.win) : b.st === 'lost' ? '0' : fmt(Math.round(b.stake * b.odd))) + '</b></div></div>'; }).join('');
  }
  function vBet() {
    const w = wal(), claim = w.bpDay !== A.today();
    subscribe();
    return '<div class="stack fade" style="--g:16px">' +
      '<div class="row" style="align-items:flex-end"><div><a class="lbl" href="#casino">← Casino</a><p class="lbl acc" style="margin:10px 0 0">Partite vere · punti finti</p><h1 class="h-xl" style="font-size:clamp(72px,24vw,110px)">Bet</h1></div><div style="text-align:right;padding-bottom:8px"><b style="font:400 30px/1 var(--D)">' + fmt(w.bp) + '</b><div class="lbl" style="font-size:11px">Punti Bet</div></div></div>' +
      ticker() +
      (claim ? '<button class="tint row" data-act="bclaim" style="width:100%;text-align:left;color:inherit;cursor:pointer"><span><b class="acc">Ricarica di oggi</b><br><span class="muted">+' + DAILY + ' Punti Bet gratuiti</span></span><span style="font:400 22px/1 var(--D)">Prendi</span></button>' : '') +
      '<button class="bt-horse" data-act="bcorse"><span><b>Corse di cavalli</b><small>Una corsa ogni 10 minuti · prossima alle ' + new Date((Math.floor(Date.now() / 600000) + 1) * 600000).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + '</small></span><em>Vai →</em></button>' +
      '<div class="tabs">' + LG.map((l) => '<button data-act="btab2" data-v="' + l.k + '" class="' + (ST.view === 'list' && ST.tab === l.k ? 'on' : '') + '"><i class="bt-lg" style="background:' + l.c + '"></i>' + l.n + '</button>').join('') + '<button data-act="bmine" class="' + (ST.view === 'mine' ? 'on' : '') + '">Le mie (' + w.bets.filter((b) => b.st === 'open').length + ')</button><button data-act="bcorse"><i class="bt-lg" style="background:#C9A85A"></i>Cavalli</button></div>' +
      '<div>' + (ST.view === 'mine' ? mine() : league(ST.tab)) + '</div>' +
      slip() +
      '<p class="muted" style="margin:0;font-size:12px">I Punti Bet sono gratuiti, non si comprano e non si convertono in OUTCOIN né in denaro. Risultati e calendario si aggiornano da soli e possono avere qualche minuto di ritardo. Le giocate chiudono al calcio d’inizio.</p></div>';
  }

  // ---------- registrazione ----------
  setInterval(() => { if (A.S.view === 'bet') LG.forEach((l) => { if (liveList(l.k).length) maybeRefresh(l.k); }); }, 30e3);
  G.views.bet = vBet;
  G.busy.push(() => A.S.view === 'bet' && !!document.activeElement && document.activeElement.id === 'bstake');
  G.routes.push((h) => { if (h === 'bet') { subscribe(); LG.forEach((l) => setTimeout(() => maybeRefresh(l.k), 400)); } });
  G.acts.btab2 = (v) => { ST.tab = v; ST.view = 'list'; ST.open = null; A.render(); maybeRefresh(v); };
  G.acts.bmine = () => { ST.view = 'mine'; settle(); A.render(); };
  G.acts.bopen = (v) => { ST.open = ST.open === v ? null : v; A.render(); };
  G.acts.bsel = (v) => { const [lg, id, mk, o] = v.split('|'); toggleSel(lg, id, mk, o); };
  G.acts.bdel = (v) => { ST.slip = ST.slip.filter((s) => s.id !== v); A.render(); };
  G.acts.bclear = () => { ST.slip = []; A.render(); };
  G.acts.bplace = place;
  G.acts.bcorse = () => { location.hash = '#corse'; };
  G.acts.brefresh = (v) => { const d = DATA[v]; if (d && Date.now() - (d.at || 0) < 4 * 60e3) { A.toast('Dati appena aggiornati'); return; } maybeRefresh(v, true); };
  G.acts.bclaim = () => { const w = wal(); if (w.bpDay === A.today()) return; w.bpDay = A.today(); w.bp += DAILY; A.saveMe(); A.toast('+' + DAILY + ' Punti Bet'); A.render(); };
  G.inputs.bstake = (e) => { ST.stake = Math.max(0, Math.floor(+e.target.value || 0)); const tot = ST.slip.reduce((p, s) => p * s.odd, 1), el = document.getElementById('bwin'); if (el) el.textContent = 'Vinci ' + fmt(Math.round(ST.stake * tot)); };
  G.submits.bform = place;
});
