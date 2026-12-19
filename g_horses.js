// OUTPLAY · Corse di cavalli simulate: una corsa ogni 10 minuti, uguale per tutti. Il risultato lo decide il server.
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc, fmt = A.fmt;
  const SIM = window.OP_SIM;
  let H = { doc: null, sub: null, stake: 50, mode: 'win', exa: [], playing: 0, tm: 0, anim: false, lastShown: 0 };
  const raceNext = () => Math.floor(Date.now() / 600000) + 1;
  const startOf = (r) => r * 600000;
  const closes = (r) => startOf(r) - 30000;
  function wal() { const w = A.wallet; if (w.bp == null) { w.bp = 1000; w.bpDay = A.today(); w.bets = []; } if (!w.hb) w.hb = []; return w; }
  const exaOdd = (c, i, j) => { const p = c[i].p * c[j].p / (1 - c[i].p); return Math.max(2, Math.min(999, Math.round(100 / (p * 1.2)) / 100)); };

  // ---------- dati ----------
  function subscribe() {
    if (H.sub || !A.db) return;
    try {
      H.sub = A.db.doc('sim/horses').onSnapshot((s) => {
        if (!s.exists) return; const d = s.data(); if (!(d.race > 0)) return;
        const prev = H.doc; H.doc = { race: +d.race, order: (d.order || []).map((x) => +x).slice(0, 8), times: (d.times || []).map((x) => +x).slice(0, 8), at: +d.at || 0, hist: (Array.isArray(d.hist) ? d.hist : []).slice(0, 12) };
        settle();
        if (A.S.view !== 'corse') return;
        const fresh = Date.now() - H.doc.at < 45000;
        if (prev && prev.race < H.doc.race && fresh) play(); else if (!prev && fresh) play(); else if (!H.anim) A.render();
      }, () => {});
    } catch (e) { /* niente db */ }
  }
  function settle() {
    const w = wal(), d = H.doc; if (!d || !w.hb.length) return; let changed = false;
    w.hb.forEach((b) => {
      if (b.st !== 'open') return;
      let top = null;
      if (b.race === d.race) top = d.order.slice(0, 3); else { const h = d.hist.find((x) => +x.race === b.race); if (h) top = (h.order || []).map((x) => +x); else if (b.race < d.race - 11) { b.st = 'void'; w.bp += b.stake; changed = true; return; } }
      if (!top) return;
      if (H.anim && b.race === d.race) return; // aspetto la fine dell'animazione
      const won = b.type === 'win' ? top[0] === b.sel[0] : b.type === 'place' ? top.includes(b.sel[0]) : top[0] === b.sel[0] && top[1] === b.sel[1];
      b.st = won ? 'won' : 'lost'; changed = true;
      if (won) { const pay = Math.round(b.stake * b.odd); w.bp += pay; w.bpNet = (w.bpNet || 0) + pay - b.stake; A.toast('Corsa ' + (b.race % 1000) + ': vinta! +' + fmt(pay) + ' punti'); } else w.bpNet = (w.bpNet || 0) - b.stake;
    });
    if (changed) { w.hb = w.hb.slice(-30); A.saveMe(); }
  }
  function bet(type, sel, odd) {
    const w = wal(), r = raceNext();
    if (Date.now() > closes(r)) { A.toast('Puntate chiuse: la corsa sta per partire'); return; }
    if (w.bp < H.stake) { A.toast('Punti Bet insufficienti'); return; }
    w.bp -= H.stake; w.hb.push({ race: r, type, sel, stake: H.stake, odd, st: 'open', at: Date.now() }); A.saveMe();
    const c = SIM.card(r);
    A.toast((type === 'win' ? 'Vincente' : type === 'place' ? 'Piazzato' : 'Accoppiata') + ': ' + sel.map((i) => c[i].name).join(' → ') + ' · ' + fmt(H.stake) + ' punti');
    A.render();
  }

  // ---------- pista ----------
  const LANES = 8, TRACK = (k) => { const inset = 14 + k * 5.2; return { x: inset, y: inset, w: 360 - inset * 2, h: 220 - inset * 2, r: 80 - k * 5.2 }; };
  function lanePath(k) { const t = TRACK(k); return 'M' + (180) + ' ' + (t.y + t.h) + ' H' + (t.x + t.r) + ' A' + t.r + ' ' + t.r + ' 0 0 1 ' + t.x + ' ' + (t.y + t.h - t.r) + ' V' + (t.y + t.r) + ' A' + t.r + ' ' + t.r + ' 0 0 1 ' + (t.x + t.r) + ' ' + t.y + ' H' + (t.x + t.w - t.r) + ' A' + t.r + ' ' + t.r + ' 0 0 1 ' + (t.x + t.w) + ' ' + (t.y + t.r) + ' V' + (t.y + t.h - t.r) + ' A' + t.r + ' ' + t.r + ' 0 0 1 ' + (t.x + t.w - t.r) + ' ' + (t.y + t.h) + ' Z'; }
  function horse(h, k) {
    return '<g id="hh' + h.i + '" transform="translate(180 200)"><g class="hb"><ellipse cx="0" cy="0" rx="9" ry="3.6" fill="#5A3A22"/><ellipse cx="9.5" cy="0" rx="3.4" ry="2" fill="#4A2E1A"/><path d="M-9 0 L-14 -1.5 L-13 1.5 Z" fill="#2A1A0E"/><rect x="-4" y="-3.2" width="7" height="6.4" rx="2" fill="' + h.silk[0] + '"/><circle cx="1" cy="0" r="2.3" fill="' + h.silk[1] + '"/></g><text x="0" y="-6" text-anchor="middle" font-family="Anton" font-size="6.5" fill="#F2F0EB">' + (h.i + 1) + '</text></g>';
  }
  function trackSvg(card) {
    let lanes = ''; for (let k = 0; k <= LANES; k++) lanes += '<path d="' + lanePath(k - 0.5) + '" fill="none" stroke="#E8E2D0" stroke-opacity="' + (k === 0 || k === LANES ? 0.7 : 0.08) + '" stroke-width="' + (k === 0 || k === LANES ? 1.2 : 0.5) + '"/>';
    return '<svg id="hsvg" viewBox="0 0 360 220" class="ho-track" aria-label="Pista">' +
      '<defs><radialGradient id="hgrass" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#1F5A2E"/><stop offset="1" stop-color="#0F3018"/></radialGradient><pattern id="hturf" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#7A5634"/><circle cx="3" cy="4" r=".7" fill="#5E4026"/><circle cx="8" cy="8" r=".6" fill="#8A6440"/></pattern></defs>' +
      '<rect width="360" height="220" fill="url(#hgrass)"/>' +
      '<path d="' + lanePath(-0.5) + ' ' + lanePath(LANES - 0.5) + '" fill="url(#hturf)" fill-rule="evenodd"/>' + lanes +
      '<text x="180" y="112" text-anchor="middle" font-family="Anton" font-size="18" letter-spacing="6" fill="#F2F0EB" fill-opacity=".08">OUTPLAY DERBY</text>' +
      '<line x1="180" y1="' + (220 - 14 + 2) + '" x2="180" y2="' + (220 - 14 - LANES * 5.2 - 2) + '" stroke="#F2F0EB" stroke-width="1.5" stroke-dasharray="2 1.5"/>' +
      '<path d="' + Array.from({ length: LANES }, (_, k) => lanePath(k)).join(' ') + '" fill="none" stroke="none"/>' +
      Array.from({ length: LANES }, (_, k) => '<path id="hl' + k + '" d="' + lanePath(k) + '" fill="none" stroke="none"/>').join('') +
      card.map((h, k) => horse(h, k)).join('') + '</svg>';
  }
  function curve(card, times, race) {
    const r = SIM.rng(race * 31 + 7);
    return card.map((h, i) => { const T = times[i], k = 1.2 + r() * 1.6, ph = r() * 6.28, amp = 0.012 + r() * 0.02; return (t) => { const u = Math.min(1, t / T); return Math.min(1, Math.max(0, u + amp * Math.sin(u * Math.PI * k + ph) * Math.sin(u * Math.PI))); }; });
  }
  async function play() {
    if (H.anim || !H.doc) return;
    const d = H.doc, race = d.race, card = SIM.card(race);
    const times = Array(8).fill(40); d.order.forEach((hi, k) => { times[hi] = d.times[k] || 38; });
    H.anim = true; H.playRace = race; A.render();
    const svg = document.getElementById('hsvg'); if (!svg) { H.anim = false; return; }
    const paths = Array.from({ length: LANES }, (_, k) => document.getElementById('hl' + k)), lens = paths.map((p) => p.getTotalLength());
    const fn = curve(card, times, race), comm = document.getElementById('hcomm');
    const t0 = Math.min(Date.now(), d.at + 1000), maxT = Math.max(...times) + 1.5;
    const lines = []; let lastLine = 0;
    const say = (txt) => { if (lines[0] && lines[0].slice(0, 12) === txt.slice(0, 12)) lines.shift(); lines.unshift(txt); if (comm) comm.innerHTML = lines.slice(0, 3).map((l, k) => '<p style="opacity:' + (1 - k * 0.35) + '">' + esc(l) + '</p>').join(''); };
    say('Partiti! Gli 8 cavalli escono dalle gabbie.');
    await new Promise((res) => {
      const step = () => {
        if (A.S.view !== 'corse') { res(); return; }
        const t = (Date.now() - t0) / 1000;
        const pos = card.map((h, i) => fn[i](t));
        card.forEach((h, i) => {
          const L = lens[i], at = Math.min(L, pos[i] * L), p = paths[i].getPointAtLength(at), p2 = paths[i].getPointAtLength(Math.min(L, at + 2));
          const ang = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI;
          const g = document.getElementById('hh' + h.i); if (g) { g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')'); g.firstChild.setAttribute('transform', 'rotate(' + (pos[i] >= 1 ? 180 : ang.toFixed(1)) + ')'); }
        });
        if (t - lastLine > 5 && t < maxT - 3) {
          lastLine = t; const rank = card.map((h, i) => [i, pos[i]]).sort((a, b) => b[1] - a[1]);
          const a = card[rank[0][0]].name, b = card[rank[1][0]].name, c = card[rank[2][0]].name, frac = rank[0][1];
          say(frac < 0.3 ? 'In testa ' + a + ', subito dietro ' + b + '.' : frac < 0.6 ? 'Sulla curva comanda ' + a + ' davanti a ' + b + ' e ' + c + '.' : frac < 0.85 ? 'Ultima curva! ' + a + ' resiste, ' + b + ' attacca!' : 'Rettilineo finale: ' + a + ' e ' + b + ' testa a testa!');
        }
        if (t >= maxT) { res(); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    const w1 = card[d.order[0]], gap = (d.times[1] || 99) - (d.times[0] || 0);
    if (gap < 0.08 && A.S.view === 'corse') { H.photo = true; say('Fotofinish!'); A.render(); await C.sleep(2600); H.photo = false; }
    say('Vince ' + w1.name + '!');
    H.anim = false; H.lastShown = race; settle(); if (A.S.view === 'corse') A.render();
  }

  // ---------- viste ----------
  function vCorse() {
    subscribe(); clock();
    const w = wal(), r = raceNext(), card = SIM.card(r), open = Date.now() < closes(r);
    const showRace = H.anim && H.playRace ? SIM.card(H.playRace) : null, d = H.doc;
    const last = d ? SIM.card(d.race) : null;
    const mine = w.hb.filter((b) => b.race === r && b.st === 'open');
    const recent = w.hb.filter((b) => b.st !== 'open').slice(-5).reverse();
    const stakes = [10, 25, 50, 100, 250];
    let html = '<div class="stack fade" style="--g:14px"><div class="row" style="align-items:flex-end"><div><a class="lbl" href="#casino">← Casino</a><h1 class="h-m" style="font-size:38px;margin-top:8px">Corse</h1></div><div style="text-align:right"><b style="font:400 30px/1 var(--D)">' + fmt(w.bp) + '</b><div class="lbl" style="font-size:11px">Punti Bet</div></div></div>';
    if (showRace) {
      html += '<div class="ho-wrap">' + trackSvg(showRace) + (H.photo ? '<div class="ho-photo"><b>FOTOFINISH</b><span>' + esc(showRace[d.order[0]].name) + ' per un naso</span></div>' : '') + '</div><div id="hcomm" class="ho-comm"></div>' + showRace.map((h) => '<span class="ho-chip"><i style="background:' + h.silk[0] + ';border-color:' + h.silk[1] + '"></i>' + (h.i + 1) + ' ' + esc(h.name) + '</span>').join('') + '</div>';
      return html;
    }
    if (last && H.lastShown === d.race) {
      html += '<section class="ho-res"><p class="lbl acc" style="margin:0">Arrivo corsa ' + (d.race % 1000) + '</p>' + d.order.slice(0, 3).map((hi, k) => '<div class="row"><span><b class="ho-pos">' + (k + 1) + '</b><i class="ho-silk" style="background:' + last[hi].silk[0] + ';border-color:' + last[hi].silk[1] + '"></i>' + esc(last[hi].name) + '</span><span class="muted">' + (d.times[k] || 0).toFixed(2) + 's</span></div>').join('') + '</section>';
    }
    html += '<div class="ho-next"><div><p class="lbl" style="margin:0">Prossima corsa · ' + new Date(startOf(r)).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + '</p><b id="hcount" style="font:400 40px/1 var(--D)">–</b></div><span class="muted" style="font-size:12px;text-align:right">1.600 metri · erba<br>puntate chiuse 30 s prima</span></div>';
    html += '<div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + [['win', 'Vincente'], ['place', 'Piazzato'], ['exa', 'Accoppiata']].map(([v, l]) => '<button data-act="hmode" data-v="' + v + '" class="' + (H.mode === v ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
    html += '<p class="muted" style="margin:0;font-size:13px">' + (H.mode === 'win' ? 'Indovina il vincitore.' : H.mode === 'place' ? 'Il cavallo deve arrivare tra i primi 3.' : 'Primo e secondo nell’ordine esatto: tocca prima il primo, poi il secondo.') + '</p>';
    html += '<div class="row" style="gap:6px;justify-content:flex-start;flex-wrap:wrap"><span class="lbl" style="margin-right:4px">Puntata</span>' + stakes.map((s) => '<button class="ho-st' + (H.stake === s ? ' on' : '') + '" data-act="hstake" data-v="' + s + '">' + s + '</button>').join('') + '</div>';
    html += '<div class="ho-card">' + card.map((h) => {
      const sel = H.exa.indexOf(h.i);
      const btn = H.mode === 'win' ? '<button class="bt-o" data-act="hbet" data-v="win|' + h.i + '" ' + (open ? '' : 'disabled') + '><small>Vinc.</small>' + h.odd.toFixed(2) + '</button>' : H.mode === 'place' ? '<button class="bt-o" data-act="hbet" data-v="place|' + h.i + '" ' + (open ? '' : 'disabled') + '><small>Piazz.</small>' + h.place.toFixed(2) + '</button>' : '<button class="bt-o' + (sel >= 0 ? ' on' : '') + '" data-act="hexa" data-v="' + h.i + '" ' + (open ? '' : 'disabled') + '><small>' + (sel === 0 ? '1°' : sel === 1 ? '2°' : 'Scegli') + '</small>' + (sel >= 0 ? '✓' : '+') + '</button>';
      return '<div class="ho-row"><span class="ho-num" style="background:' + h.silk[0] + ';color:' + h.silk[1] + '">' + (h.i + 1) + '</span><span class="ho-info"><b>' + esc(h.name) + '</b><small>' + esc(h.jockey) + ' · forma ' + h.form.split('').join('-') + ' · ' + h.rating + '</small><i class="ho-bar"><i style="width:' + Math.round((h.rating - 65) / 32 * 100) + '%"></i></i></span>' + btn + '</div>';
    }).join('') + '</div>';
    if (H.mode === 'exa' && H.exa.length === 2) { const o = exaOdd(card, H.exa[0], H.exa[1]); html += '<button class="btn c" data-act="hexago"><span>Accoppiata ' + esc(card[H.exa[0]].name) + ' → ' + esc(card[H.exa[1]].name) + ' · ' + o.toFixed(2) + '</span></button>'; }
    if (mine.length) html += '<section class="stack" style="--g:6px"><p class="lbl">Le tue puntate su questa corsa</p>' + mine.map((b) => '<div class="row bt-ss"><span>' + ({ win: 'Vincente', place: 'Piazzato', exa: 'Accoppiata' }[b.type]) + ': ' + b.sel.map((i) => esc(card[i].name)).join(' → ') + '</span><b>' + fmt(b.stake) + ' × ' + b.odd.toFixed(2) + '</b></div>').join('') + '</section>';
    if (recent.length) html += '<section class="stack" style="--g:6px"><p class="lbl">Ultime puntate</p>' + recent.map((b) => { const c = SIM.card(b.race); return '<div class="row bt-ss"><span>' + (b.st === 'won' ? '✓ ' : b.st === 'lost' ? '✕ ' : '○ ') + b.sel.map((i) => esc(c[i].name)).join(' → ') + '</span><b class="' + (b.st === 'won' ? 'acc' : 'muted') + '">' + (b.st === 'won' ? '+' + fmt(Math.round(b.stake * b.odd)) : b.st === 'void' ? 'rimborsata' : '−' + fmt(b.stake)) + '</b></div>'; }).join('') + '</section>';
    html += '<p class="muted" style="margin:0;font-size:12px">Corse simulate: una ogni 10 minuti, uguale per tutti. Il risultato lo decide il server al via, in base alla forma dei cavalli e a una parte di caso. Punti Bet gratuiti, senza valore.</p></div>';
    return html;
  }
  function clock() {
    clearInterval(H.tm);
    H.tm = setInterval(() => {
      if (A.S.view !== 'corse' || H.anim) return;
      const r = raceNext(), el = document.getElementById('hcount'); if (!el) return;
      const left = closes(r) - Date.now();
      el.textContent = left > 0 ? Math.floor(left / 60000) + ':' + String(Math.floor(left / 1000) % 60).padStart(2, '0') : 'Al via…';
      if (left <= 0 && !el.dataset.closed) { el.dataset.closed = 1; A.render(); }
    }, 500);
  }

  G.views.corse = vCorse;
  G.busy.push(() => A.S.view === 'corse' && H.anim);
  G.routes.push((h) => { if (h !== 'corse') clearInterval(H.tm); else setTimeout(() => { if (H.doc && Date.now() - H.doc.at < 40000 && H.lastShown !== H.doc.race) play(); }, 300); });
  G.acts.hmode = (v) => { H.mode = v; H.exa = []; A.render(); };
  G.acts.hstake = (v) => { H.stake = +v; A.render(); };
  G.acts.hbet = (v) => { const [t, i] = v.split('|'), c = SIM.card(raceNext()), h = c[+i]; bet(t, [+i], t === 'win' ? h.odd : h.place); };
  G.acts.hexa = (v) => { const i = +v, k = H.exa.indexOf(i); if (k >= 0) H.exa.splice(k, 1); else if (H.exa.length < 2) H.exa.push(i); else H.exa = [H.exa[0], i]; A.render(); };
  G.acts.hexago = () => { if (H.exa.length !== 2) return; const c = SIM.card(raceNext()); bet('exa', H.exa.slice(), exaOdd(c, H.exa[0], H.exa[1])); H.exa = []; };
});
