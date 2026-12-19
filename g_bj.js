// OUTPLAY · Casino: Blackjack con Casino Coins (gratuiti, senza valore, non convertibili)
window.OPG.reg(function (A, C) {
  const { G } = C, esc = A.esc, fmt = A.fmt;
  const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const CHIPS = [[10, '#2B4C9B'], [25, '#2E7D4F'], [100, '#141414'], [500, '#6A3FA0']];
  const DAILY = 1000;
  let B = null;

  function wal() { const w = A.wallet; if (w.cc == null) { w.cc = 1000; w.ccDay = A.today(); w.ccNet = 0; w.ccHands = 0; } return w; }
  const val = (c) => (c.r === 'A' ? 11 : ['J', 'Q', 'K'].includes(c.r) ? 10 : +c.r);
  function total(cards) { let t = 0, a = 0; cards.forEach((c) => { t += val(c); if (c.r === 'A') a++; }); while (t > 21 && a) { t -= 10; a--; } return { t, soft: a > 0 }; }
  const isBJ = (cards) => cards.length === 2 && total(cards).t === 21;
  function newShoe() { const s = []; for (let d = 0; d < 6; d++) for (const su of SUITS) for (const r of RANKS) s.push({ r, s: su }); return A.shuffle(s); }
  function draw() { if (B.shoe.length < 80) { B.shoe = newShoe(); B.shuffled = true; } return B.shoe.pop(); }
  function init() { if (!B) B = { shoe: newShoe(), phase: 'bet', bet: 0, last: 25, hands: [], dealer: [], active: 0, msg: '', anim: new Set() }; }

  // ---------- gioco ----------
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function deal() {
    const w = wal();
    if (B.bet < 10) { A.toast('Puntata minima 10'); return; }
    if (B.bet > w.cc) { A.toast('Casino Coins insufficienti'); return; }
    w.cc -= B.bet; B.last = B.bet;
    B.hands = [{ cards: [], bet: B.bet, done: false, res: '' }]; B.dealer = []; B.active = 0; B.phase = 'deal'; B.msg = ''; B.net = 0; B.hole = true;
    for (const who of ['p', 'd', 'p', 'd']) { give(who); A.render(); await wait(380); }
    const up = B.dealer[0];
    if (val(up) >= 10 || up.r === 'A') { if (isBJ(B.dealer)) { B.hole = false; A.render(); await wait(500); settleAll(); return; } }
    if (isBJ(B.hands[0].cards)) { B.hands[0].done = true; B.hole = false; settleAll(); return; }
    B.phase = 'play'; A.render();
  }
  function give(who, hi) { const c = draw(); c.id = Math.random().toString(36).slice(2, 8); B.anim.add(c.id); if (who === 'd') B.dealer.push(c); else B.hands[hi ?? B.active].cards.push(c); return c; }
  async function act(a) {
    if (!B || B.phase !== 'play') return;
    const h = B.hands[B.active], w = wal();
    if (a === 'hit') { give('p'); A.render(); if (total(h.cards).t >= 21) { await wait(350); return nextHand(); } return; }
    if (a === 'stand') return nextHand();
    if (a === 'double') { if (h.cards.length !== 2 || w.cc < h.bet) return; w.cc -= h.bet; h.bet *= 2; h.doubled = true; give('p'); A.render(); await wait(450); return nextHand(); }
    if (a === 'split') {
      if (!canSplit(h) || w.cc < h.bet) return;
      w.cc -= h.bet; const second = { cards: [h.cards.pop()], bet: h.bet, done: false, res: '', split: true }; h.split = true;
      B.hands.splice(B.active + 1, 0, second);
      give('p'); A.render(); await wait(380); give('p', B.active + 1); A.render(); await wait(380);
      if (h.cards[0].r === 'A') { h.done = true; second.done = true; return dealerTurn(); }
      if (total(h.cards).t === 21) return nextHand();
    }
  }
  const canSplit = (h) => B.hands.length === 1 && h.cards.length === 2 && val(h.cards[0]) === val(h.cards[1]);
  async function nextHand() {
    B.hands[B.active].done = true;
    if (B.active < B.hands.length - 1) { B.active++; A.render(); if (total(B.hands[B.active].cards).t === 21) { await wait(300); return nextHand(); } return; }
    return dealerTurn();
  }
  async function dealerTurn() {
    B.phase = 'dealer'; B.hole = false; A.render(); await wait(650);
    const alive = B.hands.some((h) => total(h.cards).t <= 21);
    if (alive) while (total(B.dealer).t < 17) { give('d'); A.render(); await wait(560); }
    settleAll();
  }
  function settleAll() {
    const w = wal(), d = total(B.dealer).t, dBJ = isBJ(B.dealer);
    let net = 0;
    B.hands.forEach((h) => {
      const p = total(h.cards).t, pBJ = isBJ(h.cards) && !h.split;
      let pay = 0;
      if (p > 21) { h.res = 'Sballato'; }
      else if (pBJ && !dBJ) { pay = h.bet * 2.5; h.res = 'Blackjack'; }
      else if (dBJ && !pBJ) { h.res = 'Banco blackjack'; }
      else if (pBJ && dBJ) { pay = h.bet; h.res = 'Pari'; }
      else if (d > 21 || p > d) { pay = h.bet * 2; h.res = 'Vinta'; }
      else if (p === d) { pay = h.bet; h.res = 'Pari'; }
      else { h.res = 'Persa'; }
      h.pay = pay; w.cc += Math.round(pay); net += Math.round(pay) - h.bet;
    });
    B.net = net; w.ccNet = (w.ccNet || 0) + net; w.ccHands = (w.ccHands || 0) + 1;
    B.phase = 'over'; B.bet = Math.min(B.last, w.cc); A.saveMe(); A.render();
  }

  // ---------- grafica ----------
  function card(c, hidden, i) {
    const red = c.s === '♥' || c.s === '♦', anim = B.anim.has(c.id);
    if (anim) setTimeout(() => B.anim.delete(c.id), 700);
    if (hidden) return '<div class="bj-c back' + (anim ? ' deal' : '') + '" style="--i:' + i + '"><svg viewBox="0 0 60 84" aria-hidden="true"><rect x="4" y="4" width="52" height="76" rx="3" fill="none" stroke="var(--f)" stroke-opacity=".7"/><g stroke="var(--f)" stroke-opacity=".28">' + Array.from({ length: 12 }, (_, k) => '<path d="M' + (k * 8 - 40) + ' 84 L' + (k * 8 + 20) + ' 0"/>').join('') + '</g><circle cx="30" cy="42" r="11" fill="#0B0B0B" stroke="var(--f)" stroke-width="2.5"/><circle cx="30" cy="42" r="5" fill="#0B0B0B"/></svg></div>';
    return '<div class="bj-c' + (red ? ' red' : '') + (anim ? ' deal' : '') + (B.flipIn === c.id ? ' flip' : '') + '" style="--i:' + i + '" aria-label="' + c.r + ' ' + c.s + '"><span class="tl">' + c.r + '<br>' + c.s + '</span><span class="mid">' + (['J', 'Q', 'K'].includes(c.r) ? '<b>' + c.r + '</b>' : c.s) + '</span><span class="br">' + c.r + '<br>' + c.s + '</span></div>';
  }
  function chip(v, col, size) { const s = size || 46; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="22" fill="' + col + '"/><circle cx="23" cy="23" r="22" fill="none" stroke="#F2F0EB" stroke-width="5" stroke-dasharray="6 8.4"/><circle cx="23" cy="23" r="14.5" fill="' + col + '" stroke="#F2F0EB" stroke-opacity=".55" stroke-width="1"/><text x="23" y="27.5" text-anchor="middle" font-family="Anton" font-size="' + (v >= 100 ? 12 : 13) + '" fill="#F2F0EB">' + v + '</text></svg>'; }
  function stack(amount) {
    if (!amount) return '';
    let rest = amount, out = [], k = 0; for (const [v, col] of CHIPS.slice().reverse()) while (rest >= v && out.length < 9) { out.push('<div class="bj-st" style="--k:' + k++ + '">' + chip(v, col, 40) + '</div>'); rest -= v; }
    return '<div class="bj-stack">' + out.reverse().join('') + '</div>';
  }
  function table() {
    const dealerT = B.dealer.length ? (B.hole && B.phase !== 'over' ? total([B.dealer[0]]).t : total(B.dealer).t) : '';
    const hands = B.hands.length ? B.hands : [{ cards: [], bet: B.bet }];
    return '<div class="bj-felt">' +
      '<svg class="bj-arc" viewBox="0 0 360 120" aria-hidden="true"><defs><path id="bja" d="M30 30 Q180 140 330 30"/><path id="bjb" d="M70 20 Q180 104 290 20"/></defs><text font-family="Anton" font-size="13" letter-spacing="3" fill="#E9D9A6" fill-opacity=".75"><textPath href="#bja" startOffset="50%" text-anchor="middle">BLACKJACK PAGA 3 A 2</textPath></text><text font-family="IBM Plex Sans Condensed" font-weight="600" font-size="8.5" letter-spacing="2.5" fill="#E9D9A6" fill-opacity=".55"><textPath href="#bjb" startOffset="50%" text-anchor="middle">IL BANCO STA SU TUTTI I 17</textPath></text></svg>' +
      '<div class="bj-shoe" aria-hidden="true"><span></span></div>' +
      '<div class="bj-area dealer"><div class="bj-hand">' + B.dealer.map((c, i) => card(c, i === 1 && B.hole && B.phase !== 'over', i)).join('') + '</div>' + (B.dealer.length ? '<span class="bj-tot' + (dealerT > 21 ? ' bust' : '') + '">' + dealerT + '</span>' : '<span class="bj-tot muted" style="opacity:.5">Banco</span>') + '</div>' +
      '<div class="bj-hands">' + hands.map((h, hi) => { const t = h.cards.length ? total(h.cards) : null; return '<div class="bj-area' + (B.phase === 'play' && hi === B.active && B.hands.length > 1 ? ' act' : '') + '"><div class="bj-hand">' + h.cards.map((c, i) => card(c, false, i)).join('') + '</div><div class="row" style="justify-content:center;gap:10px;margin-top:6px">' + (t ? '<span class="bj-tot' + (t.t > 21 ? ' bust' : '') + '">' + (t.soft && t.t < 21 ? (t.t - 10) + '/' + t.t : t.t) + '</span>' : '') + (h.res ? '<span class="bj-res ' + (h.pay > h.bet ? 'win' : h.pay === h.bet ? 'push' : 'lose') + '">' + h.res + '</span>' : '') + '</div><div class="bj-spot">' + stack(h.bet) + '</div></div>'; }).join('') + '</div>' +
      '</div>';
  }
  function vTable() {
    init(); const w = wal(), claim = w.ccDay !== A.today();
    const ph = B.phase, h = B.hands[B.active];
    let ctl = '';
    if (ph === 'bet' || ph === 'over') {
      ctl = '<div class="stack" style="--g:12px">' + (ph === 'over' ? '<p style="margin:0;font:400 34px/1 var(--D);color:' + (B.net > 0 ? 'var(--ft)' : B.net < 0 ? '#E5484D' : 'var(--ink2)') + '">' + (B.net > 0 ? '+' : '') + fmt(B.net) + ' CC</p>' : '') +
        '<div class="row" style="justify-content:center;gap:10px">' + CHIPS.map(([v, col]) => '<button class="bj-chip" data-act="bjchip" data-v="' + v + '" ' + (B.bet + v > w.cc ? 'disabled' : '') + ' aria-label="Aggiungi ' + v + '">' + chip(v, col, 52) + '</button>').join('') + '</div>' +
        '<div class="row"><span class="muted">Puntata</span><b style="font:400 26px/1 var(--D)">' + fmt(B.bet) + '</b></div>' +
        '<div class="grid3" style="grid-template-columns:1fr 2fr;gap:10px"><button class="ghost" data-act="bjclear">Azzera</button>' + A.btn('Distribuisci', 'bjdeal', B.bet < 10 ? ' disabled' : '') + '</div></div>';
    } else if (ph === 'play') {
      const can2 = h.cards.length === 2 && w.cc >= h.bet;
      ctl = '<div class="grid3" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><button class="btn c" data-act="bjhit"><span>Carta</span></button><button class="btn c" data-act="bjstand" style="background:#F2F0EB;color:#080808"><span>Stai</span></button><button class="ghost" data-act="bjdouble" ' + (can2 ? '' : 'disabled') + '>Raddoppia</button><button class="ghost" data-act="bjsplit" ' + (canSplit(h) && w.cc >= h.bet ? '' : 'disabled') + '>Dividi</button></div>';
    } else ctl = '<p class="muted" style="text-align:center;margin:0">' + (ph === 'deal' ? 'Distribuisco…' : 'Gioca il banco…') + '</p>';
    return '<div class="stack fade" style="--g:16px">' +
      '<div class="row" style="align-items:flex-end"><div><a class="lbl" href="#casino">← Casino</a><h1 class="h-m" style="font-size:38px;margin-top:8px">Blackjack</h1></div><div style="text-align:right"><b style="font:400 30px/1 var(--D)">' + fmt(w.cc) + '</b><div class="lbl" style="font-size:11px">Casino Coins</div></div></div>' +
      (claim ? '<button class="tint row" data-act="bjclaim" style="width:100%;text-align:left;color:inherit;cursor:pointer"><span><b class="acc">Ricarica gratuita di oggi</b><br><span class="muted">+' + fmt(DAILY) + ' Casino Coins</span></span><span style="font:400 22px/1 var(--D)">Prendi</span></button>' : '') +
      table() + ctl +
      '<p class="muted" style="margin:0;font-size:12px">Casino Coins: gratuiti, senza alcun valore, non si comprano, non si convertono in OUTCOIN né in denaro. 6 mazzi, il banco sta su tutti i 17, blackjack paga 3 a 2, si divide una volta sola.</p></div>';
  }
  function vLobby() {
    const w = wal();
    return '<div class="stack fade"><div><p class="lbl acc">Solo valuta gratuita</p><h1 class="h-xl">Casino</h1><p class="sub">Si gioca con i Casino Coins: ogni giorno ne ricevi ' + fmt(DAILY) + ' gratis. Non hanno valore e non si convertono in niente.</p></div>' +
      '<div class="row rule"><span class="muted">Saldo</span><b style="font:400 28px/1 var(--D)">' + fmt(w.cc) + ' CC</b></div>' +
      '<nav class="list"><a href="#bj"><span class="n">01</span><span class="t">Blackjack</span><span class="h">Contro il banco</span></a><a href="#roulette"><span class="n">02</span><span class="t">Roulette</span><span class="h">Tavolo condiviso · un giro al minuto</span></a><a href="#corse"><span class="n">03</span><span class="t">Corse</span><span class="h">Cavalli · una corsa ogni 10 minuti</span></a><a href="#bet"><span class="n">04</span><span class="t">Bet</span><span class="h">Calcio live · 5 campionati</span></a></nav>' +
      '<div class="grid3"><div class="stat on"><b>' + fmt(w.ccHands || 0) + '</b><span>Mani</span></div><div class="stat"><b>' + ((w.ccNet || 0) > 0 ? '+' : '') + fmt(w.ccNet || 0) + '</b><span>Saldo netto</span></div><div class="stat"><b>16+</b><span>Età</span></div></div></div>';
  }

  // ---------- registrazione ----------
  G.views.casino = vLobby;
  G.views.bj = vTable;
  G.busy.push(() => !!B && (B.phase === 'deal' || B.phase === 'dealer'));
  G.acts.bjchip = (v) => { init(); if (B.phase === 'over') { B.phase = 'bet'; B.hands = []; B.dealer = []; B.bet = 0; } const w = wal(); if (B.bet + +v <= w.cc) B.bet += +v; A.render(); };
  G.acts.bjclear = () => { init(); if (B.phase === 'over') { B.phase = 'bet'; B.hands = []; B.dealer = []; } B.bet = 0; A.render(); };
  G.acts.bjdeal = () => { init(); if (B.phase !== 'bet' && B.phase !== 'over') return; deal(); };
  G.acts.bjhit = () => act('hit');
  G.acts.bjstand = () => act('stand');
  G.acts.bjdouble = () => act('double');
  G.acts.bjsplit = () => act('split');
  G.acts.bjclaim = () => { const w = wal(); if (w.ccDay === A.today()) return; w.ccDay = A.today(); w.cc += DAILY; A.saveMe(); A.toast('+' + DAILY + ' Casino Coins'); A.render(); };
  G.routes.push((h, prev) => { if (prev === 'bj' && h !== 'bj' && B && (B.phase === 'play')) { /* mano abbandonata: la puntata resta al banco */ B.phase = 'bet'; B.hands = []; B.dealer = []; A.saveMe(); } });
});
