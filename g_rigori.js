// OUTPLAY · Rigori: porta in 6 settori, tiro e tuffo scelti nello stesso momento
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc;
  const GX = 60, GW = 240, GY = 92, GH = 100; // porta
  const SPOT = { x: 180, y: 282 };
  const secC = (s) => ({ x: GX + ((s % 3) + 0.5) * (GW / 3), y: GY + (Math.floor(s / 3) + 0.5) * (GH / 2) });
  const SNAME = ['Alto a sinistra', 'Alto centrale', 'Alto a destra', 'Basso a sinistra', 'Basso centrale', 'Basso a destra'];
  let R = null, ui = { n: 1, lvl: 'mid' }, tmr = 0;

  // ---------- scena ----------
  function crowd() {
    const r = C.rng(77), out = [];
    for (let row = 0; row < 7; row++) for (let i = 0; i < 46; i++) {
      const x = i * 8 + (row % 2) * 4 + r() * 2, y = 12 + row * 8 + r() * 2, c = r();
      const col = c < 0.12 ? 'var(--f)' : c < 0.3 ? '#C9C2B4' : c < 0.55 ? '#5A5650' : '#34312D';
      out.push('<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (1.6 + r() * 0.9).toFixed(2) + '" fill="' + col + '"/>');
    }
    return out.join('');
  }
  const CROWD = crowd();
  function person(p, role) {
    const a = p.av || {}, j = A.pal(p.fac).acc, skin = a.skin || '#C68E62', hair = a.hair === 'bald' ? null : (a.hairC || '#16110F');
    const head = '<circle cx="0" cy="-46" r="9" fill="' + skin + '"/>' + (hair ? '<path d="M-9 -47 C-9 -58 9 -58 9 -47 C6 -51 -6 -51 -9 -47 Z" fill="' + hair + '"/>' : '');
    if (role === 'keep') return '<g id="rk">' +
      '<path d="M-10 0 L-13 36 L-6 37 L-2 6 L2 6 L6 37 L13 36 L10 0 Z" fill="#0B0B0B"/><rect x="-14" y="34" width="9" height="5" rx="2" fill="#F2F0EB"/><rect x="5" y="34" width="9" height="5" rx="2" fill="#F2F0EB"/>' +
      '<path d="M-17 -34 C-10 -38 10 -38 17 -34 L14 2 L-14 2 Z" fill="' + j + '"/><path d="M-17 -34 L-30 -48 M17 -34 L30 -48" stroke="' + j + '" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="-31" cy="-50" r="6" fill="#F2F0EB"/><circle cx="31" cy="-50" r="6" fill="#F2F0EB"/>' + head + '</g>';
    return '<g id="rs"><path d="M-30 70 C-30 30 -20 8 0 8 C20 8 30 30 30 70 Z" fill="' + j + '"/><text x="0" y="46" text-anchor="middle" font-family="Anton" font-size="22" fill="' + A.pal(p.fac).on + '">10</text><text x="0" y="22" text-anchor="middle" font-family="IBM Plex Sans Condensed" font-weight="600" font-size="7" letter-spacing="1" fill="' + A.pal(p.fac).on + '">' + esc(String(p.nick).toUpperCase().slice(0, 12)) + '</text><circle cx="0" cy="-4" r="13" fill="' + skin + '"/>' + (hair ? '<path d="M-13 -5 C-13 -21 13 -21 13 -5 C9 -2 -9 -2 -13 -5 Z" fill="' + hair + '"/>' : '') + '</g>';
  }
  function scene() {
    const shooter = R.cur.shooter === 'me' ? C.meInfo() : R.opp, keeper = R.cur.shooter === 'me' ? R.opp : C.meInfo();
    let net = ''; for (let x = GX + 6; x < GX + GW; x += 8) net += 'M' + x + ' ' + (GY + 4) + ' L' + (x + (x - 180) * -0.06) + ' ' + (GY + GH - 4);
    for (let y = GY + 6; y < GY + GH; y += 8) net += 'M' + (GX + 6) + ' ' + y + ' H' + (GX + GW - 6);
    const secs = [0, 1, 2, 3, 4, 5].map((s) => { const x = GX + (s % 3) * (GW / 3), y = GY + Math.floor(s / 3) * (GH / 2); return '<g class="rsec' + (R && R.see && R.see.includes(s) ? ' see' : '') + (R && R.see && !R.see.includes(s) ? ' nosee' : '') + '" data-act="rsec" data-v="' + s + '" role="button" aria-label="' + SNAME[s] + '"><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (GW / 3 - 4) + '" height="' + (GH / 2 - 4) + '"/><text x="' + (x + GW / 6) + '" y="' + (y + GH / 4 + 6) + '" text-anchor="middle">' + (s + 1) + '</text></g>'; }).join('');
    let stripes = ''; let y0 = 86; for (let i = 0; i < 10; i++) { const h = 10 + i * 4.5; stripes += '<rect x="0" y="' + y0 + '" width="360" height="' + h + '" fill="' + (i % 2 ? '#0E3A20' : '#0C321C') + '"/>'; y0 += h; }
    return '<svg id="rsc" viewBox="0 0 360 330" style="width:100%;display:block;background:#05070C" aria-label="Porta divisa in sei settori">' +
      '<defs><radialGradient id="rgl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6DA" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6DA" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="rbm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6DA" stop-opacity=".16"/><stop offset="1" stop-color="#FFF6DA" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="rbl" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#B9B5AC"/></radialGradient>' +
      '<radialGradient id="rbg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="360" height="86" fill="#07090F"/><g id="rcrowd" opacity=".75">' + CROWD + '</g>' +
      '<polygon points="20,4 70,4 210,330 -60,330" fill="url(#rbm)"/><polygon points="290,4 340,4 420,330 150,330" fill="url(#rbm)"/>' +
      '<circle cx="45" cy="6" r="34" fill="url(#rgl)"/><circle cx="315" cy="6" r="34" fill="url(#rgl)"/>' +
      '<rect x="0" y="70" width="360" height="16" fill="#0A0A0A"/><text x="180" y="82" text-anchor="middle" font-family="Anton" font-size="11" letter-spacing="6" fill="var(--ft)" opacity=".9">OUTPLAY · OUTPLAY · OUTPLAY · OUTPLAY · OUTPLAY</text>' +
      stripes +
      '<g fill="none" stroke="#E8E4DA" stroke-opacity=".75" stroke-width="1.4"><path d="M0 192 H360"/><path d="M110 192 L96 214 H264 L250 192"/><path d="M28 192 L-20 300 M332 192 L380 300"/><path d="M128 300 C150 312 210 312 232 300"/></g><ellipse cx="' + SPOT.x + '" cy="' + (SPOT.y + 6) + '" rx="4" ry="1.6" fill="#E8E4DA" opacity=".8"/>' +
      '<rect x="' + (GX + 8) + '" y="' + (GY + 6) + '" width="' + (GW - 16) + '" height="' + (GH - 8) + '" fill="#0A0E0B" opacity=".55"/>' +
      '<path d="' + net + '" stroke="#E8E4DA" stroke-opacity=".22" stroke-width=".7" fill="none"/>' +
      '<ellipse id="rbulge" cx="180" cy="140" rx="0" ry="0" fill="url(#rbg)"/>' +
      '<g id="rkw" transform="translate(180 154)">' + person(keeper, 'keep') + '</g>' +
      '<g id="rsecs">' + secs + '</g>' +
      '<path d="M' + GX + ' 192 V' + GY + ' H' + (GX + GW) + ' V192" fill="none" stroke="#F4F2EC" stroke-width="5" stroke-linejoin="miter"/><path d="M' + (GX + 2.5) + ' 192 V' + GY + '" stroke="#000" stroke-opacity=".25" stroke-width="1.5"/>' +
      '<ellipse id="rshadow" cx="' + SPOT.x + '" cy="' + (SPOT.y + 8) + '" rx="9" ry="2.5" fill="#000" opacity=".5"/>' +
      '<g id="rball" transform="translate(' + SPOT.x + ' ' + SPOT.y + ')"><circle r="9" fill="url(#rbl)"/><path d="M0 -4 L3.8 -1.2 L2.4 3.2 L-2.4 3.2 L-3.8 -1.2 Z" fill="#1A1A1A"/><path d="M0 -9 V-4 M8.5 -2.8 L3.8 -1.2 M5.3 7.3 L2.4 3.2 M-5.3 7.3 L-2.4 3.2 M-8.5 -2.8 L-3.8 -1.2" stroke="#1A1A1A" stroke-width="1"/></g>' +
      '<g id="rsw" transform="translate(132 286)">' + person(shooter, 'shoot') + '</g>' +
      '<text id="rflash" x="180" y="150" text-anchor="middle" font-family="Anton" font-size="64" fill="var(--ft)" opacity="0" style="paint-order:stroke" stroke="#05070C" stroke-width="6"></text>' +
      '</svg>';
  }

  // ---------- stato e regole ----------
  const shooterOf = (k) => ((k % 2 === 0) === (R.first === 'me') ? 'me' : 'opp');
  function tally() {
    const t = { me: { s: 0, g: 0, list: [] }, opp: { s: 0, g: 0, list: [] } };
    R.kicks.forEach((k) => { const x = t[k.shooter]; x.s++; if (k.goal || k.v < 0) x.g += (k.v != null ? k.v : 1); x.list.push(k.goal); });
    t.me.g = Math.round((t.me.g + ((R.extra && R.extra.me) || 0)) * 10) / 10; t.opp.g = Math.round((t.opp.g + ((R.extra && R.extra.opp) || 0)) * 10) / 10;
    return t;
  }
  function decided() {
    const t = tally(), a = t.me, b = t.opp;
    const mx = R.pp && (!R.pp.used || R.oppPP !== 'used') ? 3 : 1;
    if (a.s <= 5 && b.s <= 5) { if (a.g + (5 - a.s) * mx < b.g) return 'l'; if (b.g + (5 - b.s) * mx < a.g) return 'w'; }
    if (a.s >= 5 && a.s === b.s && a.g !== b.g) return a.g > b.g ? 'w' : 'l';
    return null;
  }
  function dots(list, n) { let s = ''; for (let i = 0; i < n; i++) { const v = list[i]; s += '<span style="display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;margin-right:5px;font-size:12px;font-weight:700;' + (v === true ? 'background:var(--f);color:var(--fo)' : v === false ? 'background:#3A1414;color:#E5484D' : 'border:1px solid #3A3A3A') + '">' + (v === true ? '✓' : v === false ? '✕' : '') + '</span>'; } return s; }
  function board() {
    const t = tally(), n = Math.max(5, t.me.s, t.opp.s);
    return '<div class="row"><span style="display:flex;align-items:center;gap:10px;min-width:0">' + A.av(A.me.av, A.me.fac, 30, A.me.frame) + '<b style="font:400 18px/1 var(--D);text-transform:uppercase">Tu</b></span><span>' + dots(t.me.list, n) + '</span></div>' +
      '<div class="row" style="margin-top:8px"><span style="display:flex;align-items:center;gap:10px;min-width:0">' + A.av(R.opp.av, R.opp.fac, 30, R.opp.frame) + '<b style="font:400 18px/1 var(--D);text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(R.opp.nick) + '</b></span><span>' + dots(t.opp.list, n) + '</span></div>';
  }
  function head() { const t = tally(); return '<span style="font:400 54px/1 var(--D)">' + t.me.g + '<span style="color:#555"> – </span>' + t.opp.g + '</span>'; }

  // ---------- viste ----------
  function vMode() {
    return C.modeView({ key: 'rigori', kicker: 'Calcio · 1v1', title: 'Rigori', desc: 'Porta divisa in 6 settori. Quando tiri scegli dove calciare, quando pari scegli dove tuffarti: l’avversario fa lo stesso nello stesso momento. Se il settore coincide è parata. 5 tiri a testa, poi a oltranza.', n: 1, lvl: ui.lvl, actL: 'rlvl', actBot: 'rbot', actSeek: 'rseek',
      hero: '<div style="border:1px solid var(--hl);overflow:hidden">' + heroSvg() + '</div>' });
  }
  function heroSvg() {
    return '<svg viewBox="0 0 360 150" style="width:100%;display:block;background:#05070C" aria-hidden="true"><defs><radialGradient id="hg1" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFF6DA" stop-opacity=".25"/><stop offset="1" stop-color="#FFF6DA" stop-opacity="0"/></radialGradient></defs><rect width="360" height="150" fill="url(#hg1)"/><rect y="104" width="360" height="46" fill="#0C321C"/><path d="M0 110 H360" stroke="#E8E4DA" stroke-opacity=".6"/><path d="M70 110 V36 H290 V110" fill="none" stroke="#F4F2EC" stroke-width="5"/>' +
      [0, 1, 2, 3, 4, 5].map((s) => { const x = 70 + (s % 3) * 73.3, y = 36 + Math.floor(s / 3) * 37; return '<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="67" height="31" fill="var(--f)" fill-opacity="' + (s === 2 ? '.5' : '.07') + '" stroke="var(--f)" stroke-opacity=".5"/><text x="' + (x + 36.6) + '" y="' + (y + 25) + '" text-anchor="middle" font-family="Anton" font-size="18" fill="' + (s === 2 ? 'var(--fo)' : '#6A6A6A') + '">' + (s + 1) + '</text>'; }).join('') + '</svg>';
  }
  function vGame() {
    if (!R) return vMode();
    if (R.phase === 'wait') return '<div class="stack fade"><p class="lbl acc">Rigori · online</p><h1 class="h-l">Entro in campo…</h1><p class="sub">Aspetto che l’avversario sia nella stanza.</p><button class="ghost" data-act="rleave">Annulla</button></div>';
    const t = tally(), res = R.res;
    return '<div class="stack fade" style="--g:14px">' +
      '<div class="row" style="align-items:flex-end"><div><p class="lbl acc" style="margin:0">' + (R.mode === 'online' ? 'Rigori · classificata' : 'Rigori · bot ' + C.LEVELS[R.lvl].toLowerCase()) + '</p><h1 id="rtitle" class="h-m" style="margin-top:6px;font-size:34px">' + (res ? '' : R.cur.shooter === 'me' ? 'Tira' : 'Para') + '</h1></div><div id="rhead">' + head() + '</div></div>' +
      '<div style="position:relative;border:1px solid var(--hl);overflow:hidden">' + scene() + '<div style="position:absolute;left:0;right:0;bottom:0;height:3px;background:#1E1E1E"><div id="rbar" style="height:3px;background:var(--f);width:100%"></div></div></div>' +
      '<p id="rhint" class="muted" style="margin:0">' + (res ? '' : hint()) + '</p>' +
      '<div id="rboard">' + board() + '</div>' +
      (!res && R.pp ? C.pp.btn(R.pp) : '') +
      (res ? C.endBlock({ res, kicker: 'Rigori', score: t.me.g + ' – ' + t.opp.g, delta: R.delta, bonus: R.bonus, note: R.note, again: 'ragain', back: 'rleave' }) : '<button class="ghost" data-act="rleave">' + (R.mode === 'online' ? 'Arrenditi ed esci' : 'Esci') + '</button>') +
      '</div>';
  }
  const hint = () => R.cur.mine != null ? 'Scelto: ' + SNAME[R.cur.mine].toLowerCase() + '. Aspetto ' + (R.mode === 'online' ? 'l’avversario' : 'il bot') + '…' : (R.cur.shooter === 'me' ? 'Tocca il settore dove vuoi calciare.' : 'Tocca il settore dove vuoi tuffarti.') + ' Hai 7 secondi.';

  // ---------- partita ----------
  function newKick(retry) {
    const k = retry ? R.cur.k : R.kicks.length;
    R.cur = { k, shooter: retry ? R.cur.shooter : shooterOf(R.kicks.length), mine: null, theirs: null, salt: '', lockT: null, rt: retry ? (R.cur.rt || 0) + 1 : 0 };
    const short = R.shortNext || 0; R.shortNext = 0;
    R.deadline = Date.now() + (short ? Math.max(1500, 7000 - short * 1000) : 7000);
    R.see = null;
    if (R.mode === 'bot') { R.cur.pre = botPick(); if (R.seeLvl && R.seeLeft > 0) { R.seeLeft--; R.see = seeSet(R.cur.pre, R.seeLvl); if (!R.seeLeft) R.seeLvl = 0; } }
    if (R.pp && R.mode === 'bot' && R.kicks.length >= 3 && !R.botPPd) { R.botPPd = true; setTimeout(() => R && !R.res && C.pp.botTick(R.pp, R.opp.fac, R.opp.nick, true), 800); }
  }
  function seeSet(c, lvl) { const n = lvl >= 3 ? 1 : lvl === 2 ? 2 : 3, others = [0, 1, 2, 3, 4, 5].filter((s) => s !== c).sort(() => Math.random() - 0.5); return [c].concat(others.slice(0, n - 1)); }
  function ppInit() {
    R.extra = { me: 0, opp: 0 }; R.shortNext = 0; R.seeLvl = 0; R.seeLeft = 0; R.leak = null; R.botPPd = false; R.kv = {};
    R.pp = C.pp.ctx({
      key: 'rigori', online: R.mode === 'online', me: { fac: A.me.fac, nick: A.me.nick }, opps: [R.opp], mates: [],
      phase: () => R.kicks.length / 10,
      behind: () => { const t = tally(); return t.me.g < t.opp.g; },
      can: () => !R.res && !R.anim && R.cur && R.cur.mine == null,
      say: (pw, k) => say(pw, k),
      onApply: (pw, origin) => { if (origin === 'theirs' && (pw.f === 'occhio' || pw.f === 'indizio')) { R.leak = { lvl: pw.p.lvl || 1, left: pw.p.rep || 1 }; } if (origin !== 'mine') R.oppPP = 'used'; },
      hook: {
        time(who, s) { if (who === 'me' && s > 0) R.pp.M.me.goods.push({ add: s / 25 }); else if (who === 'me') shorten(-s); else if (s > 0) R.pp.M.them.goods.push({ add: s / 25 }); },
        freeze(who, s) { if (who === 'me') shorten(s); else R.botBlind = true; },
        hint(lvl, rep) { see(lvl, rep); },
        peek(lvl, rep) { see(lvl, rep); },
        scramble(who) { if (who === 'me') shorten(4); else R.botBlind = true; },
        glitch(who, s) { if (who === 'me') shorten(s); else R.botBlind = true; },
        now(who, f) { if (who === 'me') { R.extra.me += Math.round(f * 10) / 10; if (R.mode === 'online') C.send({ t: 'kx', v: Math.round(f * 10) / 10 }); } else R.extra.opp += Math.round(f * 10) / 10; redraw(); },
        undo() { R.pp.M.me.retries.push({ keep: 1 }); },
      },
    });
    C.pp.use(R.pp);
  }
  function shorten(s) { if (R.cur && R.cur.mine == null && !R.anim) R.deadline = Math.min(R.deadline, Date.now() + Math.max(1500, 7000 - s * 1000)); else R.shortNext = s; const h = document.getElementById('rhint'); if (h) h.textContent = 'Fretta! Hai meno tempo per scegliere.'; }
  function see(lvl, rep) {
    R.seeLvl = lvl; R.seeLeft = rep;
    if (R.mode === 'bot' && R.cur && R.cur.mine == null) { R.seeLeft--; R.see = seeSet(R.cur.pre, lvl); if (!R.seeLeft) R.seeLvl = 0; A.render(); }
  }
  function redraw() { const b = document.getElementById('rboard'); if (b) b.innerHTML = board(); const t = document.getElementById('rtitle'); if (t) t.innerHTML = head(); }
  function say(pw, k) {
    const p = C.pp.scale(pw.p, k || 1), f = pw.f;
    if (f === 'tempo') return [p.me && 'il prossimo gol vale +' + Math.round(p.me / 25 * 100) + '%', (p.opp || p.frz) && 'l’avversario deve scegliere di corsa'].filter(Boolean).join(', ');
    if (f === 'bonus') return p.now ? '+' + (Math.round(p.v * 10) / 10) + ' gol subito' : 'il prossimo gol vale +' + Math.round(100 * p.v) + '%' + (p.rep > 1 ? ' (×' + p.rep + ')' : '');
    if (f === 'indizio' || f === 'occhio') return p.lvl >= 3 ? 'vedi la scelta dell’avversario' : 'restringi la scelta avversaria a ' + (p.lvl === 2 ? 2 : 3) + ' settori';
    if (f === 'scudo') return p.blk ? 'il prossimo gol avversario vale ' + Math.round(100 * (1 - p.blk)) + '%' : 'se ti parano, ripeti il tiro';
    if (f === 'doppio') return 'il prossimo gol vale ' + p.x;
    if (f === 'chance') return 'se ti parano, ripeti il tiro';
    if (f === 'sabot') return p.cut ? 'il prossimo gol avversario vale ' + Math.round(100 * (1 - p.cut)) + '%' : 'l’avversario deve scegliere di corsa';
    return pw.desc;
  }
  function start(o) {
    R = Object.assign({ kicks: [], res: null, delta: null, note: '' }, o); ppInit(); newKick();
    location.hash = '#rigori'; A.render(); loop();
  }
  function loop() {
    cancelAnimationFrame(tmr);
    const step = () => {
      if (!R || R.res || R.phase !== 'play') return;
      const bar = document.getElementById('rbar');
      const left = Math.max(0, R.deadline - Date.now());
      if (bar) bar.style.width = (R.cur.mine == null ? left / 70 : 0) + '%';
      if (left <= 0 && R.cur.mine == null && !R.anim) choose(Math.floor(Math.random() * 6), true);
      if (R.pp && !R.pp.used && !R.anim) { C.pp.auto(R.pp); R._tk = (R._tk || 0) + 1; if (R._tk % 10 === 0) C.pp.tick(R.pp); }
      tmr = requestAnimationFrame(step);
    };
    tmr = requestAnimationFrame(step);
  }
  function botPick() {
    const lvl = R.lvl, k = R.cur;
    if (k.shooter === 'opp') { const w = [1.3, 0.8, 1.3, 1.2, 0.7, 1.2]; let r = Math.random() * w.reduce((a, b) => a + b), i = 0; while ((r -= w[i]) > 0) i++; return i; }
    // il bot para: al livello difficile legge le tue abitudini
    const hist = R.myShots || [];
    if (lvl !== 'easy' && hist.length >= 2 && Math.random() < (lvl === 'hard' ? 0.45 : 0.2)) { const c = [0, 0, 0, 0, 0, 0]; hist.forEach((s) => c[s]++); return c.indexOf(Math.max(...c)); }
    return Math.floor(Math.random() * 6);
  }
  async function choose(s, auto) {
    const k = R.cur; if (!R || R.res || k.mine != null || R.anim) return;
    k.mine = s;
    document.querySelectorAll('#rsecs .rsec').forEach((g) => g.classList.toggle('pick', +g.dataset.v === s));
    const h = document.getElementById('rhint'); if (h) h.textContent = (auto ? 'Tempo scaduto: scelta casuale. ' : '') + hint();
    if (R.mode === 'bot') { await C.sleep(350 + Math.random() * 500); if (!R || R.cur !== k) return; k.theirs = R.botBlind ? Math.floor(Math.random() * 6) : (k.pre != null ? k.pre : botPick()); R.botBlind = false; resolve(); return; }
    if (R.leak && R.leak.left > 0) { R.leak.left--; C.send({ t: 'lk', k: k.k, rt: k.rt, set: seeSet(s, R.leak.lvl) }); if (!R.leak.left) R.leak = null; }
    k.salt = Math.random().toString(36).slice(2, 10);
    C.send({ t: 'lock', k: k.k, rt: k.rt || 0, h: C.hashN(s + ':' + k.salt) });
    maybeReveal();
  }
  function maybeReveal() { const k = R.cur; if (k.mine != null && k.lockT != null && !k.revSent) { k.revSent = true; C.send({ t: 'rev', k: k.k, rt: k.rt || 0, c: k.mine, s: k.salt }); } if (k.theirs != null && k.mine != null) resolve(); }
  function onMsg(peer, d) {
    if (!R || R.mode !== 'online') return;
    if (d.t === 'pp') { C.pp.incoming(R.pp, d, R.opp.nick); return; }
    if (d.t === 'ppnull') { C.pp.nulled(R.pp); return; }
    if (d.t === 'kx') { R.extra.opp += Math.max(-3, Math.min(3, +d.v || 0)); redraw(); return; }
    if (d.t === 'kv') { R.kv[d.k + ':' + (d.rt || 0)] = { v: Math.max(-1, Math.min(3, +d.v)), retry: !!d.retry }; return; }
    if (d.t === 'lk') { if (R.cur && R.cur.k === d.k && (R.cur.rt || 0) === (+d.rt || 0) && R.cur.mine == null && Array.isArray(d.set)) { R.see = d.set.map((x) => Math.floor(+x)).filter((x) => x >= 0 && x < 6).slice(0, 3); A.render(); } return; }
    if (!(d.k >= 0)) return;
    const bk = d.k + ':' + (d.rt || 0), b = (R.box[bk] = R.box[bk] || {});
    if (d.t === 'lock') b.h = +d.h; else if (d.t === 'rev') b.rev = d; else return;
    applyBox();
  }
  function applyBox() {
    const k = R && R.cur; if (!k || R.res) return;
    const b = R.box && R.box[k.k + ':' + (k.rt || 0)]; if (!b) return;
    if (b.h != null && k.lockT == null) k.lockT = b.h;
    if (b.rev && k.lockT != null && k.theirs == null) {
      const c = Math.floor(+b.rev.c); if (!(c >= 0 && c < 6) || C.hashN(c + ':' + String(b.rev.s)) !== k.lockT) { finish('w', 'L’avversario ha inviato una scelta non valida.'); return; }
      k.theirs = c;
    }
    maybeReveal();
  }
  async function resolve() {
    const k = R.cur; if (R.anim || k.done) return; k.done = true; R.anim = true;
    const shot = k.shooter === 'me' ? k.mine : k.theirs, dive = k.shooter === 'me' ? k.theirs : k.mine;
    if (k.shooter === 'me') (R.myShots = R.myShots || []).push(shot);
    const goal = shot !== dive;
    const bar = document.getElementById('rbar'); if (bar) bar.style.width = '0%';
    document.querySelectorAll('#rsecs .rsec').forEach((g) => g.classList.add('lock'));
    await animate(shot, dive, goal);
    if (!R || R.cur !== k) return;
    let v = goal ? 1 : 0, retry = false;
    const P = C.pp;
    if (k.shooter === 'me' || R.mode === 'bot') {
      const who = k.shooter === 'me' ? 'me' : 'them';
      if (goal) v = P.good(R.pp, who, 10) / 10;
      else { const r = P.bad(R.pp, who); if (r.retry || r.forgive) retry = true; else if (r.penalty) v = -r.penalty; }
      v = Math.round(v * 10) / 10;
      if (R.mode === 'online') C.send({ t: 'kv', k: k.k, rt: k.rt || 0, v, retry: retry ? 1 : 0 });
    } else {
      const key = k.k + ':' + (k.rt || 0); for (let i = 0; i < 30 && !R.kv[key]; i++) await C.sleep(100);
      if (!R || R.cur !== k) return;
      const got = R.kv[key]; if (got) { v = goal ? got.v : Math.min(0, got.v); retry = got.retry && !goal; }
    }
    if (retry) { const fl = document.getElementById('rflash'); if (fl) fl.textContent = 'SI RIPETE!'; await C.sleep(700); if (!R || R.cur !== k) return; newKick(true); R.anim = false; A.render(); loop(); if (R.mode === 'online') applyBox(); return; }
    R.kicks.push({ shooter: k.shooter, shot, dive, goal, v });
    if (goal && v !== 1) { const fl = document.getElementById('rflash'); if (fl) { fl.textContent = v > 1 ? 'GOL ×' + v + '!' : 'GOL (' + v + ')'; await C.sleep(600); } }
    const res = decided();
    if (res) { finish(res); return; }
    newKick(); R.anim = false; A.render(); loop(); if (R.mode === 'online') applyBox();
  }
  async function animate(shot, dive, goal) {
    const ball = document.getElementById('rball'), kw = document.getElementById('rkw'), sw = document.getElementById('rsw'), sh = document.getElementById('rshadow'), fl = document.getElementById('rflash'), bulge = document.getElementById('rbulge'), cr = document.getElementById('rcrowd');
    if (!ball) return;
    const t = secC(shot), dv = secC(dive);
    const jitter = { x: (Math.random() - 0.5) * 22, y: (Math.random() - 0.5) * 12 };
    const tx = t.x + jitter.x, ty = t.y + jitter.y;
    await C.tween(380, (e) => { sw.setAttribute('transform', 'translate(' + (132 + e * 30) + ' ' + (286 - e * 8) + ')'); });
    const dx = dv.x - 180, dy = dv.y - 154 + 6, side = dv.x < 150 ? -1 : dv.x > 210 ? 1 : 0, low = dive >= 3;
    const rot = side * (low ? 82 : 62), up = !side && !low;
    const keeper = C.tween(470, (e) => { kw.setAttribute('transform', 'translate(' + (180 + dx * e * (side ? 0.78 : 0.2)) + ' ' + (154 + (up ? -26 * Math.sin(e * Math.PI / 1.2) : dy * e * (side ? 0.6 : 0.3))) + ') rotate(' + rot * e + ')' + (!side && low ? ' scale(1 ' + (1 - 0.2 * e) + ')' : '')); });
    const stopAt = goal ? 1 : 0.86;
    const flight = C.tween(goal ? 560 : 480, (e) => {
      const u = e * stopAt, x = SPOT.x + (tx - SPOT.x) * u, y = SPOT.y + (ty - SPOT.y) * u - Math.sin(u * Math.PI) * 26;
      ball.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + e * 540 + ') scale(' + (1 - 0.5 * u) + ')');
      sh.setAttribute('cx', SPOT.x + (tx - SPOT.x) * u); sh.setAttribute('cy', SPOT.y + 8 + (192 - SPOT.y - 8) * u); sh.setAttribute('rx', 9 - 5 * u); sh.setAttribute('opacity', 0.5 - 0.3 * u);
    }, (t2) => 1 - Math.pow(1 - t2, 2));
    await Promise.all([keeper, flight]);
    if (goal) {
      bulge.setAttribute('cx', tx); bulge.setAttribute('cy', ty);
      cr.style.transition = 'opacity .15s'; cr.setAttribute('opacity', '1');
      fl.textContent = 'GOL!'; fl.setAttribute('fill', 'var(--ft)');
      await C.tween(520, (e) => { bulge.setAttribute('rx', 34 * Math.sin(e * Math.PI)); bulge.setAttribute('ry', 22 * Math.sin(e * Math.PI)); fl.setAttribute('opacity', Math.min(1, e * 3)); fl.setAttribute('font-size', 54 + 14 * e); });
    } else {
      const bx = tx + (tx < 180 ? -50 : 50) * (0.6 + Math.random() * 0.6), by = ty + 70;
      fl.textContent = 'PARATA!'; fl.setAttribute('fill', '#F2F0EB');
      await C.tween(520, (e) => { const x = tx * 0.86 + SPOT.x * 0.14 + (bx - tx) * e, y = (ty * 0.86 + SPOT.y * 0.14) + (by - ty) * e - Math.sin(e * Math.PI) * 30; ball.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + (540 + e * 300) + ') scale(.55)'); fl.setAttribute('opacity', Math.min(1, e * 3)); });
    }
    await C.sleep(900);
  }
  function finish(res, note) {
    if (!R || R.res) return;
    cancelAnimationFrame(tmr);
    const online = R.mode === 'online';
    const r = C.settle('rigori', res, R.opp.forza, 0.6, online, 8);
    R.res = res; R.delta = r.delta; R.bonus = r.bonus; R.note = note || r.note; R.anim = false;
    if (online) C.close(false);
    A.render();
  }

  // ---------- online ----------
  function onFound(m) {
    const oppId = Object.keys(m.players).find((id) => id !== m.myId), opp = m.players[oppId];
    R = { mode: 'online', phase: 'wait', opp, kicks: [], m, box: {} };
    location.hash = '#rigori'; A.render();
    C.open(m, {
      start: () => ({ first: m.order[Math.random() < 0.5 ? 0 : 1] }),
      onStart: (d) => { if (!R || R.phase !== 'wait') return; R.phase = 'play'; R.first = d.first === m.myId ? 'me' : 'opp'; R.kicks = []; R.res = null; ppInit(); newKick(); A.render(); loop(); applyBox(); },
      onMsg,
      onLeft: () => { if (R && !R.res && R.mode === 'online') finish('w', 'L’avversario ha lasciato la partita.'); },
      onFail: () => { R = null; A.render(); },
    });
  }

  // ---------- registrazione ----------
  G.views.rigori = vGame;
  G.busy.push(() => !!R && R.phase === 'play' && !R.res);
  G.playing.push(() => !!R && R.mode === 'online' && !R.res);
  G.routes.push((h) => { if (h !== 'rigori' && R) { if (R.mode === 'online' && !R.res && R.phase === 'play') { C.settle('rigori', 'l', R.opp.forza, 0.6, true); } if (R.mode === 'online') C.close(!R.res); cancelAnimationFrame(tmr); R = null; } });
  G.acts.rlvl = (v) => { ui.lvl = v; A.render(); };
  G.acts.rbot = () => start({ mode: 'bot', lvl: ui.lvl, opp: C.bot(1), first: Math.random() < 0.5 ? 'me' : 'opp', phase: 'play' });
  G.acts.rseek = () => C.seek('rigori', 1, onFound);
  G.acts.rsec = (v) => { if (R && R.phase === 'play' && !R.res) choose(+v); };
  G.acts.ragain = () => { if (!R) return; if (R.mode === 'bot') start({ mode: 'bot', lvl: R.lvl, opp: R.opp, first: R.first === 'me' ? 'opp' : 'me', phase: 'play' }); else { R = null; location.hash = '#rigori'; A.render(); C.seek('rigori', 1, onFound); } };
  G.acts.rleave = () => { if (R && R.mode === 'online' && !R.res && R.phase === 'play') { C.settle('rigori', 'l', R.opp.forza, 0.6, true); C.close(true); } else if (R && R.mode === 'online') C.close(true); cancelAnimationFrame(tmr); R = null; A.render(); };
  G.hub.push({ href: '#rigori', t: 'Rigori', h: '1v1 · calcio' });
  G.boardTabs.push(['rigori', 'Rigori']);
});
