// OUTPLAY · avatar illustrato premium (2D vettoriale): mezzo busto, luce noir da sinistra, controluce nel colore della fazione.
// window.OP_AV.svg(cfg, palette, size) → stringa SVG. I parametri vecchi restano validi.
window.OP_AV = (() => {
  let gid = 0;
  const SKINS = ['#F7E1CF', '#F1D3BC', '#EAC5A6', '#E0B48F', '#D4A27A', '#C68E62', '#B47B51', '#9C6642', '#845335', '#6E432A', '#573321', '#3F2518'];
  const HAIRC = ['#0E0B0A', '#1B1411', '#2B1C14', '#3D2617', '#5A3A22', '#7A4A26', '#9A6634', '#B98A54', '#D2AE72', '#E8CF98', '#9E9E9E', '#E8E6DF', '#8E2224', '#C2453A', '#2551B3', '#6A3FA0', '#2E8B57', '#E85AA0'];
  const EYEC = ['#24170F', '#3B2A1E', '#5A3B22', '#7A5A2A', '#4E6B3A', '#3D6E8A', '#6B8FB0', '#6B7F8F', '#2E2E2E', '#8A6E3A'];
  const CLOTHC = ['fac', '#0F0F10', '#EDE9DD', '#3A3A3D', '#1E2A44', '#5A1E22', '#2F4A32', '#C9B48A', '#7A2E1E'];
  const LIPC = ['auto', '#9B3B3E', '#C23A4A', '#7A2A3A', '#B5656A', '#5A2A2A'];
  const OPT = {
    head: [['oval', 'Ovale'], ['round', 'Tondo'], ['square', 'Squadrato'], ['heart', 'Cuore'], ['long', 'Lungo'], ['diamond', 'Diamante']],
    eyeShape: [['almond', 'Mandorla'], ['round', 'Tondi'], ['hooded', 'Palpebra'], ['up', 'All’insù'], ['down', 'All’ingiù'], ['narrow', 'Sottili']],
    browStyle: [['soft', 'Morbide'], ['arched', 'Arcuate'], ['straight', 'Dritte'], ['thick', 'Folte'], ['thin', 'Sottili'], ['cut', 'Con taglio']],
    nose: [['straight', 'Dritto'], ['button', 'Piccolo'], ['wide', 'Largo'], ['aquiline', 'Aquilino'], ['snub', 'All’insù']],
    mouth: [['neutral', 'Neutra'], ['smile', 'Sorriso'], ['grin', 'Sorrisone'], ['smirk', 'Ghigno'], ['serious', 'Serio'], ['open', 'Stupito']],
    hair: [['short', 'Corti'], ['buzz', 'Rasati'], ['side', 'Riga'], ['quiff', 'Ciuffo'], ['fringe', 'Frangia'], ['slick', 'Indietro'], ['curly', 'Ricci'], ['wavy', 'Mossi'], ['afro', 'Afro'], ['long', 'Lunghi'], ['bob', 'Caschetto'], ['bun', 'Chignon'], ['pony', 'Coda'], ['braids', 'Treccine'], ['dreads', 'Dreadlock'], ['mullet', 'Mullet'], ['mohawk', 'Cresta'], ['bald', 'Calvo']],
    beard: [['none', 'Nessuna'], ['stubble', 'Accenno'], ['moustache', 'Baffi'], ['goatee', 'Pizzetto'], ['circle', 'Barba corta'], ['chinstrap', 'Sottogola'], ['full', 'Piena'], ['long', 'Lunga']],
    glasses: [['none', 'Nessuno'], ['round', 'Tondi'], ['square', 'Squadrati'], ['aviator', 'Aviatore'], ['cat', 'Cat-eye'], ['shades', 'Scuri'], ['visor', 'Visiera']],
    hat: [['none', 'Nessuno'], ['cap', 'Cappellino'], ['backcap', 'Al contrario'], ['beanie', 'Berretto'], ['bucket', 'Pescatore'], ['fedora', 'Fedora'], ['band', 'Fascia']],
    earring: [['none', 'Nessuno'], ['gold', 'Cerchio oro'], ['silver', 'Cerchio argento'], ['stud', 'Brillante']],
    extra: [['none', 'Niente'], ['chain', 'Catena'], ['phones', 'Cuffie'], ['nosering', 'Piercing naso'], ['scar', 'Cicatrice'], ['mole', 'Neo']],
    outfit: [['hoodie', 'Felpa'], ['tee', 'T-shirt'], ['jersey', 'Maglia calcio'], ['bomber', 'Bomber'], ['turtle', 'Dolcevita'], ['suit', 'Giacca'], ['tank', 'Canotta']],
  };
  const AV0 = { skin: '#C68E62', faceW: 50, jaw: 50, eyeS: 50, eyeG: 50, eye: '#3B2A1E', brow: 50, browT: 50, noseW: 50, noseL: 50, mouthW: 50, lips: 50, freckles: 0, age: 0, hair: 'short', hairC: '#16110F', beard: 'none', glasses: 'none', hat: 'none', earring: 'none',
    head: 'oval', eyeShape: 'almond', browStyle: 'soft', nose: 'straight', mouth: 'neutral', extra: 'none', outfit: 'hoodie', clothC: 'fac', lipC: 'auto', blush: 25, lash: 0, num: 10 };

  // ---------- colori ----------
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = (r, g, b) => '#' + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  const lum = (h) => { const [r, g, b] = hex(h); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const f = (n) => Math.round(n * 100) / 100;

  function svg(cfg, p, size) {
    const a = Object.assign({}, AV0, cfg || {});
    const id = 'oa' + (++gid);
    const skin = a.skin, skD = mix(skin, '#2A140C', 0.32), skDD = mix(skin, '#1A0A06', 0.55), skL = mix(skin, '#FFF4E8', 0.28);
    const hc = a.hairC, hcL = mix(hc, lum(hc) < 0.2 ? '#8A7A6A' : '#FFFFFF', 0.3), hcD = mix(hc, '#000000', 0.45);
    const acc = p.acc || '#9168C6', rim = p.txt || acc;
    const cloth = a.clothC === 'fac' ? acc : a.clothC, clD = mix(cloth, '#000000', 0.45), clL = mix(cloth, '#FFFFFF', 0.18);
    const lipBase = a.lipC === 'auto' ? mix(skin, '#8A2A2E', 0.45) : a.lipC;

    // ---------- testa ----------
    const W = 15.2 + (a.faceW - 50) * 0.05, cy = 45;
    const HS = { oval: [1, 0.72, 0.5, 1], round: [1.06, 0.86, 0.62, 0.95], square: [1.02, 0.95, 0.78, 0.98], heart: [1.04, 0.62, 0.34, 1], long: [0.94, 0.7, 0.48, 1.1], diamond: [0.96, 0.66, 0.4, 1.04] }[a.head] || [1, 0.72, 0.5, 1];
    const w = W * HS[0], jawW = w * (HS[1] + (a.jaw - 50) * 0.004), chinW = w * HS[2] * 0.62, chinY = 65 + (HS[3] - 1) * 18, top = 23 - (HS[3] - 1) * 8;
    const cheekY = a.head === 'diamond' ? 46 : 48;
    const head = 'M50 ' + top + ' C' + f(50 + w * 0.62) + ' ' + top + ' ' + f(50 + w) + ' ' + f(top + 8) + ' ' + f(50 + w) + ' ' + (cy - 1) +
      ' C' + f(50 + w * (a.head === 'diamond' ? 1.04 : 1)) + ' ' + cheekY + ' ' + f(50 + jawW) + ' ' + f(chinY - 8) + ' ' + f(50 + chinW) + ' ' + f(chinY - 1.5) +
      ' C' + f(50 + chinW * 0.5) + ' ' + chinY + ' ' + f(50 - chinW * 0.5) + ' ' + chinY + ' ' + f(50 - chinW) + ' ' + f(chinY - 1.5) +
      ' C' + f(50 - jawW) + ' ' + f(chinY - 8) + ' ' + f(50 - w * (a.head === 'diamond' ? 1.04 : 1)) + ' ' + cheekY + ' ' + f(50 - w) + ' ' + (cy - 1) +
      ' C' + f(50 - w) + ' ' + f(top + 8) + ' ' + f(50 - w * 0.62) + ' ' + top + ' 50 ' + top + ' Z';
    // ombra del lato destro (luce da sinistra)
    const shadeR = 'M' + f(50 + w * 0.3) + ' ' + top + ' C' + f(50 + w * 0.75) + ' ' + f(top + 1) + ' ' + f(50 + w) + ' ' + f(top + 8) + ' ' + f(50 + w) + ' ' + (cy - 1) +
      ' C' + f(50 + w) + ' ' + cheekY + ' ' + f(50 + jawW) + ' ' + f(chinY - 8) + ' ' + f(50 + chinW) + ' ' + f(chinY - 1.5) + ' C' + f(50 + chinW * 0.4) + ' ' + chinY + ' 50.5 ' + chinY + ' 50 ' + chinY +
      ' C' + f(50 + w * 0.55) + ' ' + f(chinY - 10) + ' ' + f(50 + w * 0.72) + ' ' + cy + ' ' + f(50 + w * 0.52) + ' ' + f(top + 4) + ' Z';

    // ---------- occhi ----------
    const gap = 5.9 + (a.eyeG - 50) * 0.04, es = 1.12 + (a.eyeS - 50) * 0.006, ey = 44.5;
    const ES = { almond: [3.1, 1.6, 1.1, 0], round: [2.8, 2.1, 1.6, 0], hooded: [3.1, 1.25, 1.1, 0], up: [3.1, 1.6, 1.0, -0.7], down: [3.1, 1.6, 1.1, 0.7], narrow: [3.2, 1.05, 0.8, 0] }[a.eyeShape] || [3.1, 1.6, 1.1, 0];
    function eye(cx, sd) {
      const ew = ES[0] * es, eh = ES[1] * es, el = ES[2] * es, tilt = ES[3] * sd * -1;
      const inn = cx - sd * ew, out = cx + sd * ew, cid = id + 'e' + (sd < 0 ? 'l' : 'r');
      const yo = ey + tilt * 0.5, yi = ey - tilt * 0.2;
      const shape = 'M' + f(inn) + ' ' + f(yi) + ' C' + f(cx - sd * ew * 0.5) + ' ' + f(ey - eh * 1.25) + ' ' + f(cx + sd * ew * 0.45) + ' ' + f(ey - eh * 1.3) + ' ' + f(out) + ' ' + f(yo - 0.2) +
        ' C' + f(cx + sd * ew * 0.45) + ' ' + f(ey + el * 1.05) + ' ' + f(cx - sd * ew * 0.5) + ' ' + f(ey + el * 1.1) + ' ' + f(inn) + ' ' + f(yi) + ' Z';
      const ir = Math.min(eh, el) * 1.15 + 0.35, ix = cx + sd * 0.1, iy = ey + 0.1;
      const lid = a.eyeShape === 'hooded' ? '<path d="M' + f(inn - sd * 0.3) + ' ' + f(yi - 0.2) + ' C' + f(cx) + ' ' + f(ey - eh * 1.9) + ' ' + f(cx + sd * ew * 0.6) + ' ' + f(ey - eh * 1.7) + ' ' + f(out + sd * 0.6) + ' ' + f(yo + 0.2) + '" fill="' + skD + '" fill-opacity=".55"/>' : '';
      return '<clipPath id="' + cid + '"><path d="' + shape + '"/></clipPath>' +
        '<path d="M' + f(inn - sd * 0.8) + ' ' + f(ey - 0.2) + ' C' + f(cx) + ' ' + f(ey - eh * 2.6) + ' ' + f(out + sd * 0.8) + ' ' + f(ey - eh * 1.6) + ' ' + f(out + sd * 1.2) + ' ' + f(ey) + '" fill="' + skD + '" fill-opacity=".28"/>' +
        '<path d="' + shape + '" fill="#F1ECE4"/>' +
        '<g clip-path="url(#' + cid + ')"><circle cx="' + f(ix) + '" cy="' + f(iy) + '" r="' + f(ir) + '" fill="url(#' + id + 'ir)"/>' +
        '<circle cx="' + f(ix) + '" cy="' + f(iy) + '" r="' + f(ir) + '" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="' + f(ir * 0.16) + '"/>' +
        '<circle cx="' + f(ix) + '" cy="' + f(iy) + '" r="' + f(ir * 0.42) + '" fill="#060606"/>' +
        '<path d="M' + f(inn - 2) + ' ' + f(ey - 6) + ' H' + f(out + 2) + ' V' + f(ey - eh * 0.35) + ' C' + f(cx + sd) + ' ' + f(ey - eh * 1.1) + ' ' + f(cx - sd) + ' ' + f(ey - eh * 1.1) + ' ' + f(inn - 2) + ' ' + f(ey - eh * 0.35) + ' Z" fill="#000" fill-opacity=".22"/></g>' +
        '<circle cx="' + f(ix - ir * 0.38) + '" cy="' + f(iy - ir * 0.42) + '" r="' + f(ir * 0.26) + '" fill="#fff"/><circle cx="' + f(ix + ir * 0.35) + '" cy="' + f(iy + ir * 0.3) + '" r="' + f(ir * 0.11) + '" fill="#fff" fill-opacity=".7"/>' +
        '<path d="M' + f(inn) + ' ' + f(yi) + ' C' + f(cx - sd * ew * 0.5) + ' ' + f(ey - eh * 1.25) + ' ' + f(cx + sd * ew * 0.45) + ' ' + f(ey - eh * 1.3) + ' ' + f(out) + ' ' + f(yo - 0.2) + ' l' + f(sd * (0.9 + a.lash * 0.02)) + ' ' + f(-0.6 - a.lash * 0.012) + '" fill="none" stroke="#120A07" stroke-width="' + f(0.62 + a.lash * 0.007) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M' + f(inn + sd * 0.6) + ' ' + f(ey + el * 0.75) + ' C' + f(cx) + ' ' + f(ey + el * 1.25) + ' ' + f(out - sd * 0.8) + ' ' + f(ey + el * 0.7) + ' ' + f(out) + ' ' + f(yo) + '" fill="none" stroke="' + skDD + '" stroke-opacity=".45" stroke-width=".35" stroke-linecap="round"/>' + lid;
    }
    // ---------- sopracciglia ----------
    function brow(cx, sd) {
      const th = 0.55 + a.brow * 0.012 + (a.browStyle === 'thick' ? 0.5 : a.browStyle === 'thin' ? -0.35 : 0), t = (a.browT - 50) * 0.035;
      const y = ey - 4.3 * es - 0.4, inn = cx - sd * 3.3, out = cx + sd * 3.7, arch = a.browStyle === 'arched' ? 1.5 : a.browStyle === 'straight' ? 0.2 : 0.8;
      const yi = y + t, yo = y - t * 0.6 + 0.6;
      const d = 'M' + f(inn) + ' ' + f(yi + th * 0.5) + ' C' + f(inn + sd * 2) + ' ' + f(yi - arch) + ' ' + f(out - sd * 2) + ' ' + f(yo - arch - th * 0.4) + ' ' + f(out) + ' ' + f(yo) +
        ' C' + f(out - sd * 2) + ' ' + f(yo - arch + th * 0.4) + ' ' + f(inn + sd * 2) + ' ' + f(yi - arch + th) + ' ' + f(inn) + ' ' + f(yi + th * 1.3) + ' Z';
      const cut = a.browStyle === 'cut' ? '<path d="M' + f(cx + sd * 1.6) + ' ' + f(y - 2) + ' l' + f(sd * 0.7) + ' 3.5" stroke="' + skin + '" stroke-width=".7"/>' : '';
      return '<path d="' + d + '" fill="' + mix(hc, '#000', 0.15) + '"/>' + cut;
    }
    // ---------- naso ----------
    const nw = 1 + (a.noseW - 50) * 0.008, nl = 1 + (a.noseL - 50) * 0.007, ny = 45 + 8.5 * nl;
    const NS = { straight: [2.4, 0], button: [1.9, -0.8], wide: [3.2, 0], aquiline: [2.4, 0.6], snub: [2.1, -1.2] }[a.nose] || [2.4, 0];
    const nwid = NS[0] * nw;
    const nose = '<path d="M50.6 ' + f(45.5) + ' C' + f(51.5 + NS[1]) + ' ' + f(49 + 2 * nl) + ' ' + f(52.6 + NS[1] * 0.6) + ' ' + f(ny - 2) + ' ' + f(51 + nwid * 0.4) + ' ' + f(ny - 0.4) + '" fill="none" stroke="' + skDD + '" stroke-opacity=".35" stroke-width=".7" stroke-linecap="round"/>' +
      '<path d="M' + f(50 - nwid) + ' ' + f(ny - 0.6) + ' C' + f(50 - nwid - 0.8) + ' ' + f(ny + 1.4) + ' ' + f(50 - nwid * 0.3) + ' ' + f(ny + 1.6) + ' 50 ' + f(ny + 1.1) + ' C' + f(50 + nwid * 0.3) + ' ' + f(ny + 1.6) + ' ' + f(50 + nwid + 0.8) + ' ' + f(ny + 1.4) + ' ' + f(50 + nwid) + ' ' + f(ny - 0.6) + '" fill="' + skD + '" fill-opacity=".38"/>' +
      '<ellipse cx="' + f(50 - nwid * 0.45) + '" cy="' + f(ny + 0.6) + '" rx="' + f(0.6 * nw) + '" ry=".38" fill="' + skDD + '" fill-opacity=".75"/><ellipse cx="' + f(50 + nwid * 0.45) + '" cy="' + f(ny + 0.6) + '" rx="' + f(0.6 * nw) + '" ry=".38" fill="' + skDD + '" fill-opacity=".75"/>' +
      '<ellipse cx="49.6" cy="' + f(ny - 1.2) + '" rx="' + f(0.9 * nw) + '" ry=".7" fill="' + skL + '" fill-opacity=".55"/>';
    // ---------- bocca ----------
    const mw = 4.2 + (a.mouthW - 50) * 0.035, lp = 0.6 + (a.lips - 50) * 0.012, my = Math.min(chinY - 6.5, ny + 6.2);
    const MS = { neutral: [0.2, 0], smile: [1.4, 0], grin: [1.8, 1], smirk: [0.9, 0], serious: [-0.4, 0], open: [0.3, 2] }[a.mouth] || [0.2, 0];
    const curve = MS[0], smirk = a.mouth === 'smirk' ? 1 : 0;
    const lx = 50 - mw, rx2 = 50 + mw, lyy = my - curve * 0.6, ryy = my - curve * 0.6 - smirk * 0.9;
    let mouth = '';
    if (MS[1] === 1) mouth = '<path d="M' + f(lx) + ' ' + f(lyy) + ' C' + f(50 - mw * 0.5) + ' ' + f(my + 3.4) + ' ' + f(50 + mw * 0.5) + ' ' + f(my + 3.4) + ' ' + f(rx2) + ' ' + f(ryy) + ' C' + f(50 + mw * 0.5) + ' ' + f(my + 0.6) + ' ' + f(50 - mw * 0.5) + ' ' + f(my + 0.6) + ' ' + f(lx) + ' ' + f(lyy) + ' Z" fill="#3A1414"/><path d="M' + f(lx + 0.8) + ' ' + f(lyy + 0.3) + ' C' + f(50 - mw * 0.4) + ' ' + f(my + 1.6) + ' ' + f(50 + mw * 0.4) + ' ' + f(my + 1.6) + ' ' + f(rx2 - 0.8) + ' ' + f(ryy + 0.3) + ' L' + f(rx2 - 1.2) + ' ' + f(my + 0.9) + ' C' + f(50 + mw * 0.3) + ' ' + f(my + 1.1) + ' ' + f(50 - mw * 0.3) + ' ' + f(my + 1.1) + ' ' + f(lx + 1.2) + ' ' + f(my + 0.9) + ' Z" fill="#F3EEE6"/>';
    else if (MS[1] === 2) mouth = '<ellipse cx="50" cy="' + f(my + 0.8) + '" rx="' + f(mw * 0.45) + '" ry="1.9" fill="#3A1414"/><ellipse cx="50" cy="' + f(my + 1.8) + '" rx="' + f(mw * 0.3) + '" ry=".7" fill="#A04048" fill-opacity=".8"/>';
    mouth += '<path d="M' + f(lx) + ' ' + f(lyy) + ' C' + f(50 - mw * 0.55) + ' ' + f(my - 1.2 - lp) + ' ' + f(50 - 0.9) + ' ' + f(my - 1.3 - lp) + ' 50 ' + f(my - 0.6 - lp * 0.6) + ' C' + f(50 + 0.9) + ' ' + f(my - 1.3 - lp) + ' ' + f(50 + mw * 0.55) + ' ' + f(my - 1.2 - lp) + ' ' + f(rx2) + ' ' + f(ryy) +
      ' C' + f(50 + mw * 0.4) + ' ' + f(my + curve * 0.25) + ' ' + f(50 - mw * 0.4) + ' ' + f(my + curve * 0.25) + ' ' + f(lx) + ' ' + f(lyy) + ' Z" fill="' + mix(lipBase, '#000', 0.12) + '"/>';
    if (MS[1] !== 1 && MS[1] !== 2) mouth += '<path d="M' + f(lx + 0.4) + ' ' + f(lyy + 0.1) + ' C' + f(50 - mw * 0.4) + ' ' + f(my + 1.8 + lp + curve * 0.4) + ' ' + f(50 + mw * 0.4) + ' ' + f(my + 1.8 + lp + curve * 0.4) + ' ' + f(rx2 - 0.4) + ' ' + f(ryy + 0.1) + ' C' + f(50 + mw * 0.4) + ' ' + f(my + curve * 0.3 + 0.3) + ' ' + f(50 - mw * 0.4) + ' ' + f(my + curve * 0.3 + 0.3) + ' ' + f(lx + 0.4) + ' ' + f(lyy + 0.1) + ' Z" fill="' + lipBase + '"/>' +
      '<ellipse cx="50.6" cy="' + f(my + 1.1 + lp * 0.5) + '" rx="' + f(mw * 0.32) + '" ry=".35" fill="#fff" fill-opacity=".22"/>';
    mouth += '<path d="M' + f(lx - 0.2) + ' ' + f(lyy) + ' C' + f(50 - mw * 0.4) + ' ' + f(my + curve * 0.6 + 0.2) + ' ' + f(50 + mw * 0.4) + ' ' + f(my + curve * 0.6 + 0.2) + ' ' + f(rx2 + 0.2) + ' ' + f(ryy) + '" fill="none" stroke="#2A0E0C" stroke-width=".55" stroke-linecap="round"/>';
    if (curve > 0.8) mouth += '<path d="M' + f(lx - 0.6) + ' ' + f(lyy - 0.8) + ' q-0.5 0.8 0.1 1.6 M' + f(rx2 + 0.6) + ' ' + f(ryy - 0.8) + ' q0.5 0.8 -0.1 1.6" fill="none" stroke="' + skDD + '" stroke-opacity=".35" stroke-width=".4" stroke-linecap="round"/>';

    // ---------- capelli ----------
    const k = w / 14.2, hx = (x) => f(50 + (x - 50) * k);
    const ht = (d) => d.replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g, (m, x, _1, y) => hx(+x) + ' ' + (+y + (top - 23)).toFixed(2));
    const FRONT = {
      short: 'M34 43 C32 30 38 21 50 20 C62 21 68 29 66 43 C64 35 61 31 56 30 C50 32 43 31 38 33 C36 35 35 39 34 43 Z',
      buzz: 'M35.5 39 C36 29 42 23.5 50 23.5 C58 23.5 64 29 64.5 39 C61 32 56 30 50 30 C44 30 39 32 35.5 39 Z',
      side: 'M34 44 C31 28 39 19 51 18.5 C63 19 69 27 66 42 C64 34 61 30 56 29.5 C48 29 42 31 38.5 37 C37 39.5 35.5 41.5 34 44 Z M56 29.5 C58 24 62 22 64 23',
      quiff: 'M34 42 C32 30 37 22 45 18 C47 12 56 11 61 15 C64 17 62 21 59 21 C65 24 68 31 66 42 C64 35 61 31 55 30 C48 31 41 31 37 35 C35.5 37 34.6 39.5 34 42 Z',
      fringe: 'M34 46 C31 29 38 20 50 19.5 C62 20 69 29 66 46 C65 40 63 36 61 34 C60 37 58 38 56 37 C55 39 51 39.5 49 38 C47 39.5 43 39.5 42 37.5 C40 38.5 38 38 37.5 36 C36 38.5 35 42 34 46 Z',
      slick: 'M34.5 40 C33.5 28 40 20.5 50.5 20.5 C61 20.5 67 28 65.5 40 C63 33 58 29.5 50.5 29.2 C43 29.5 37 33 34.5 40 Z',
      curly: 'M31.5 45 C27 38 29.5 29 34.5 25.5 C34 18.5 41 14.5 46.5 16.5 C50.5 12.5 58 13.5 61.5 18 C67.5 18 71.5 24 69.5 30.5 C72.5 35.5 71.5 41.5 68.5 45 C67 38 63 32 58 31.5 C55 33.5 51 33 49 31.5 C46 33.5 41 33.5 39.5 31.5 C35 33 32.5 39 31.5 45 Z',
      wavy: 'M33 46 C30 30 37 19 50 18.5 C63 19 70 30 67 46 C66 39 63.5 34 60 32 C58 35 54 36 51 34 C48 36.5 43 36.5 41 33.5 C37.5 35 34.5 40 33 46 Z',
      afro: 'M28.5 47 C22 30 32 11 50 11 C68 11 78 30 71.5 47 C69 37 63 30 56 29.5 C52 31 48 31 44 29.5 C37 30 31 37 28.5 47 Z',
      long: 'M33 44 C31 27 39 19 50 18.5 C61 19 69 27 67 44 C65 35 60 30.5 53 30 C51 32 48 33 45 32 C40 33 35 37 33 44 Z',
      bob: 'M32.5 52 C29 30 38 19 50 18.5 C62 19 71 30 67.5 52 C66.5 43 64 37 60 33 C56 33.5 48 32 42 31.5 C37 35 34 42 32.5 52 Z',
      bun: 'M34.5 41 C33.5 28 41 21.5 50 21.5 C59 21.5 66.5 28 65.5 41 C62 33 57 30 50 30 C43 30 38 33 34.5 41 Z',
      pony: 'M34 42 C33 28 40.5 20.5 50 20.5 C59.5 20.5 67 28 66 42 C63 34 58 30 50 30 C42 30 37 34 34 42 Z',
      braids: 'M33.5 43 C32 28 40 20.5 50 20.5 C60 20.5 68 28 66.5 43 C64 34 58.5 30 50 30 C41.5 30 36 34 33.5 43 Z',
      dreads: 'M32 45 C29 29 38 18.5 50 18.5 C62 18.5 71 29 68 45 C66 37 61 31.5 50 31 C39 31.5 34 37 32 45 Z',
      mullet: 'M34 43 C32 30 38 21 50 20 C62 21 68 29 66 43 C64 35 61 31 56 30 C50 32 43 31 38 33 C36 35 35 39 34 43 Z',
      mohawk: 'M44.5 31 C44 24 45 15 48 9 L50 13 L52 8 C55 15 56 24 55.5 31 C52.5 29.5 47.5 29.5 44.5 31 Z',
      bald: '',
    };
    const BACK = {
      long: 'M32 42 C29 58 31 72 27 82 C34 84 40 82 44 79 L44 62 Z M68 42 C71 58 69 72 73 82 C66 84 60 82 56 79 L56 62 Z',
      wavy: 'M33 44 C30 54 33 62 31 70 C35 72 39 71 42 68 L42 58 Z M67 44 C70 54 67 62 69 70 C65 72 61 71 58 68 L58 58 Z',
      bob: 'M32.5 46 C31 56 32 62 35 66 L42 64 L41 55 Z M67.5 46 C69 56 68 62 65 66 L58 64 L59 55 Z',
      bun: 'M43 16 C43 10 57 10 57 16 C57 22 43 22 43 16 Z',
      pony: 'M60 26 C70 28 72 42 68 58 C66 66 62 70 60 72 C61 62 63 50 60 38 Z',
      braids: 'M34 40 C31 54 33 68 31 80 L35 80 C37 68 36 54 37 42 Z M66 40 C69 54 67 68 69 80 L65 80 C63 68 64 54 63 42 Z',
      dreads: 'M32 42 C29 55 31 66 29 76 L33 77 C35 66 34 54 36 44 Z M68 42 C71 55 69 66 71 76 L67 77 C65 66 66 54 64 44 Z M37 40 C35 52 37 62 36 72 L39.5 72 C40 62 39 52 40 42 Z M63 40 C65 52 63 62 64 72 L60.5 72 C60 62 61 52 60 42 Z',
      mullet: 'M35 46 C34 56 36 62 38 66 L44 64 L42 54 Z M65 46 C66 56 64 62 62 66 L56 64 L58 54 Z',
      afro: '',
    };
    const strands = {
      short: 'M40 25 C45 23 52 23 58 25 M38 29 C44 26 54 26 62 29',
      side: 'M42 23 C48 21 56 21 62 24 M40 27 C46 25 54 25 60 27',
      quiff: 'M46 16 C50 13 56 13 59 16 M42 22 C47 19 54 18 60 21',
      slick: 'M38 26 C44 23 56 23 62 26 M40 23 C46 21 54 21 60 23 M37 30 C44 27 56 27 63 30',
      wavy: 'M38 26 C42 23 46 25 50 23 C54 25 58 23 62 26',
      long: 'M40 24 C45 22 55 22 60 24',
      bob: 'M40 24 C45 22 55 22 60 24 M37 29 C44 26 56 26 63 29',
      braids: 'M50 21 V30 M44 22 C45 25 45 28 44 31 M56 22 C55 25 55 28 56 31',
      dreads: 'M40 24 C44 22 56 22 60 24',
    };
    const hairFront = FRONT[a.hair] != null ? FRONT[a.hair] : FRONT.short;
    const hairBack = BACK[a.hair] || '';
    const fillH = 'url(#' + id + 'h)';
    let hairF = hairFront ? '<path d="' + ht(hairFront) + '" fill="' + fillH + '"/>' : '';
    if (strands[a.hair]) hairF += '<path d="' + ht(strands[a.hair]) + '" fill="none" stroke="' + hcL + '" stroke-opacity=".35" stroke-width=".5" stroke-linecap="round"/>';
    if (a.hair === 'curly' || a.hair === 'afro') { let c = ''; const R = a.hair === 'afro' ? 9 : 6; for (let i = 0; i < 26; i++) { const t = i / 26 * Math.PI, rr = R + (i % 3); c += '<circle cx="' + hx(50 + Math.cos(t + Math.PI) * (a.hair === 'afro' ? 19 : 15) * (0.7 + (i % 4) * 0.08)) + '" cy="' + f(top + (a.hair === 'afro' ? 5 : 7) - Math.sin(t) * (a.hair === 'afro' ? 10 : 6) * (0.6 + (i % 3) * 0.15) + 6) + '" r="' + f(rr * 0.22) + '" fill="none" stroke="' + hcL + '" stroke-opacity=".28" stroke-width=".45"/>'; } hairF += c; }
    if (a.hair === 'buzz') hairF = '<path d="' + ht(hairFront) + '" fill="' + hc + '" fill-opacity=".85"/><path d="' + ht(hairFront) + '" fill="url(#' + id + 'dots)"/>';
    const hairB = hairBack ? '<path d="' + ht(hairBack) + '" fill="' + mix(hc, '#000', 0.25) + '"/>' : '';

    // ---------- barba ----------
    const bc = mix(hc, '#000', 0.1);
    const jawLine = (yy) => 'M' + f(50 - jawW + 0.2) + ' ' + f(yy) + ' C' + f(50 - jawW) + ' ' + f(chinY - 5) + ' ' + f(50 - chinW) + ' ' + f(chinY + 0.5) + ' 50 ' + f(chinY + 0.8) + ' C' + f(50 + chinW) + ' ' + f(chinY + 0.5) + ' ' + f(50 + jawW) + ' ' + f(chinY - 5) + ' ' + f(50 + jawW - 0.2) + ' ' + f(yy);
    const moust = '<path d="M' + f(50 - mw - 0.6) + ' ' + f(my - 0.4) + ' C' + f(50 - mw) + ' ' + f(my - 2.8) + ' 48 ' + f(my - 3) + ' 50 ' + f(my - 2.1) + ' C52 ' + f(my - 3) + ' ' + f(50 + mw) + ' ' + f(my - 2.8) + ' ' + f(50 + mw + 0.6) + ' ' + f(my - 0.4) + ' C' + f(50 + mw - 1) + ' ' + f(my - 1.3) + ' 51 ' + f(my - 1.5) + ' 50 ' + f(my - 1.2) + ' C49 ' + f(my - 1.5) + ' ' + f(50 - mw + 1) + ' ' + f(my - 1.3) + ' ' + f(50 - mw - 0.6) + ' ' + f(my - 0.4) + ' Z" fill="' + bc + '"/>';
    const BEARD = {
      none: '',
      stubble: '<path d="' + jawLine(cy + 3) + ' C' + f(50 + jawW - 3) + ' ' + f(my + 2) + ' 54 ' + f(my + 1.5) + ' 50 ' + f(my + 1.5) + ' C46 ' + f(my + 1.5) + ' ' + f(50 - jawW + 3) + ' ' + f(my + 2) + ' ' + f(50 - jawW + 0.2) + ' ' + f(cy + 3) + ' Z" fill="url(#' + id + 'dots)" fill-opacity=".9"/><path d="M' + f(50 - mw) + ' ' + f(my - 1.6) + ' Q50 ' + f(my - 3.4) + ' ' + f(50 + mw) + ' ' + f(my - 1.6) + '" fill="none" stroke="' + bc + '" stroke-opacity=".35" stroke-width="1.4"/>',
      moustache: moust,
      goatee: moust + '<path d="M' + f(50 - mw * 0.75) + ' ' + f(my + 2) + ' C' + f(50 - mw * 0.7) + ' ' + f(chinY + 0.5) + ' ' + f(50 + mw * 0.7) + ' ' + f(chinY + 0.5) + ' ' + f(50 + mw * 0.75) + ' ' + f(my + 2) + ' C52 ' + f(my + 3) + ' 48 ' + f(my + 3) + ' ' + f(50 - mw * 0.75) + ' ' + f(my + 2) + ' Z" fill="' + bc + '"/>',
      circle: moust + '<path d="M' + f(50 - mw - 0.4) + ' ' + f(my - 0.4) + ' C' + f(50 - mw - 1.5) + ' ' + f(my + 4) + ' ' + f(50 - chinW) + ' ' + f(chinY + 0.6) + ' 50 ' + f(chinY + 0.8) + ' C' + f(50 + chinW) + ' ' + f(chinY + 0.6) + ' ' + f(50 + mw + 1.5) + ' ' + f(my + 4) + ' ' + f(50 + mw + 0.4) + ' ' + f(my - 0.4) + ' C' + f(50 + mw - 0.5) + ' ' + f(my + 2.4) + ' 52 ' + f(my + 3) + ' 50 ' + f(my + 3) + ' C48 ' + f(my + 3) + ' ' + f(50 - mw + 0.5) + ' ' + f(my + 2.4) + ' ' + f(50 - mw - 0.4) + ' ' + f(my - 0.4) + ' Z" fill="' + bc + '"/>',
      chinstrap: '<path d="' + jawLine(cy + 1) + ' L' + f(50 + jawW - 1.6) + ' ' + f(cy + 1) + ' C' + f(50 + jawW - 1.8) + ' ' + f(chinY - 6) + ' ' + f(50 + chinW - 1) + ' ' + f(chinY - 1.2) + ' 50 ' + f(chinY - 1) + ' C' + f(50 - chinW + 1) + ' ' + f(chinY - 1.2) + ' ' + f(50 - jawW + 1.8) + ' ' + f(chinY - 6) + ' ' + f(50 - jawW + 1.6) + ' ' + f(cy + 1) + ' Z" fill="' + bc + '"/>',
      full: '<path d="' + jawLine(cy + 1) + ' C' + f(50 + jawW - 2.5) + ' ' + f(my - 1) + ' ' + f(50 + mw + 1.5) + ' ' + f(my - 3) + ' 50 ' + f(my - 2.4) + ' C' + f(50 - mw - 1.5) + ' ' + f(my - 3) + ' ' + f(50 - jawW + 2.5) + ' ' + f(my - 1) + ' ' + f(50 - jawW + 0.2) + ' ' + f(cy + 1) + ' Z" fill="' + bc + '"/><path d="M' + f(50 - mw + 0.3) + ' ' + f(my + 0.6) + ' C' + f(50 - mw * 0.4) + ' ' + f(my + 2.3) + ' ' + f(50 + mw * 0.4) + ' ' + f(my + 2.3) + ' ' + f(50 + mw - 0.3) + ' ' + f(my + 0.6) + '" fill="none" stroke="' + skin + '" stroke-opacity=".0" stroke-width="1"/>',
      long: '<path d="' + jawLine(cy + 1).replace(/50 (\d+(\.\d+)?) C/, '50 ' + f(chinY + 9) + ' C') + ' C' + f(50 + jawW - 2.5) + ' ' + f(my - 1) + ' ' + f(50 + mw + 1.5) + ' ' + f(my - 3) + ' 50 ' + f(my - 2.4) + ' C' + f(50 - mw - 1.5) + ' ' + f(my - 3) + ' ' + f(50 - jawW + 2.5) + ' ' + f(my - 1) + ' ' + f(50 - jawW + 0.2) + ' ' + f(cy + 1) + ' Z" fill="' + bc + '"/>',
    };
    let beard = BEARD[a.beard] || '';
    if (a.beard === 'full' || a.beard === 'long') beard += '<path d="M' + f(50 - mw + 0.4) + ' ' + f(my - 0.2) + ' C' + f(50 - mw * 0.4) + ' ' + f(my + 1.8) + ' ' + f(50 + mw * 0.4) + ' ' + f(my + 1.8) + ' ' + f(50 + mw - 0.4) + ' ' + f(my - 0.2) + ' C' + f(50 + mw * 0.4) + ' ' + f(my + 0.2) + ' ' + f(50 - mw * 0.4) + ' ' + f(my + 0.2) + ' ' + f(50 - mw + 0.4) + ' ' + f(my - 0.2) + ' Z" fill="' + lipBase + '"/>';
    if (beard && a.beard !== 'stubble' && a.beard !== 'moustache') beard += '<path d="' + jawLine(cy + 3) + '" fill="none" stroke="' + hcL + '" stroke-opacity=".18" stroke-width=".5" stroke-dasharray=".6 1.1"/>';

    // ---------- vestiti ----------
    const neck = '<path d="M' + f(50 - w * 0.42) + ' ' + f(chinY - 8) + ' L' + f(50 - w * 0.44) + ' 79 C' + f(50 - 3) + ' 82 ' + f(50 + 3) + ' 82 ' + f(50 + w * 0.44) + ' 79 L' + f(50 + w * 0.42) + ' ' + f(chinY - 8) + ' Z" fill="' + skin + '"/>' +
      '<path d="M' + f(50 - w * 0.43) + ' ' + f(chinY - 2) + ' C' + f(50 - 3) + ' ' + f(chinY + 4) + ' ' + f(50 + 3) + ' ' + f(chinY + 4) + ' ' + f(50 + w * 0.43) + ' ' + f(chinY - 2) + ' L' + f(50 + w * 0.43) + ' ' + f(chinY + 5) + ' C' + f(50 + 2) + ' ' + f(chinY + 7) + ' ' + f(50 - 2) + ' ' + f(chinY + 7) + ' ' + f(50 - w * 0.43) + ' ' + f(chinY + 5) + ' Z" fill="' + skDD + '" fill-opacity=".45"/>' +
      '<path d="M' + f(50 + w * 0.1) + ' ' + f(chinY) + ' L' + f(50 + w * 0.44) + ' ' + f(chinY - 6) + ' L' + f(50 + w * 0.44) + ' 79 C' + f(50 + 3) + ' 81 51 81 ' + f(50 + w * 0.15) + ' 80 Z" fill="' + skDD + '" fill-opacity=".25"/>';
    const body = 'M8 100 C9 86 20 78 36 76 C40 78 45 79.5 50 79.5 C55 79.5 60 78 64 76 C80 78 91 86 92 100 Z';
    const OUT = {
      hoodie: '<path d="' + body + '" fill="url(#' + id + 'c)"/><path d="M33 76.5 C37 84 44 87 50 87 C56 87 63 84 67 76.5 C62 79 56 80.5 50 80.5 C44 80.5 38 79 33 76.5 Z" fill="' + clD + '"/><path d="M45 86 L44 97 M55 86 L56 97" stroke="' + clL + '" stroke-width=".7" stroke-linecap="round"/><circle cx="44" cy="97.5" r=".9" fill="' + clL + '"/><circle cx="56" cy="97.5" r=".9" fill="' + clL + '"/>',
      tee: '<path d="' + body + '" fill="url(#' + id + 'c)"/><path d="M40 77.6 C43 81.5 57 81.5 60 77.6" fill="none" stroke="' + clD + '" stroke-width="1.6"/>',
      jersey: '<path d="' + body + '" fill="url(#' + id + 'c)"/><path d="M41 77.5 L50 84 L59 77.5" fill="none" stroke="' + (lum(cloth) > 0.6 ? '#151515' : '#F2EFE7') + '" stroke-width="1.5"/><path d="M20 82 L27 100 M80 82 L73 100" stroke="' + (lum(cloth) > 0.6 ? '#151515' : '#F2EFE7') + '" stroke-width="2.2" stroke-opacity=".8"/><text x="50" y="98" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="10" fill="' + (lum(cloth) > 0.6 ? '#151515' : '#F2EFE7') + '">' + (Math.max(1, Math.min(99, +a.num || 10))) + '</text>',
      bomber: '<path d="' + body + '" fill="url(#' + id + 'c)"/><path d="M38 77.5 C42 80 46 81 50 81 C54 81 58 80 62 77.5 L60 75.5 C56 77.5 44 77.5 40 75.5 Z" fill="' + clD + '"/><path d="M50 81 V100" stroke="' + clD + '" stroke-width="1.2"/><path d="M50.8 81 V100" stroke="#C9B48A" stroke-width=".4" stroke-dasharray="1 .6"/><path d="M38 77 L39 80 M62 77 L61 80" stroke="' + p.acc + '" stroke-width="1.2"/>',
      turtle: '<path d="' + body + '" fill="url(#' + id + 'c)"/><path d="M' + f(50 - w * 0.5) + ' 71 C44 70 56 70 ' + f(50 + w * 0.5) + ' 71 L' + f(50 + w * 0.55) + ' 79 C56 81 44 81 ' + f(50 - w * 0.55) + ' 79 Z" fill="' + clL + '"/><path d="M' + f(50 - w * 0.5) + ' 73.5 C44 72.5 56 72.5 ' + f(50 + w * 0.5) + ' 73.5 M' + f(50 - w * 0.52) + ' 76 C44 75 56 75 ' + f(50 + w * 0.52) + ' 76" fill="none" stroke="' + clD + '" stroke-width=".5"/>',
      suit: '<path d="' + body + '" fill="#141416"/><path d="M42 78 L50 92 L58 78 C55 79.5 45 79.5 42 78 Z" fill="#EDE9DD"/><path d="M48.6 81 L51.4 81 L52 84 L50 98 L48 84 Z" fill="' + cloth + '"/><path d="M36 76.5 L43 79 L49 98 L38 86 L41 82 Z M64 76.5 L57 79 L51 98 L62 86 L59 82 Z" fill="#1E1E22"/>',
      tank: '<path d="M8 100 C9 86 20 78 36 76 C40 78 45 79.5 50 79.5 C55 79.5 60 78 64 76 C80 78 91 86 92 100 Z" fill="' + skin + '"/><path d="M24 100 C26 90 30 82 36 79 C40 85 46 87 50 87 C54 87 60 85 64 79 C70 82 74 90 76 100 Z" fill="url(#' + id + 'c)"/>',
    };
    const outfit = OUT[a.outfit] || OUT.hoodie;
    // controluce di fazione sul lato destro
    const rimBody = '<path d="M91.5 99 C90 87 81 79.5 66 77" fill="none" stroke="' + rim + '" stroke-opacity=".9" stroke-width="1.2" stroke-linecap="round"/>';

    // ---------- accessori ----------
    const egx = (sd) => 50 + sd * gap;
    const er = ES[0] * es + 1.1;
    const GL = {
      none: '',
      round: '<g fill="#fff" fill-opacity=".07" stroke="#16110E" stroke-width=".9"><circle cx="' + f(egx(-1)) + '" cy="' + f(ey) + '" r="' + f(er) + '"/><circle cx="' + f(egx(1)) + '" cy="' + f(ey) + '" r="' + f(er) + '"/></g><path d="M' + f(egx(-1) + er) + ' ' + f(ey - 0.4) + ' Q50 ' + f(ey - 1.6) + ' ' + f(egx(1) - er) + ' ' + f(ey - 0.4) + ' M' + f(egx(-1) - er) + ' ' + f(ey - 0.6) + ' L' + f(50 - w + 0.5) + ' ' + f(ey - 1.2) + ' M' + f(egx(1) + er) + ' ' + f(ey - 0.6) + ' L' + f(50 + w - 0.5) + ' ' + f(ey - 1.2) + '" fill="none" stroke="#16110E" stroke-width=".8"/>',
      square: '<g fill="#fff" fill-opacity=".07" stroke="#0F0F0F" stroke-width="1.15"><rect x="' + f(egx(-1) - er - 0.3) + '" y="' + f(ey - er * 0.78) + '" width="' + f(er * 2 + 0.6) + '" height="' + f(er * 1.55) + '" rx="1.2"/><rect x="' + f(egx(1) - er - 0.3) + '" y="' + f(ey - er * 0.78) + '" width="' + f(er * 2 + 0.6) + '" height="' + f(er * 1.55) + '" rx="1.2"/></g><path d="M' + f(egx(-1) + er + 0.3) + ' ' + f(ey - 0.6) + ' Q50 ' + f(ey - 1.6) + ' ' + f(egx(1) - er - 0.3) + ' ' + f(ey - 0.6) + ' M' + f(egx(-1) - er - 0.3) + ' ' + f(ey - 0.8) + ' L' + f(50 - w + 0.5) + ' ' + f(ey - 1.2) + ' M' + f(egx(1) + er + 0.3) + ' ' + f(ey - 0.8) + ' L' + f(50 + w - 0.5) + ' ' + f(ey - 1.2) + '" fill="none" stroke="#0F0F0F" stroke-width="1.1"/>',
      aviator: '<g stroke="#C9A85A" stroke-width=".6"><path d="M' + f(egx(-1) - er) + ' ' + f(ey - er * 0.7) + ' H' + f(egx(-1) + er) + ' C' + f(egx(-1) + er + 0.4) + ' ' + f(ey + er * 0.6) + ' ' + f(egx(-1)) + ' ' + f(ey + er * 1.2) + ' ' + f(egx(-1) - er * 0.6) + ' ' + f(ey + er * 0.6) + ' Z" fill="#2A2A30" fill-opacity=".75"/><path d="M' + f(egx(1) + er) + ' ' + f(ey - er * 0.7) + ' H' + f(egx(1) - er) + ' C' + f(egx(1) - er - 0.4) + ' ' + f(ey + er * 0.6) + ' ' + f(egx(1)) + ' ' + f(ey + er * 1.2) + ' ' + f(egx(1) + er * 0.6) + ' ' + f(ey + er * 0.6) + ' Z" fill="#2A2A30" fill-opacity=".75"/><path d="M' + f(egx(-1) + er) + ' ' + f(ey - er * 0.6) + ' H' + f(egx(1) - er) + ' M' + f(egx(-1) - er) + ' ' + f(ey - er * 0.7) + ' L' + f(50 - w + 0.5) + ' ' + f(ey - 1.4) + ' M' + f(egx(1) + er) + ' ' + f(ey - er * 0.7) + ' L' + f(50 + w - 0.5) + ' ' + f(ey - 1.4) + '" fill="none"/></g><path d="M' + f(egx(-1) - er * 0.4) + ' ' + f(ey - er * 0.3) + ' l2 0" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/>',
      cat: '<g fill="#fff" fill-opacity=".06" stroke="#1A0E10" stroke-width="1.2"><path d="M' + f(egx(-1) - er - 0.8) + ' ' + f(ey - er * 1.1) + ' C' + f(egx(-1)) + ' ' + f(ey - er * 0.8) + ' ' + f(egx(-1) + er) + ' ' + f(ey - er * 0.8) + ' ' + f(egx(-1) + er) + ' ' + f(ey) + ' C' + f(egx(-1) + er) + ' ' + f(ey + er * 0.9) + ' ' + f(egx(-1) - er * 0.6) + ' ' + f(ey + er * 0.9) + ' ' + f(egx(-1) - er - 0.8) + ' ' + f(ey - er * 1.1) + ' Z"/><path d="M' + f(egx(1) + er + 0.8) + ' ' + f(ey - er * 1.1) + ' C' + f(egx(1)) + ' ' + f(ey - er * 0.8) + ' ' + f(egx(1) - er) + ' ' + f(ey - er * 0.8) + ' ' + f(egx(1) - er) + ' ' + f(ey) + ' C' + f(egx(1) - er) + ' ' + f(ey + er * 0.9) + ' ' + f(egx(1) + er * 0.6) + ' ' + f(ey + er * 0.9) + ' ' + f(egx(1) + er + 0.8) + ' ' + f(ey - er * 1.1) + ' Z"/></g><path d="M' + f(egx(-1) + er) + ' ' + f(ey - 0.4) + ' Q50 ' + f(ey - 1.4) + ' ' + f(egx(1) - er) + ' ' + f(ey - 0.4) + '" fill="none" stroke="#1A0E10" stroke-width="1"/>',
      shades: '<g fill="url(#' + id + 'sh)"><rect x="' + f(egx(-1) - er - 0.4) + '" y="' + f(ey - er * 0.72) + '" width="' + f(er * 2 + 0.8) + '" height="' + f(er * 1.45) + '" rx="' + f(er * 0.45) + '"/><rect x="' + f(egx(1) - er - 0.4) + '" y="' + f(ey - er * 0.72) + '" width="' + f(er * 2 + 0.8) + '" height="' + f(er * 1.45) + '" rx="' + f(er * 0.45) + '"/></g><path d="M' + f(egx(-1) + er + 0.4) + ' ' + f(ey - 0.8) + ' H' + f(egx(1) - er - 0.4) + ' M' + f(egx(-1) - er - 0.4) + ' ' + f(ey - 0.6) + ' L' + f(50 - w + 0.5) + ' ' + f(ey - 1.2) + ' M' + f(egx(1) + er + 0.4) + ' ' + f(ey - 0.6) + ' L' + f(50 + w - 0.5) + ' ' + f(ey - 1.2) + '" stroke="#050505" stroke-width="1.3"/>',
      visor: '<path d="M' + f(50 - w - 0.5) + ' ' + f(ey - 2.4) + ' C' + f(50 - w * 0.4) + ' ' + f(ey - 3.6) + ' ' + f(50 + w * 0.4) + ' ' + f(ey - 3.6) + ' ' + f(50 + w + 0.5) + ' ' + f(ey - 2.4) + ' L' + f(50 + w) + ' ' + f(ey + 2.4) + ' C' + f(50 + w * 0.4) + ' ' + f(ey + 3.4) + ' ' + f(50 - w * 0.4) + ' ' + f(ey + 3.4) + ' ' + f(50 - w) + ' ' + f(ey + 2.4) + ' Z" fill="url(#' + id + 'vz)" stroke="#0A0A0A" stroke-width=".6"/>',
    };
    const HT = {
      none: '',
      cap: '<path d="' + ht('M33 37 C32 23 40 17.5 50.5 17.5 C61 17.5 68 23 67.5 37 Z') + '" fill="' + acc + '"/><path d="' + ht('M33 37 C32 23 40 17.5 50.5 17.5 C46 22 45 30 46 37 Z') + '" fill="#000" fill-opacity=".18"/><path d="' + ht('M33 35.5 C44 33.5 56 33.5 67.5 35.5 L68 38 C56 36 44 36 32.5 38 Z') + '" fill="' + mix(acc, '#000', 0.35) + '"/><path d="' + ht('M31 37.5 C40 35.5 60 35.5 69 37.5 C72 39 78 40 82 41.5 C74 43 64 41 54 40.5 C44 40 37 40.5 31 37.5 Z') + '" fill="' + mix(acc, '#000', 0.25) + '"/><circle cx="' + hx(50.5) + '" cy="' + f(18.5 + top - 23) + '" r="1" fill="' + mix(acc, '#000', 0.4) + '"/>',
      backcap: '<path d="' + ht('M33 37 C32 23 40 17.5 50.5 17.5 C61 17.5 68 23 67.5 37 Z') + '" fill="' + acc + '"/><path d="' + ht('M45 35 C45 31 56 31 56 35 Z') + '" fill="#000" fill-opacity=".5"/><path d="' + ht('M33 35.5 C44 33.5 56 33.5 67.5 35.5 L68 38 C56 36 44 36 32.5 38 Z') + '" fill="' + mix(acc, '#000', 0.35) + '"/><path d="' + ht('M42 20 C46 16 56 16 60 20 C56 18.5 46 18.5 42 20 Z') + '" fill="' + mix(acc, '#000', 0.3) + '"/>',
      beanie: '<path d="' + ht('M32 39 C31 22 40 14.5 50 14.5 C60 14.5 69 22 68 39 Z') + '" fill="url(#' + id + 'bn)"/><path d="' + ht('M31 35 C43 33 57 33 69 35 L69.4 41 C57 39 43 39 30.6 41 Z') + '" fill="' + mix(acc, '#000', 0.25) + '"/><path d="' + ht('M36 35 V41 M40 34.6 V40.6 M44 34.3 V40.3 M48 34.1 V40.1 M52 34.1 V40.1 M56 34.3 V40.3 M60 34.6 V40.6 M64 35 V41') + '" stroke="#000" stroke-opacity=".2" stroke-width=".5"/>',
      bucket: '<path d="' + ht('M34 34 C34 22 41 17 50 17 C59 17 66 22 66 34 Z') + '" fill="#D8CDB4"/><path d="' + ht('M24 39 C30 33 70 33 76 39 C70 37.5 30 37.5 24 39 Z M28 37 C34 34 66 34 72 37 L66 34 L34 34 Z') + '" fill="#C2B597"/><path d="' + ht('M34 31 C44 29 56 29 66 31 L66 34 C56 32.5 44 32.5 34 34 Z') + '" fill="' + acc + '"/>',
      fedora: '<path d="' + ht('M16 34 C16 29.5 84 29.5 84 34 C84 37 16 37 16 34 Z') + '" fill="#0E0E0F"/><path d="' + ht('M34 32 C33.5 19 40 12.5 50 12.5 C60 12.5 66.5 19 66 32 Z') + '" fill="#141416"/><path d="' + ht('M46 13 C48 17 52 17 54 13') + '" fill="none" stroke="#000" stroke-width=".9"/><path d="' + ht('M34 28 C44 27 56 27 66 28 V32 C56 31 44 31 34 32 Z') + '" fill="' + acc + '"/>',
      band: '<path d="' + ht('M32.5 30 C40 26 60 26 67.5 30 L67 34.5 C60 31 40 31 33 34.5 Z') + '" fill="' + acc + '"/>',
    };
    const EAR = {
      none: '',
      gold: '<circle cx="' + f(50 + w + 0.6) + '" cy="52.4" r="1.5" fill="none" stroke="#E8C25A" stroke-width=".75"/><circle cx="' + f(50 - w - 0.6) + '" cy="52.4" r="1.5" fill="none" stroke="#C9A24A" stroke-width=".75"/>',
      silver: '<circle cx="' + f(50 + w + 0.6) + '" cy="52.4" r="1.5" fill="none" stroke="#DADDE2" stroke-width=".75"/><circle cx="' + f(50 - w - 0.6) + '" cy="52.4" r="1.5" fill="none" stroke="#B8BCC4" stroke-width=".75"/>',
      stud: '<circle cx="' + f(50 + w + 0.3) + '" cy="51.3" r=".75" fill="#F4FAFF"/><circle cx="' + f(50 - w - 0.3) + '" cy="51.3" r=".75" fill="#DCE6EE"/>',
    };
    const EX = {
      none: '',
      chain: '<path d="M38 78.6 C42 85 58 85 62 78.6" fill="none" stroke="#E2C06A" stroke-width=".9" stroke-dasharray="1.1 .5"/><circle cx="50" cy="84.6" r="1.4" fill="#E2C06A"/>',
      phones: '<path d="' + ht('M33.5 44 C31 25 40 16 50 16 C60 16 69 25 66.5 44') + '" fill="none" stroke="#151515" stroke-width="2.2"/><rect x="' + f(50 - w - 3.2) + '" y="41" width="5" height="10" rx="2.2" fill="#1A1A1A"/><rect x="' + f(50 + w - 1.8) + '" y="41" width="5" height="10" rx="2.2" fill="#1A1A1A"/><rect x="' + f(50 + w - 1.2) + '" y="43" width="3.6" height="6" rx="1.4" fill="' + acc + '"/>',
      nosering: '<path d="M' + f(50 + nwid * 0.55) + ' ' + f(ny + 0.2) + ' a1 1 0 1 1 -1.2 1.1" fill="none" stroke="#DADDE2" stroke-width=".5"/>',
      scar: '<path d="M' + f(egx(1) + 1.2) + ' ' + f(ey - 5) + ' L' + f(egx(1) - 0.3) + ' ' + f(ey + 4) + '" stroke="' + skL + '" stroke-width=".8" stroke-linecap="round"/><path d="M' + f(egx(1) + 1.6) + ' ' + f(ey - 4) + ' l-1.4 .3 M' + f(egx(1) + 0.9) + ' ' + f(ey - 1) + ' l-1.4 .3 M' + f(egx(1) + 0.3) + ' ' + f(ey + 2) + ' l-1.4 .3" stroke="' + skD + '" stroke-width=".4"/>',
      mole: '<circle cx="' + f(50 - mw - 1.6) + '" cy="' + f(my - 2.4) + '" r=".55" fill="' + skDD + '"/>',
    };
    // ---------- età, lentiggini, guance ----------
    const fr = a.freckles > 0 ? Array.from({ length: Math.round(a.freckles / 6) }, (_, i) => '<circle cx="' + f(50 + (i % 2 ? 1 : -1) * (3.5 + (i * 1.37) % 7.5)) + '" cy="' + f(ey + 3.4 + (i * 0.73) % 3.2) + '" r="' + f(0.25 + (i % 3) * 0.08) + '" fill="' + mix(skin, '#5A2810', 0.55) + '" fill-opacity=".65"/>').join('') : '';
    const ageL = a.age > 0 ? '<g fill="none" stroke="' + skDD + '" stroke-opacity="' + f(a.age / 160) + '" stroke-width=".38" stroke-linecap="round"><path d="M' + f(egx(-1) - 3.4) + ' ' + f(ey + 0.5) + ' l-1.2 .8 M' + f(egx(-1) - 3.4) + ' ' + f(ey - 0.5) + ' l-1.3 -.4 M' + f(egx(1) + 3.4) + ' ' + f(ey + 0.5) + ' l1.2 .8 M' + f(egx(1) + 3.4) + ' ' + f(ey - 0.5) + ' l1.3 -.4 M' + f(50 - nwid - 1) + ' ' + f(ny + 0.5) + ' C' + f(50 - mw - 1.5) + ' ' + f(my - 1) + ' ' + f(50 - mw - 1.2) + ' ' + f(my + 1) + ' ' + f(50 - mw - 0.8) + ' ' + f(my + 2) + ' M' + f(50 + nwid + 1) + ' ' + f(ny + 0.5) + ' C' + f(50 + mw + 1.5) + ' ' + f(my - 1) + ' ' + f(50 + mw + 1.2) + ' ' + f(my + 1) + ' ' + f(50 + mw + 0.8) + ' ' + f(my + 2) + ' M44 ' + f(top + 9) + ' h12 M45 ' + f(top + 11) + ' h10"/></g>' : '';
    const ears = '<path d="M' + f(50 - w + 0.8) + ' 42 C' + f(50 - w - 3.6) + ' 40 ' + f(50 - w - 4) + ' 51 ' + f(50 - w + 0.6) + ' 52.5 Z" fill="' + skin + '"/><path d="M' + f(50 - w - 0.2) + ' 44 C' + f(50 - w - 2.2) + ' 44 ' + f(50 - w - 2.2) + ' 49.5 ' + f(50 - w) + ' 50" fill="none" stroke="' + skD + '" stroke-width=".6"/>' +
      '<path d="M' + f(50 + w - 0.8) + ' 42 C' + f(50 + w + 3.6) + ' 40 ' + f(50 + w + 4) + ' 51 ' + f(50 + w - 0.6) + ' 52.5 Z" fill="' + skD + '"/><path d="M' + f(50 + w + 0.2) + ' 44 C' + f(50 + w + 2.2) + ' 44 ' + f(50 + w + 2.2) + ' 49.5 ' + f(50 + w) + ' 50" fill="none" stroke="' + skDD + '" stroke-width=".6"/>';
    const cheeks = '<ellipse cx="' + f(egx(-1) - 0.5) + '" cy="' + f(ey + 6) + '" rx="3.6" ry="2.2" fill="url(#' + id + 'bl)" opacity="' + f(a.blush / 100) + '"/><ellipse cx="' + f(egx(1) + 0.5) + '" cy="' + f(ey + 6) + '" rx="3.6" ry="2.2" fill="url(#' + id + 'bl)" opacity="' + f(a.blush / 140) + '"/>';
    const hatOn = a.hat !== 'none' && a.hat !== 'band';
    // con cappello i capelli davanti si accorciano (non bucano la tesa)
    const hairUnderHat = hatOn ? '<clipPath id="' + id + 'hc"><rect x="0" y="' + f(36 + top - 23) + '" width="100" height="100"/></clipPath><g clip-path="url(#' + id + 'hc)">' + hairF + '</g>' : hairF;

    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="' + id + 'bg" cx=".82" cy=".22" r=".8"><stop offset="0" stop-color="' + acc + '" stop-opacity=".75"/><stop offset=".55" stop-color="' + acc + '" stop-opacity=".08"/><stop offset="1" stop-color="' + acc + '" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + 'sk" cx=".36" cy=".34" r=".78"><stop offset="0" stop-color="' + skL + '"/><stop offset=".55" stop-color="' + skin + '"/><stop offset="1" stop-color="' + skD + '"/></radialGradient>' +
        '<radialGradient id="' + id + 'ir" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="' + mix(a.eye, '#FFFFFF', 0.35) + '"/><stop offset=".7" stop-color="' + a.eye + '"/><stop offset="1" stop-color="' + mix(a.eye, '#000', 0.5) + '"/></radialGradient>' +
        '<linearGradient id="' + id + 'h" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="' + hcL + '"/><stop offset=".45" stop-color="' + hc + '"/><stop offset="1" stop-color="' + hcD + '"/></linearGradient>' +
        '<linearGradient id="' + id + 'c" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="' + clL + '"/><stop offset=".55" stop-color="' + cloth + '"/><stop offset="1" stop-color="' + clD + '"/></linearGradient>' +
        '<linearGradient id="' + id + 'bn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + mix(acc, '#fff', 0.15) + '"/><stop offset="1" stop-color="' + mix(acc, '#000', 0.35) + '"/></linearGradient>' +
        '<linearGradient id="' + id + 'sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3A3A44"/><stop offset=".5" stop-color="#08080A"/><stop offset="1" stop-color="#1C1C22"/></linearGradient>' +
        '<linearGradient id="' + id + 'vz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + acc + '" stop-opacity=".9"/><stop offset=".5" stop-color="#101018" stop-opacity=".9"/><stop offset="1" stop-color="' + acc + '" stop-opacity=".9"/></linearGradient>' +
        '<radialGradient id="' + id + 'bl"><stop offset="0" stop-color="#E06A6A" stop-opacity=".55"/><stop offset="1" stop-color="#E06A6A" stop-opacity="0"/></radialGradient>' +
        '<pattern id="' + id + 'dots" width="1.1" height="1.1" patternUnits="userSpaceOnUse"><circle cx=".3" cy=".35" r=".2" fill="' + hc + '" fill-opacity=".4"/><circle cx=".85" cy=".85" r=".17" fill="' + hc + '" fill-opacity=".32"/></pattern>' +
        '<radialGradient id="' + id + 'vg" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>' +
      '</defs>' +
      '<rect width="100" height="100" fill="#0D0D0F"/><rect width="100" height="100" fill="url(#' + id + 'bg)"/>' +
      '<g transform="translate(50 46) scale(1.2) translate(-50 -48)">' + (a.hair === 'bun' ? '<path d="' + ht(BACK.bun) + '" fill="url(#' + id + 'h)"/>' : '') +
      (a.hair !== 'bun' ? hairB : '') + '</g>' +
      '<g transform="translate(50 46) scale(1.2) translate(-50 -48)">' + neck + '</g>' + outfit + rimBody + (a.extra === 'chain' ? EX.chain : '') +
      '<g transform="translate(50 46) scale(1.2) translate(-50 -48)">' + ears +
      '<path d="' + head + '" fill="url(#' + id + 'sk)"/>' +
      '<path d="' + shadeR + '" fill="' + skDD + '" fill-opacity=".2"/>' +
      cheeks + fr + ageL +
      '<path d="M' + f(50 + w - 0.25) + ' ' + f(cy - 4) + ' C' + f(50 + w - 0.2) + ' ' + f(cheekY + 1) + ' ' + f(50 + jawW - 0.3) + ' ' + f(chinY - 7.5) + ' ' + f(50 + chinW + 0.6) + ' ' + f(chinY - 2.2) + '" fill="none" stroke="' + rim + '" stroke-opacity=".8" stroke-width=".6" stroke-linecap="round"/>' +
      brow(50 - gap, -1) + brow(50 + gap, 1) + eye(50 - gap, -1) + eye(50 + gap, 1) +
      nose + (a.extra === 'nosering' ? EX.nosering : '') + mouth + beard +
      (a.extra === 'scar' || a.extra === 'mole' ? EX[a.extra] : '') +
      (GL[a.glasses] || '') + (EAR[a.earring] || '') +
      hairUnderHat + (HT[a.hat] || '') + (a.extra === 'phones' ? EX.phones : '') + '</g>' +
      '<rect width="100" height="100" fill="url(#' + id + 'vg)"/>' +
      '</svg>';
  }
  function random() {
    const pick = (l) => l[Math.floor(Math.random() * l.length)], r = () => 25 + Math.round(Math.random() * 50), o = (k) => pick(OPT[k]).map ? pick(OPT[k])[0] : pick(OPT[k]);
    return Object.assign({}, AV0, { skin: pick(SKINS), faceW: r(), jaw: r(), eyeS: r(), eyeG: r(), eye: pick(EYEC), brow: r(), browT: r(), noseW: r(), noseL: r(), mouthW: r(), lips: r(),
      head: o('head'), eyeShape: o('eyeShape'), browStyle: pick(['soft', 'soft', 'arched', 'straight', 'thick']), nose: o('nose'), mouth: pick(['neutral', 'smile', 'smirk', 'serious', 'grin']),
      hair: pick(['short', 'side', 'quiff', 'fringe', 'slick', 'curly', 'wavy', 'afro', 'long', 'bob', 'bun', 'pony', 'braids', 'buzz', 'mullet']), hairC: pick(HAIRC.slice(0, 10)),
      beard: pick(['none', 'none', 'none', 'stubble', 'moustache', 'goatee', 'circle', 'full']), glasses: pick(['none', 'none', 'none', 'round', 'square']),
      outfit: pick(['hoodie', 'tee', 'jersey', 'bomber', 'turtle']), clothC: pick(['fac', 'fac', '#0F0F10', '#EDE9DD', '#3A3A3D']), blush: 15 + Math.round(Math.random() * 30) });
  }
  return { svg, random, AV0, OPT, SKINS, HAIRC, EYEC, CLOTHC, LIPC };
})();
