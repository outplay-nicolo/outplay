// OUTPLAY · Passpartout: motore comune (animazioni, rete, modificatori) + schermata di presentazione.
// Ogni gioco crea un contesto con C.pp.ctx({...}) e traduce i poteri nel suo linguaggio.
window.OPG.reg(function (A, C) {
  const PP = window.OP_PP, esc = A.esc, G = C.G;
  const GL = {
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2.5"/>',
    plus: '<path d="M12 4v16M4 12h16"/><circle cx="12" cy="12" r="10" opacity=".35"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    x2: '<path d="M4 8l6 8M10 8l-6 8"/><path d="M13.5 9.5a2.5 2.5 0 0 1 5 0c0 2.5-5 4-5 6.5h5"/>',
    undo: '<path d="M8 6L4 10l4 4"/><path d="M4 10h10a6 6 0 0 1 0 12h-3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    mirror: '<path d="M12 3v18"/><path d="M9 7L3 12l6 5z"/><path d="M15 7l6 5-6 5z" opacity=".55"/>',
  };
  const glyph = (f, size, cls) => '<svg class="' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + GL[PP.FAM[f].glyph] + '</svg>';
  const ink = (c) => { const n = parseInt(c.slice(1), 16), L = 0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255); return L > 150 ? '#0A0A0A' : '#F4F1E8'; };
  const glow = (c) => { const n = parseInt(c.slice(1), 16), L = 0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255); return L < 60 ? '#9A9AA8' : c; };
  const of = (fac) => PP.of(fac);

  // ---------- animazioni ----------
  function burst(pw, who, sub) {
    const c = glow(pw.c), ov = document.createElement('div');
    ov.className = 'pp-ov'; ov.style.setProperty('--pc', c);
    let parts = ''; for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3, d = 120 + Math.random() * 140; parts += '<i style="--dx:' + (Math.cos(a) * d).toFixed(0) + 'px;--dy:' + (Math.sin(a) * d).toFixed(0) + 'px;--dl:' + (Math.random() * 120).toFixed(0) + 'ms;--sz:' + (3 + Math.random() * 5).toFixed(1) + 'px"></i>'; }
    ov.innerHTML = '<div class="pp-ring"></div><div class="pp-ring r2"></div><div class="pp-parts">' + parts + '</div><div class="pp-core">' + glyph(pw.f, 92, 'pp-gl') + '<p class="pp-who">' + esc(who) + '</p><h2 class="pp-nm">' + esc(pw.name) + '</h2><p class="pp-sub">' + esc(sub || pw.desc) + '</p></div>';
    document.body.appendChild(ov);
    if (navigator.vibrate) try { navigator.vibrate([18, 40, 30]); } catch (e) { /* niente */ }
    setTimeout(() => ov.classList.add('out'), 1250); setTimeout(() => ov.remove(), 1650);
  }
  function banner(pw, who, txt) {
    const c = glow(pw.c), b = document.createElement('div');
    b.className = 'pp-bn'; b.style.setProperty('--pc', c);
    b.innerHTML = glyph(pw.f, 30) + '<div><small>' + esc(who) + ' usa</small><b>' + esc(pw.name) + '</b><span>' + esc(txt || pw.desc) + '</span></div>';
    document.body.appendChild(b);
    setTimeout(() => b.classList.add('out'), 2600); setTimeout(() => b.remove(), 3100);
  }
  function fizz(txt) { const b = document.createElement('div'); b.className = 'pp-bn fz'; b.innerHTML = '<div><b>' + esc(txt) + '</b></div>'; document.body.appendChild(b); setTimeout(() => b.classList.add('out'), 1800); setTimeout(() => b.remove(), 2300); }

  // ---------- modificatori di punteggio (consumati dai giochi) ----------
  const blankM = () => ({ goods: [], errs: [], retries: [], cuts: [], risk: null, best: null });
  function scale(p, k) { if (!k || k === 1) return p; const o = Object.assign({}, p); ['me', 'opp', 'frz', 'v', 'v2', 'keep', 'glitch'].forEach((f) => { if (typeof o[f] === 'number') o[f] = Math.round(o[f] * k * 100) / 100; }); if (o.x) o.x = Math.round((1 + (o.x - 1) * k) * 100) / 100; if (o.cut) o.cut = Math.min(1, Math.round(o.cut * k * 100) / 100); if (o.lvl) o.lvl = Math.max(1, Math.min(3, Math.round(o.lvl * k))); return o; }
  function pushMods(M, f, p) {
    const rep = p.rep || 1;
    if (f === 'bonus') { if (p.floor) { M.errs.push({ give: p.v }); return; } if (p.now) return; for (let i = 0; i < rep; i++) M.goods.push({ add: i === 1 && p.v2 != null ? p.v2 : p.v, fast: p.fast }); }
    if (f === 'doppio') { if (p.best) { M.best = { x: p.x, left: p.best }; return; } for (let i = 0; i < rep; i++) M.goods.push({ mul: p.x, after: p.after }); if (p.risk) M.risk = { lose: p.risk }; if (p.v) M.goods.push({ add: p.v, cond: 1 }); }
    if (f === 'scudo' && p.err) for (let i = 0; i < rep; i++) M.errs.push({ forgive: p.err, give: p.v || 0 });
    if (f === 'chance') for (let i = 0; i < rep; i++) M.retries.push({ keep: p.keep, half: p.half });
    if ((f === 'indizio' || f === 'occhio') && p.v) M.goods.push({ add: p.v });
  }
  function pushVictim(M, f, p) {
    const rep = p.rep || 1;
    if (f === 'scudo' && p.blk) for (let i = 0; i < rep; i++) M.cuts.push(p.blk);
    if (f === 'sabot' && p.cut) M.cuts.push(p.cut);
  }
  // punti per una giocata buona (base) di "who"; fast = giocata rapida
  function good(x, who, base, fast) {
    const M = x.M[who]; let v = base;
    if (M.cuts.length) v *= 1 - M.cuts.shift();
    while (M.goods.length) { const g = M.goods[0]; if (g.fast && !fast) { M.goods.shift(); continue; } M.goods.shift(); if (g.mul) v *= g.mul; if (g.add) v += base * g.add; break; }
    if (M.best && M.best.left > 0) { M.best.left--; if (!M.best.max || base > M.best.max) M.best.max = base; if (M.best.left === 0) { v += M.best.max * (M.best.x - 1); M.best = null; } }
    M.risk = null;
    return Math.round(v);
  }
  // errore di "who": { retry, keep, give (frazione di base concessa), forgive, penalty }
  function bad(x, who) {
    const M = x.M[who], out = { retry: false, keep: 1, give: 0, forgive: 0, penalty: 0 };
    if (M.goods.length && (M.goods[0].mul || M.goods[0].cond)) M.goods.shift();
    if (M.risk) { out.penalty = M.risk.lose; M.risk = null; }
    if (M.retries.length) { const r = M.retries.shift(); out.retry = true; out.keep = r.keep; out.half = r.half; return out; }
    if (M.errs.length) { const e = M.errs.shift(); out.forgive = e.forgive || 0; out.give = e.give || 0; }
    return out;
  }

  // ---------- contesto partita ----------
  // o: { key, online, me:{fac,nick}, opps:[{fac,nick}], mates:[{fac}], phase(), behind(), can(), say(pw), hook:{time(who,s), freeze(who,s), hint(lvl), peek(lvl), scramble(who), glitch(who,s), undo(), now(who, frac)} }
  function ctx(o) {
    const x = Object.assign({ used: false, armed: null, last: null, M: { me: blankM(), them: blankM() }, botUsed: false }, o);
    x.pw = of(o.me.fac);
    return x;
  }
  function resolve(x, pw, origin) {
    // trasforma gli Specchio in un potere vero; restituisce { pw, k } oppure null
    const p = pw.p;
    if (pw.f !== 'specchio') return { pw, k: 1 };
    const oppFac = origin === 'mine' ? (x.opps[0] || {}).fac : x.me.fac;
    if (p.mode === 'copy' || p.mode === 'steal') { const t = of(oppFac); if (t.f === 'specchio') return { pw: PP.LIST.find((q) => q.f === 'bonus'), k: p.k || 1 }; return { pw: t, k: p.k || 1 }; }
    if (p.mode === 'ally') { const m = origin === 'mine' ? (x.mates && x.mates[0]) : null; const t = of(m ? m.fac : oppFac); return t.f === 'specchio' ? { pw: PP.LIST[0], k: 1 } : { pw: t, k: 1 }; }
    if (p.mode === 'echo') { const t = x.last && x.last.f !== 'specchio' ? x.last : PP.LIST.find((q) => q.f === 'doppio'); return { pw: t, k: 1 }; }
    if (p.mode === 'rand') { const fams = Object.keys(PP.FAM).filter((f) => f !== 'specchio' && f !== 'sabot'); const f = fams[Math.floor(Math.random() * fams.length)]; return { pw: PP.LIST.find((q) => q.f === f), k: p.k || 1 }; }
    return null; // null / mimic / pick: gestiti a parte
  }
  function apply(x, pw, k, origin) {
    // origin: 'mine' (io), 'theirs' (avversario online), 'bot' (avversario bot, solo partite contro bot)
    const p = scale(pw.p, k), f = pw.f, H = x.hook || {};
    const ben = origin === 'mine' ? 'me' : 'them', vic = origin === 'mine' ? 'them' : 'me';
    const local = (who) => who === 'me' || !x.online;
    x.last = pw;
    if (local(ben)) { pushMods(x.M[ben], f, p); if (x.freeErr) { const M = x.M[ben]; M.errs.splice(0).forEach((e) => M.goods.push({ add: (e.give || 0) + 0.6 * (e.forgive || 0) })); M.retries.splice(0).forEach((r) => M.goods.push({ add: 0.6 * r.keep })); M.risk = null; } }
    if (local(vic)) pushVictim(x.M[vic], f, p);
    const call = (fn, ...a) => { if (H[fn]) try { H[fn](...a); } catch (e) { console.warn(e); } };
    if (f === 'tempo' || p.me || p.opp || p.frz) {
      if (p.me && local(ben)) call('time', ben, p.me, p.rep || 1);
      if (p.opp && local(vic)) call('time', vic, -p.opp, p.rep || 1);
      if (p.frz && local(vic)) call('freeze', vic, p.frz);
    }
    if (f === 'bonus' && p.now && local(ben)) call('now', ben, p.v);
    if (p.lvl && (f === 'indizio' || f === 'scudo' || f === 'chance') && ben === 'me') call('hint', p.lvl, p.rep || 1);
    if (f === 'occhio' && ben === 'me') call('peek', p.lvl, p.rep || 1);
    if (f === 'sabot' && local(vic)) { if (p.scr) call('scramble', vic); if (p.glitch) call('glitch', vic, p.glitch); if (vic === 'me' && p.glitch) glitchScreen(p.glitch); if (vic === 'me' && p.scr) shakeScreen(); }
    if (f === 'chance' && p.undo && ben === 'me') call('undo');
    if (x.onApply) x.onApply(pw, origin);
  }
  function glitchScreen(s) { const v = document.getElementById('view'); if (!v) return; v.classList.add('pp-glitch'); setTimeout(() => v.classList.remove('pp-glitch'), s * 1000); }
  function shakeScreen() { const v = document.getElementById('view'); if (!v) return; v.classList.remove('pp-shake'); void v.offsetWidth; v.classList.add('pp-shake'); }

  function state(x) {
    const p = x.pw.p;
    if (x.used) return { st: 'used', t: 'Usato' };
    if (p.mode === 'null' || p.mode === 'mimic') return { st: x.armed ? 'armed' : 'ready', t: x.armed ? 'In agguato' : 'Attiva la trappola' };
    if (p.auto) return { st: 'auto', t: 'Parte da solo quando sei sotto' };
    if (p.late && x.phase() < 0.5) return { st: 'wait', t: 'Dalla seconda metà' };
    if (x.can && !x.can()) return { st: 'wait', t: 'Non ora' };
    return { st: 'ready', t: 'Tocca per usarlo' };
  }
  function btn(x) {
    const s = state(x), pw = x.pw, c = glow(pw.c);
    return '<button class="pp-btn ' + s.st + '" data-act="ppgo" style="--pc:' + c + ';--po:' + ink(pw.c) + '"' + (s.st === 'ready' ? '' : ' aria-disabled="true"') + '>' + glyph(pw.f, 26) + '<span class="pp-bt"><b>' + esc(pw.name) + '</b><small>' + esc(s.st === 'ready' && x.say ? x.say(pw) : s.t) + '</small></span><em>PASSPARTOUT</em></button>';
  }
  function tick(x) { if (!x) return; const st = state(x).st + (x.say && state(x).st === 'ready' ? x.say(x.pw) : ''); if (st !== x._st) { x._st = st; refresh(x); } }
  function refresh(x) { const el = document.querySelector('.pp-btn'); if (!el) return; const t = document.createElement('div'); t.innerHTML = btn(x); el.replaceWith(t.firstChild); }

  function fire(x, opts) {
    const pw = x.pw, p = pw.p, o = opts || {};
    const s = state(x);
    if (!o.auto && s.st !== 'ready') { if (s.st === 'wait') A.toast(s.t); return false; }
    if (p.mode === 'null' || p.mode === 'mimic') { x.armed = p.mode; x.armedV = p.v || 0; burst(pw, 'Trappola pronta', p.mode === 'null' ? 'Il prossimo Passpartout avversario si spegne.' : 'Copierai il prossimo Passpartout avversario.'); if (x.online && !p.hide) (x.send || C.send)({ t: 'pp', id: pw.i, armed: 1 }); refresh(x); return true; }
    if (p.mode === 'pick' && !o.pick) { pickFam(x); return false; }
    let r = o.pick ? { pw: PP.LIST.find((q) => q.f === o.pick), k: p.k } : resolve(x, pw, 'mine');
    if (!r) return false;
    x.used = true;
    const label = pw.f === 'specchio' ? pw.name + ' → ' + r.pw.name : pw.name;
    burst(Object.assign({}, r.pw, { name: label, c: pw.c }), o.auto ? 'Automatico' : 'Passpartout', x.say ? x.say(r.pw, r.k) : r.pw.desc);
    if (x.online) (x.send || C.send)({ t: 'pp', id: pw.i, rid: r.pw.i, k: r.k, hide: p.hide ? 1 : 0, steal: p.mode === 'steal' ? 1 : 0 });
    setTimeout(() => { apply(x, r.pw, r.k, 'mine'); if (p.mode === 'steal' && !x.online) x.botUsed = true; refresh(x); }, 380);
    return true;
  }
  function pickFam(x) {
    const ov = document.createElement('div'); ov.className = 'pp-pick';
    ov.innerHTML = '<div class="pp-pk"><p class="lbl acc">Jolly · scegli il potere</p>' + Object.entries(PP.FAM).filter(([f]) => f !== 'specchio').map(([f, d]) => { const b = PP.LIST.find((q) => q.f === f); return '<button data-f="' + f + '" style="--pc:' + glow(b.c) + '">' + glyph(f, 24) + '<b>' + d.name + '</b><small>' + esc(x.say ? x.say(b, 0.8) : b.desc) + '</small></button>'; }).join('') + '<button class="ghost" data-f="">Annulla</button></div>';
    ov.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; ov.remove(); if (b.dataset.f) fire(x, { pick: b.dataset.f }); });
    document.body.appendChild(ov);
  }
  // messaggio dall'avversario online
  function incoming(x, d, who) {
    const pw = PP.LIST[+d.id]; if (!pw) return;
    if (d.armed) { banner(pw, who, 'Ha preparato una trappola.'); return; }
    const r = { pw: PP.LIST[+d.rid] || pw, k: +d.k || 1 };
    if (x.armed && !x.used) {
      const mode = x.armed; x.armed = null; x.used = true; refresh(x);
      if (mode === 'null') { fizz(x.pw.name + ': il ' + r.pw.name + ' di ' + who + ' si spegne'); if (x.armedV) x.M.me.goods.push({ add: x.armedV }); (x.send || C.send)({ t: 'ppnull' }); return; }
      if (mode === 'mimic') { banner(r.pw, who, r.pw.desc); apply(x, r.pw, r.k, 'theirs'); setTimeout(() => { burst(Object.assign({}, r.pw, { c: x.pw.c, name: x.pw.name + ' → ' + r.pw.name }), 'Copiato', r.pw.desc); (x.send || C.send)({ t: 'pp', id: x.pw.i, rid: r.pw.i, k: 1 }); apply(x, r.pw, 1, 'mine'); }, 900); return; }
    }
    if (d.steal && !x.used) { x.used = true; refresh(x); }
    banner(d.hide ? Object.assign({}, r.pw, { name: '???' }) : Object.assign({}, r.pw, { c: pw.c, name: pw.f === 'specchio' ? pw.name + ' → ' + r.pw.name : pw.name }), who, d.hide ? 'Effetto nascosto' : r.pw.desc);
    apply(x, r.pw, r.k, 'theirs');
  }
  // l'avversario ha annullato il mio
  function nulled(x) { fizz('Il tuo Passpartout è stato annullato'); x.M.me = blankM(); }
  // bot: usa il suo potere a metà partita circa (solo contro bot)
  function botTick(x, botFac, who, force) {
    if (x.botUsed || x.online) return;
    const ph = x.phase(); if (!force && (ph < 0.35 || Math.random() > 0.35)) return;
    x.botUsed = true;
    let pw = of(botFac), r = resolve(x, pw, 'bot');
    if (pw.p.mode === 'null' || pw.p.mode === 'mimic' || pw.p.mode === 'pick') r = { pw: PP.LIST.find((q) => q.f === 'bonus'), k: 1 };
    if (!r) return;
    if (x.armed && !x.used) { const mode = x.armed; x.armed = null; x.used = true; refresh(x); if (mode === 'null') { fizz(x.pw.name + ': il ' + r.pw.name + ' di ' + who + ' si spegne'); if (x.armedV) x.M.me.goods.push({ add: x.armedV }); return; } banner(r.pw, who); apply(x, r.pw, r.k, 'bot'); setTimeout(() => { burst(Object.assign({}, r.pw, { c: x.pw.c, name: x.pw.name + ' → ' + r.pw.name }), 'Copiato', r.pw.desc); apply(x, r.pw, 1, 'mine'); }, 900); return; }
    banner(Object.assign({}, r.pw, { c: pw.c, name: pw.f === 'specchio' ? pw.name + ' → ' + r.pw.name : pw.name }), who, r.pw.desc);
    apply(x, r.pw, r.k, 'bot');
  }
  function auto(x) { if (!x.used && x.pw.p.auto && x.behind && x.behind()) fire(x, { auto: true }); }

  window.OP_PPC = null;
  C.pp = { tick, ctx, btn, fire, incoming, nulled, botTick, auto, good, bad, glyph, of, refresh, state, scale };
  let CUR = null;
  C.pp.use = (x) => { CUR = x; };
  G.acts.ppgo = () => { if (CUR) fire(CUR); };
  window.OP_PPC = C.pp;

  // ---------- presentazione: intro dopo l'iscrizione + scheda del proprio Passpartout ----------
  const GAMES = {
    tempo: ['Quiz: secondi in più sulla domanda', 'Anagrammi e Parola: secondi sul timer', 'Sudoku: secondi tolti al tuo tempo', 'Rigori: più tempo per scegliere'],
    bonus: ['Quiz e Chi è?: punti extra', 'Anagrammi: parole che valgono di più', 'Sudoku: secondi scontati', 'Rigori: un gol che vale di più'],
    indizio: ['Quiz: risposte sbagliate eliminate', 'Chi è?: un tassello della carriera in più', 'Sudoku: caselle rivelate', 'Anagrammi: lettere iniziali svelate'],
    scudo: ['Quiz: una risposta sbagliata non pesa', 'Sudoku: errore senza penalità', 'Rigori: un gol avversario annullato', 'Chi è?: un tentativo sbagliato gratis'],
    doppio: ['Quiz: domanda che vale doppio', 'Anagrammi: parole doppie', 'Chi è?: round doppio', 'Rigori: tiro doppio'],
    chance: ['Quiz: riprovi la risposta', 'Chi è?: un altro tentativo', 'Rigori: ripeti il tiro sbagliato', 'Sudoku: errore annullato'],
    occhio: ['Rigori: vedi dove si tuffa o tira', 'Quiz: vedi cosa sceglie l’avversario', 'Sudoku e Anagrammi: vedi i suoi progressi', 'Chi è?: vedi quanto è vicino'],
    sabot: ['Quiz: risposte mescolate all’avversario', 'Anagrammi: lettere mescolate', 'Parola e Sudoku: schermo disturbato', 'Tutti: tempo tolto all’avversario'],
    specchio: ['Copia, ruba o annulla il potere degli altri', 'Funziona in tutti i giochi', 'Si adatta a chi hai davanti', 'Il più imprevedibile'],
  };
  function card(pw, big) {
    const c = glow(pw.c), F = PP.FAM[pw.f];
    return '<div class="pp-card' + (big ? ' big' : '') + '" style="--pc:' + c + ';--pr:' + pw.c + '"><div class="pp-cg">' + glyph(pw.f, big ? 96 : 40, 'pp-gl') + '</div><p class="lbl" style="margin:0;color:var(--pc)">Famiglia ' + F.name + ' · colori ' + F.hue.toLowerCase() + '</p><h2>' + esc(pw.name) + '</h2><p class="pp-cd">' + esc(pw.desc) + '</p></div>';
  }
  function reveal(fac, done) {
    const pw = of(fac), F = PP.FAM[pw.f], c = glow(pw.c);
    const ov = document.createElement('div'); ov.className = 'pp-rev'; ov.style.setProperty('--pc', c);
    const step1 = '<div class="pp-r1"><p class="lbl acc">C’è una cosa che non ti abbiamo detto</p><h1>Il tuo colore<br>ha un potere.</h1><p class="sub">Ogni fazione ha il suo Passpartout: un aiuto che puoi usare una volta per partita, in tutti i giochi.</p><button class="btn" data-s="2"><span>Scoprilo</span></button></div>';
    ov.innerHTML = '<div class="pp-rbg"></div>' + step1;
    document.body.appendChild(ov);
    ov.addEventListener('click', (e) => {
      const b = e.target.closest('[data-s]'); if (!b) return;
      if (b.dataset.s === '2') {
        ov.querySelector('.pp-r1').classList.add('out');
        setTimeout(() => {
          ov.querySelector('.pp-r1').remove(); ov.scrollTop = 0;
          let parts = ''; for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, d = 140 + Math.random() * 160; parts += '<i style="--dx:' + (Math.cos(a) * d).toFixed(0) + 'px;--dy:' + (Math.sin(a) * d).toFixed(0) + 'px;--dl:' + (Math.random() * 200).toFixed(0) + 'ms;--sz:' + (3 + Math.random() * 6).toFixed(1) + 'px"></i>'; }
          ov.insertAdjacentHTML('beforeend', '<div class="pp-r2"><div class="pp-parts">' + parts + '</div>' + card(pw, true) +
            '<section class="pp-how"><p class="lbl">Come funziona nei giochi</p>' + GAMES[pw.f].map((t) => '<p>' + esc(t) + '</p>').join('') + '</section>' +
            '<p class="muted" style="font-size:13px;margin:0">I colori simili al tuo hanno poteri della stessa famiglia, ma ognuno è diverso. L’avversario vede quando lo usi.</p>' +
            '<button class="btn" data-s="3"><span>Ho capito, giochiamo</span></button></div>');
          if (navigator.vibrate) try { navigator.vibrate([20, 60, 40]); } catch (e2) { /* niente */ }
        }, 420);
      }
      if (b.dataset.s === '3') { ov.classList.add('out'); setTimeout(() => { ov.remove(); done && done(); }, 450); }
    });
  }
  function intro(nick, fac, logoHtml, done) {
    const ov = document.createElement('div'); ov.className = 'pp-intro'; ov.style.setProperty('--pc', glow(fac));
    ov.innerHTML = '<div class="pi-sweep"></div><div class="pi-logo">' + logoHtml + '</div><p class="pi-k">Benvenuto in scena</p><h1 class="pi-n">' + esc(nick) + '</h1><div class="pi-bar"><i></i></div>';
    document.body.appendChild(ov);
    setTimeout(() => ov.classList.add('out'), 2600);
    setTimeout(() => { ov.remove(); done && done(); }, 3100);
  }
  window.OP_PPUI = { intro, reveal, card, glyph, of };

  // scheda nel profilo: il tuo e tutti gli altri
  G.views.passpartout = () => {
    const mine = of(A.me.fac);
    return '<div class="stack fade"><div><a class="lbl" href="#profilo">← Profilo</a><h1 class="h-l" style="margin-top:8px;font-size:clamp(44px,13vw,64px)">Passpartout</h1><p class="sub">Uno per colore, una volta per partita, in tutti i giochi tranne Casino e Bet.</p></div>' +
      card(mine, true) + '<section class="pp-how"><p class="lbl">Come funziona nei giochi</p>' + GAMES[mine.f].map((t) => '<p>' + esc(t) + '</p>').join('') + '</section>' +
      Object.entries(PP.FAM).map(([f, d]) => '<section class="stack" style="--g:8px"><div class="row"><span class="lbl">' + d.name + '</span><span class="muted" style="font-size:12px">' + d.hue + '</span></div><div class="pp-grid">' + PP.LIST.filter((q) => q.f === f).map((q) => '<div class="pp-mini' + (q.c === mine.c ? ' me' : '') + '" style="--pc:' + glow(q.c) + '"><i style="background:' + q.c + '"></i><b>' + esc(q.name) + '</b><small>' + esc(q.desc) + '</small></div>').join('') + '</div></section>').join('') + '</div>';
  };
});
