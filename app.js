// OUTPLAY — app (vanilla JS). Dati: db dell'artifact (giocatori, chat) + room (online, Tris in tempo reale).
{
  const D = window.OP_DATA;
  const $ = (s) => document.querySelector(s);
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => Math.round(n || 0).toLocaleString('it-IT');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const DEFAULT_FAC = '#F2F0EB';

  // ---------------- colore della fazione ----------------
  function pal(hex) {
    let h = String(hex || DEFAULT_FAC).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const c = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) || 0);
    const th = (x) => '#' + x.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const lum = (x) => { const f = x.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
    const W = [255, 255, 255], K = [0, 0, 0], BG = lum([8, 8, 8]);
    let t = c, k = 0;
    while ((lum(t) + 0.05) / (BG + 0.05) < 5.5 && k < 30) { t = mix(t, W, 0.1); k++; }
    const L = lum(c);
    const rgb = c.join(',');
    return {
      acc: th(c), txt: th(t), on: 1.05 / (L + 0.05) >= (L + 0.05) / (BG + 0.05) ? '#F2F0EB' : '#080808',
      hi: th(mix(c, W, 0.82)), hi2: th(mix(c, W, 0.5)), mid: th(mix(c, W, 0.22)), lo: th(mix(c, K, 0.78)),
      tint: 'rgba(' + rgb + ',.16)', line: 'rgba(' + rgb + ',.5)', glow: 'rgba(' + rgb + ',.55)', edge: L < 0.02 ? th(t) : 'transparent',
    };
  }
  function applyTheme(hex, aura) {
    const p = pal(hex), s = document.documentElement.style;
    s.setProperty('--f', p.acc); s.setProperty('--ft', p.txt); s.setProperty('--fo', p.on); s.setProperty('--fi', p.tint);
    s.setProperty('--fl', p.line); s.setProperty('--fg', p.glow); s.setProperty('--fe', p.edge);
    s.setProperty('--aura', String(aura === 'off' ? 0 : aura === 'full' ? 0.75 : 0.38));
    const ls = $('#logoS'); if (ls) ls.innerHTML = logo(hex, 28);
  }

  // ---------------- logo: anello di cromo liquido tinto ----------------
  let gid = 0;
  function logo(hex, size) {
    const p = pal(hex), id = 'lg' + (++gid);
    return '<svg width="' + size + '" height="' + Math.round(size * 1.2) + '" viewBox="0 0 200 240" role="img" aria-label="OUTPLAY"><defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="170" y2="220">' +
      '<stop offset="0" stop-color="' + p.hi + '"/><stop offset=".27" stop-color="' + p.hi2 + '"/><stop offset=".29" stop-color="' + p.mid + '"/><stop offset=".5" stop-color="' + p.lo + '"/><stop offset=".52" stop-color="' + p.hi2 + '"/><stop offset=".72" stop-color="' + p.acc + '"/><stop offset="1" stop-color="' + p.lo + '"/></linearGradient></defs>' +
      '<circle cx="100" cy="96" r="64" fill="none" stroke="url(#' + id + ')" stroke-width="26"/><path d="M86 166 C86 190 93 206 100 206 C107 206 114 190 114 166 Z" fill="url(#' + id + ')"/>' +
      '<path d="M51 54.9 A64 64 0 0 1 78.1 35.9" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="4" stroke-linecap="round"/><ellipse cx="100" cy="228" rx="7" ry="9" fill="' + p.txt + '"/></svg>';
  }

  // ---------------- avatar illustrato noir ----------------
  const SKINS = ['#F6DCC8', '#F1D3BC', '#E8C2A0', '#E0B48F', '#D2A077', '#C68E62', '#B07A50', '#9A6440', '#80512F', '#6B4128', '#553220', '#3F2417'];
  const HAIRC = ['#0E0B0A', '#16110F', '#2B1C14', '#3B2416', '#5A3A22', '#6B3A1E', '#8B5A2B', '#B08A5A', '#C9A36A', '#E2C78F', '#B8B8B8', '#E8E6DF', '#8E2224', '#2551B3'];
  const EYEC = ['#24170F', '#3B2A1E', '#5A3B22', '#4E6B3A', '#3D6E8A', '#6B7F8F', '#2E2E2E'];
  const HAIRS = [['short', 'Corti'], ['buzz', 'Rasati'], ['side', 'Riga'], ['curly', 'Ricci'], ['afro', 'Afro'], ['long', 'Lunghi'], ['bun', 'Chignon'], ['bald', 'Calvo'], ['mohawk', 'Cresta']];
  const BEARDS = [['none', 'Nessuna'], ['stubble', 'Accenno'], ['goatee', 'Pizzetto'], ['full', 'Piena']];
  const GLASSES = [['none', 'Nessuno'], ['round', 'Tondi'], ['square', 'Squadrati'], ['shades', 'Scuri']];
  const HATS = [['none', 'Nessuno'], ['cap', 'Fazione'], ['beanie', 'Berretto'], ['fedora', 'Fedora']];
  const EARRINGS = [['none', 'Nessuno'], ['gold', 'Oro']];
  const AV0 = { skin: '#C68E62', faceW: 50, jaw: 50, eyeS: 50, eyeG: 50, eye: '#3B2A1E', brow: 50, browT: 50, noseW: 50, noseL: 50, mouthW: 50, lips: 50, freckles: 0, age: 0, hair: 'short', hairC: '#16110F', beard: 'none', glasses: 'none', hat: 'none', earring: 'none' };
  const LOCKED = { hair: { mohawk: 'hair_mohawk' }, glasses: { shades: 'glasses_shades' }, hat: { cap: 'hat_cap', beanie: 'hat_beanie', fedora: 'hat_fedora' }, earring: { gold: 'earring_gold' } };

  function randomAvatar() {
    if (window.OP_AV) return window.OP_AV.random();
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const r = () => 20 + Math.round(Math.random() * 60);
    return Object.assign({}, AV0, { skin: pick(SKINS), faceW: r(), jaw: r(), eyeS: r(), eyeG: r(), eye: pick(EYEC), brow: r(), browT: r(), noseW: r(), noseL: r(), mouthW: r(), lips: r(), hair: pick(['short', 'buzz', 'side', 'curly', 'afro', 'long', 'bun']), hairC: pick(HAIRC.slice(0, 10)), beard: pick(['none', 'none', 'stubble', 'goatee', 'full']), glasses: pick(['none', 'none', 'round', 'square']) });
  }

  function avatarSVG(cfg, fac, size) {
    if (window.OP_AV) return window.OP_AV.svg(cfg, pal(fac), size);
    const a = Object.assign({}, AV0, cfg || {});
    const p = pal(fac), id = 'av' + (++gid);
    const rx = 13 + a.faceW * 0.04, jw = rx * (0.45 + a.jaw * 0.004), k = rx / 15;
    const face = 'M' + (50 - rx) + ' 44 C' + (50 - rx) + ' 30 ' + (50 - rx * 0.6) + ' 26 50 26 C' + (50 + rx * 0.6) + ' 26 ' + (50 + rx) + ' 30 ' + (50 + rx) + ' 44 C' + (50 + rx) + ' 54 ' + (50 + jw) + ' 62 50 65 C' + (50 - jw) + ' 62 ' + (50 - rx) + ' 54 ' + (50 - rx) + ' 44 Z';
    const shade = 'M50 26 C' + (50 - rx * 0.6) + ' 26 ' + (50 - rx) + ' 30 ' + (50 - rx) + ' 44 C' + (50 - rx) + ' 54 ' + (50 - jw) + ' 62 50 65 C47 58 46 50 47 44 C48 34 49 28 50 26 Z';
    const g = 5.5 + a.eyeG * 0.045, es = 1.5 + a.eyeS * 0.013;
    const bt = 1.3 + a.brow * 0.022, tilt = (a.browT - 50) * 0.04;
    const nw = 1.4 + a.noseW * 0.03, nl = 5.5 + a.noseL * 0.05;
    const mw = 3.6 + a.mouthW * 0.04, lp = 0.7 + a.lips * 0.022, my = 57.5;
    const H = {
      short: 'M33 42 C32 26 40 19 50 19 C61 19 68 26 67 42 C64 32 58 28 50 28 C42 28 36 32 33 42 Z',
      buzz: 'M35 38 C36 27 42 22 50 22 C58 22 64 27 65 38 C61 31 56 29 50 29 C44 29 39 31 35 38 Z',
      side: 'M33 43 C31 25 41 18 51 18 C62 18 69 25 67 41 C64 33 60 30 54 29 C46 28 40 31 37 37 L36 44 Z',
      curly: 'M31 44 C27 36 30 27 35 24 C35 18 42 15 47 17 C51 13 58 14 61 18 C67 18 71 24 69 30 C72 35 71 41 68 44 C66 36 61 30 50 30 C40 30 34 36 31 44 Z',
      afro: 'M29 46 C24 30 33 12 50 12 C67 12 76 30 71 46 C67 35 60 29 50 29 C40 29 33 35 29 46 Z',
      long: 'M32 42 C31 24 40 18 50 18 C61 18 69 24 68 42 C66 34 59 29 50 29 C41 29 34 34 32 42 Z',
      bun: 'M44 15 A6 6 0 1 0 56 15 A6 6 0 1 0 44 15 Z M34 40 C33 27 41 21 50 21 C59 21 67 27 66 40 C62 32 57 29 50 29 C43 29 38 32 34 40 Z',
      bald: '',
      mohawk: 'M45 30 L46 10 L50 24 L53 8 L56 24 L60 14 L58 31 C55 28 48 28 45 30 Z',
    };
    const backHair = a.hair === 'long' ? 'M32 40 C30 56 31 70 27 80 L44 76 L44 60 Z M68 40 C70 56 69 70 73 80 L56 76 L56 60 Z' : '';
    const beards = {
      none: '',
      stubble: '<path d="' + 'M' + (50 - rx + 1) + ' 50 C' + (50 - rx + 2) + ' 60 ' + (50 - jw) + ' 65 50 66 C' + (50 + jw) + ' 65 ' + (50 + rx - 2) + ' 60 ' + (50 + rx - 1) + ' 50 C' + (50 + rx - 4) + ' 58 56 60 50 60 C44 60 ' + (50 - rx + 4) + ' 58 ' + (50 - rx + 1) + ' 50 Z" fill="' + a.hairC + '" fill-opacity=".38"/>',
      goatee: '<path d="M45 56 C47 55 53 55 55 56 C55 60 54 65 50 66 C46 65 45 60 45 56 Z M45 59.6 C48 61 52 61 55 59.6" fill="' + a.hairC + '" fill-opacity=".92"/>',
      full: '<path d="M' + (50 - rx) + ' 47 C' + (50 - rx + 1) + ' 61 ' + (50 - jw) + ' 69 50 70 C' + (50 + jw) + ' 69 ' + (50 + rx - 1) + ' 61 ' + (50 + rx) + ' 47 C' + (50 + rx - 3) + ' 57 57 60 50 60 C43 60 ' + (50 - rx + 3) + ' 57 ' + (50 - rx) + ' 47 Z M45 56.6 C48 55.6 52 55.6 55 56.6 C52 57.6 48 57.6 45 56.6 Z" fill="' + a.hairC + '" fill-opacity=".95"/>',
    };
    const gl = {
      none: '',
      round: '<g fill="none" stroke="#0B0B0B" stroke-width="1.4"><circle cx="' + (50 - g) + '" cy="44" r="' + (es * 2.3) + '"/><circle cx="' + (50 + g) + '" cy="44" r="' + (es * 2.3) + '"/><path d="M' + (50 - g + es * 2.3) + ' 44 H' + (50 + g - es * 2.3) + '"/></g>',
      square: '<g fill="none" stroke="#0B0B0B" stroke-width="1.5"><rect x="' + (50 - g - es * 2.5) + '" y="41" width="' + (es * 5) + '" height="6" rx="1"/><rect x="' + (50 + g - es * 2.5) + '" y="41" width="' + (es * 5) + '" height="6" rx="1"/><path d="M' + (50 - g + es * 2.5) + ' 43 H' + (50 + g - es * 2.5) + '"/></g>',
      shades: '<g><rect x="' + (50 - g - es * 2.6) + '" y="41" width="' + (es * 5.2) + '" height="5.6" rx="2" fill="#050505"/><rect x="' + (50 + g - es * 2.6) + '" y="41" width="' + (es * 5.2) + '" height="5.6" rx="2" fill="#050505"/><path d="M' + (50 - g + es * 2.6) + ' 43 H' + (50 + g - es * 2.6) + '" stroke="#050505" stroke-width="1.4"/><path d="M' + (50 + g - es * 1.8) + ' 42.4 l2 0" stroke="' + p.txt + '" stroke-width=".8"/></g>',
    };
    const hats = {
      none: '',
      cap: '<path d="M33 36 C33 22 41 17 51 17 C61 17 67 23 67 36 Z" fill="#151515"/><path d="M60 33 L84 36 C80 39 70 39 62 37 Z" fill="#151515"/><path d="M34 32 L66 32 L66.6 36 L33.4 36 Z" fill="' + p.acc + '"/>',
      beanie: '<path d="M32 38 C31 22 40 15 50 15 C60 15 69 22 68 38 Z" fill="#1B1B1B"/><path d="M31 35 H69 V41 H31 Z" fill="' + p.acc + '"/>',
      fedora: '<path d="M18 33 C18 29 82 29 82 33 C82 36 18 36 18 33 Z" fill="#0F0F0F"/><path d="M34 31 C34 18 40 12 50 12 C60 12 66 18 66 31 Z" fill="#0F0F0F"/><path d="M34 27 H66 V31 H34 Z" fill="' + p.acc + '"/>',
    };
    const fr = a.freckles > 0 ? Array.from({ length: Math.round(a.freckles / 10) }, (_, i) => '<circle cx="' + (50 + ((i % 2 ? 1 : -1) * (4 + (i * 1.7) % 7))) + '" cy="' + (48.5 + (i * 0.9) % 3) + '" r=".45" fill="#5A3020" fill-opacity=".55"/>').join('') : '';
    const age = a.age > 0 ? '<g fill="none" stroke="#000" stroke-opacity="' + (a.age / 220) + '" stroke-width=".6"><path d="M' + (50 - g - es * 2) + ' 47.5 q2 1 4 0 M' + (50 + g - es * 2 + 0) + ' 47.5 q2 1 4 0 M44 52 q-2 3 -1 6 M56 52 q2 3 1 6 M42 34 h16"/></g>' : '';
    const ear = a.earring === 'gold' ? '<circle cx="' + (50 + rx + 0.5) + '" cy="51" r="1.5" fill="none" stroke="#E8C25A" stroke-width=".9"/>' : '';
    const hairPath = H[a.hair] ?? H.short;
    // occhio a mandorla: palpebra superiore, iride tagliata dalla palpebra, riflesso
    const eye = (cx, sd) => {
      const w = Math.min(es * 1.9, g - 1.8), h = es * 0.95, y = 44, cid = id + (sd < 0 ? 'l' : 'r');
      const out = cx + sd * w, inn = cx - sd * w;
      const shape = 'M' + inn + ' ' + (y + 0.2) + ' C' + (cx - sd * w * 0.45) + ' ' + (y - h * 1.35) + ' ' + (cx + sd * w * 0.55) + ' ' + (y - h * 1.3) + ' ' + out + ' ' + (y - 0.3) +
        ' C' + (cx + sd * w * 0.45) + ' ' + (y + h * 0.95) + ' ' + (cx - sd * w * 0.5) + ' ' + (y + h * 0.9) + ' ' + inn + ' ' + (y + 0.2) + ' Z';
      const ir = h * 1.05, ix = cx + sd * 0.15, iy = y + 0.15;
      return '<clipPath id="' + cid + '"><path d="' + shape + '"/></clipPath>' +
        '<path d="' + shape + '" fill="#D9D1C6"/>' +
        '<g clip-path="url(#' + cid + ')">' +
          '<circle cx="' + ix + '" cy="' + iy + '" r="' + ir + '" fill="' + a.eye + '"/>' +
          '<circle cx="' + ix + '" cy="' + iy + '" r="' + ir + '" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="' + (ir * 0.12) + '"/>' +
          '<circle cx="' + ix + '" cy="' + iy + '" r="' + (ir * 0.34) + '" fill="#0A0A0A"/>' +
          '<path d="M' + (inn - 1) + ' ' + (y - h * 2) + ' H' + (out + 1) + ' V' + (y - h * 0.35) + ' C' + cx + ' ' + (y - h * 0.9) + ' ' + cx + ' ' + (y - h * 0.9) + ' ' + (inn - 1) + ' ' + (y - h * 0.35) + ' Z" fill="#000" fill-opacity=".28"/>' +
        '</g>' +
        '<circle cx="' + (ix - ir * 0.35) + '" cy="' + (iy - ir * 0.4) + '" r="' + (ir * 0.22) + '" fill="#fff" fill-opacity=".9"/>' +
        '<path d="M' + inn + ' ' + (y + 0.2) + ' C' + (cx - sd * w * 0.45) + ' ' + (y - h * 1.35) + ' ' + (cx + sd * w * 0.55) + ' ' + (y - h * 1.3) + ' ' + out + ' ' + (y - 0.3) + ' l' + (sd * 0.9) + ' -0.5" fill="none" stroke="#0A0605" stroke-width="' + (es * 0.42) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M' + (inn + sd * w * 0.3) + ' ' + (y - h * 1.75) + ' C' + cx + ' ' + (y - h * 2.25) + ' ' + (cx + sd * w * 0.5) + ' ' + (y - h * 2.1) + ' ' + (out - sd * w * 0.1) + ' ' + (y - h * 1.2) + '" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".4"/>';
    };
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<defs><radialGradient id="' + id + '" cx=".78" cy=".3" r=".65"><stop offset="0" stop-color="' + p.acc + '" stop-opacity=".85"/><stop offset="1" stop-color="' + p.acc + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="100" height="100" fill="#0E0E0E"/><rect width="100" height="100" fill="url(#' + id + ')"/>' +
      '<g transform="translate(50 0) scale(' + k + ' 1) translate(-50 0)"><path d="' + backHair + '" fill="' + a.hairC + '"/></g>' +
      '<path d="M10 100 C12 80 30 72 50 72 C70 72 88 80 90 100 Z" fill="#141414"/><path d="M88 100 C86 84 76 77 64 74" fill="none" stroke="' + p.txt + '" stroke-width="1.6"/>' +
      '<path d="M43 60 L57 60 L58 76 C55 79 45 79 42 76 Z" fill="' + a.skin + '"/><path d="M43 60 L50 60 L50 78 C46 78 44 77 42 76 Z" fill="#000" fill-opacity=".45"/>' +
      '<ellipse cx="' + (50 - rx + 0.5) + '" cy="46" rx="3" ry="5" fill="' + a.skin + '"/><ellipse cx="' + (50 + rx - 0.5) + '" cy="46" rx="3" ry="5" fill="' + a.skin + '"/>' +
      '<path d="' + face + '" fill="' + a.skin + '"/><path d="' + shade + '" fill="#000" fill-opacity=".38"/>' + fr + age +
      '<path d="M' + (50 + rx * 0.65) + ' 28 C' + (50 + rx * 0.98) + ' 33 ' + (50 + rx) + ' 40 ' + (50 + rx) + ' 46 C' + (50 + rx) + ' 54 ' + (50 + jw + 2) + ' 61 ' + (50 + 6) + ' 64" fill="none" stroke="' + p.txt + '" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M' + (50 - g - es * 2.2) + ' ' + (39 + tilt) + ' L' + (50 - g + es * 1.8) + ' ' + (38.4 - tilt) + ' M' + (50 + g - es * 1.8) + ' ' + (38.4 - tilt) + ' L' + (50 + g + es * 2.2) + ' ' + (39 + tilt) + '" stroke="' + a.hairC + '" stroke-width="' + bt + '" stroke-linecap="round"/>' +
      eye(50 - g, -1) + eye(50 + g, 1) +
      '<path d="M50 ' + 45 + ' L' + (50 - nw) + ' ' + (45 + nl) + ' L' + (50 + nw * 0.4) + ' ' + (45.8 + nl) + '" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M' + (50 - mw) + ' ' + my + ' C' + (50 - mw / 2) + ' ' + (my + 1.4) + ' ' + (50 + mw / 2) + ' ' + (my + 1.4) + ' ' + (50 + mw) + ' ' + my + '" fill="none" stroke="#5A2E2A" stroke-width="' + lp + '" stroke-linecap="round"/>' +
      (beards[a.beard] || '') + gl[a.glasses] + ear +
      '<g transform="translate(50 0) scale(' + k + ' 1) translate(-50 0)"><path d="' + hairPath + '" fill="' + a.hairC + '"/></g>' + (hats[a.hat] || '') +
      '</svg>';
  }
  function av(cfg, fac, size, frame) {
    const ring = frame === 'chrome' ? '0 0 0 2px #080808, 0 0 0 5px var(--f), 0 0 0 6px #fff3' : frame === 'film' ? '0 0 0 2px #080808, 0 0 0 4px #F2F0EB' : '0 0 0 2px ' + pal(fac).acc;
    return '<span class="av" style="width:' + size + 'px;height:' + size + 'px;box-shadow:' + ring + '">' + avatarSVG(cfg, fac, size) + '</span>';
  }

  // ---------------- stato ----------------
  let db = null, user = null, room = null, uid = null, me = null, wallet = null, ready = false;
  const S = { view: 'home', quiz: null, match: null, seek: false, peers: [], chat: [], chatTab: 'all', board: null, boardTab: 'all', shopTab: 'all', avTab: 'viso', avDraft: null, pendingFac: null };
  const newMe = () => ({ nick: '', born: '', fac: '', forza: 99, games: { tris: { f: 0, w: 0, l: 0, d: 0, s: 0, best: 0, bonus: 0 }, quiz: { f: 0, w: 0, l: 0, s: 0, best: 0, bonus: 0 } }, qr: {}, seen: {}, av: randomAvatar(), bio: '', frame: '', aura: 'soft', facCh: 0, at: Date.now() });
  const newWallet = () => ({ oc: 500, last: '', dstreak: 0, inv: [], ledger: [{ t: 'Benvenuto', v: 500, at: Date.now() }] });

  const LS = { get(k) { try { return JSON.parse(localStorage.getItem('op_' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('op_' + k, JSON.stringify(v)); } catch (e) { /* niente */ } } };
  let saving = Promise.resolve();
  function saveMe() {
    me.at = Date.now();
    const pub = { nick: me.nick, fac: me.fac, forza: me.forza, games: me.games, av: me.av, bio: me.bio, frame: me.frame, at: me.at, tier: tierOf(me.forza).key };
    const priv = { pps: me.ppSeen ? 1 : 0, born: me.born, qr: me.qr, seen: me.seen, aura: me.aura, facCh: me.facCh, wallet };
    LS.set('me', me); LS.set('wallet', wallet);
    if (!db) return;
    saving = saving.then(() => Promise.all([db.doc('players/' + uid).set(pub), db.doc('data/users/' + uid + '/state').set(priv)])).catch(() => toast('Salvataggio online non riuscito: riprovo alla prossima azione'));
  }
  function ledger(t, v) { wallet.oc = Math.max(0, wallet.oc + v); wallet.ledger.unshift({ t, v, at: Date.now() }); wallet.ledger = wallet.ledger.slice(0, 40); }

  const tierOf = (f) => D.TIERS.reduce((acc, t) => (f >= t.min ? t : acc), D.TIERS[0]);
  const nextTier = (f) => D.TIERS.find((t) => t.min > f);

  // FORZA: difficoltà del gioco, forza dell'avversario, serie per gioco con bonus ogni 5 vittorie fino a 50 (i bonus restano)
  function applyResult(game, result, oppForza, coef) {
    const g = me.games[game];
    const E = 1 / (1 + Math.pow(10, ((oppForza ?? me.forza) - me.forza) / 400));
    const K = 40 * coef;
    let delta = result === 'w' ? Math.max(1, Math.round(K * (1 - E))) : result === 'l' ? -Math.max(1, Math.round(K * E)) : Math.round(K * (0.5 - E));
    let bonus = 0;
    if (result === 'w') {
      g.w++; g.s++; g.best = Math.max(g.best, g.s);
      if (g.s % 5 === 0) { bonus = Math.min(50, g.s); g.bonus += bonus; }
    } else if (result === 'l') { g.l++; g.s = 0; } else { g.d = (g.d || 0) + 1; }
    delta += bonus;
    g.f += delta;
    me.forza = Math.max(0, me.forza + delta);
    return { delta, bonus };
  }

  // ---------------- toast ----------------
  let tt = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }

  // ---------------- viste ----------------
  const btn = (label, act, extra) => '<button class="btn" data-act="' + act + '"' + (extra || '') + '><span>' + label + '</span><svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true"><path d="M0 6 H20 M15 1 L20 6 L15 11" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>';

  function vLogin() {
    return '<div class="stack fade">' +
      '<div style="display:flex;justify-content:center;margin-top:8px">' + logo(DEFAULT_FAC, 96) + '</div>' +
      '<div><p class="lbl acc">Bentornato</p><h1 class="h-xl">Entra</h1><p class="sub">Nickname e password, fine.</p></div>' +
      '<form id="lform" class="stack">' +
      '<label class="field"><span class="lbl">Nickname</span><input class="in1" id="lNick" maxlength="16" autocomplete="username" required></label>' +
      '<label class="field"><span class="lbl">Password</span><input class="in1" id="lPass" type="password" autocomplete="current-password" required></label>' +
      '<button class="btn" type="submit"><span>Entra</span><svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true"><path d="M0 6 H20 M15 1 L20 6 L15 11" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>' +
      '<button type="button" class="ghost" data-act="loginhide">Sono nuovo: crea il profilo</button></form></div>';
  }
  function vOnboard() {
    const f = S.pendingFac || me.fac;
    if (S.login) return vLogin();
    return '<div class="stack fade">' +
      '<div style="display:flex;justify-content:center;margin-top:8px">' + logo(f || DEFAULT_FAC, 96) + '</div>' +
      '<div><p class="lbl acc">Play beyond limits</p><h1 class="h-xl">Outplay</h1><p class="sub">Tre cose e sei dentro.</p></div>' +
      '<button type="button" class="ghost" data-act="loginshow" style="border-color:var(--fl)">Hai già un account? Entra qui</button>' +
      '<form id="onb" class="stack">' +
      '<label class="field"><span class="lbl">Nickname</span><input class="in1" id="onNick" maxlength="16" autocomplete="nickname" placeholder="Lettere, numeri e _" value="' + esc(me.nick) + '" required></label>' +
      '<label class="field"><span class="lbl">Password</span><input class="in1" id="onPass" type="password" autocomplete="new-password" placeholder="Quella che vuoi, anche corta" required></label>' +
      '<label class="field"><span class="lbl">Data di nascita</span><input class="in1" id="onBorn" type="date" value="' + esc(me.born) + '" required></label>' +
      '<div><span class="lbl">La tua fazione</span><p class="muted" style="margin:6px 0 12px">Nei giochi a squadre giochi solo con chi ha il tuo colore.</p>' + facGrid(f) + '</div>' +
      '<button class="btn" type="submit"><span>Entra in scena</span><svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true"><path d="M0 6 H20 M15 1 L20 6 L15 11" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>' +
      '<button type="button" class="ghost" data-act="loginshow">Ho già un account: entra</button>' +
      '<p class="muted">Solo dai 16 anni in su. OUTPLAY non usa soldi veri.</p></form></div>';
  }
  function facGrid(sel) {
    return '<div style="display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:9px 8px">' + D.FACTIONS.map((c) =>
      '<button type="button" data-act="fac" data-v="' + c + '" aria-label="Fazione ' + c + '" aria-pressed="' + (c === sel) + '" style="aspect-ratio:1;border-radius:50%;border:0;padding:0;background:' + c + ';box-shadow:' + (c === sel ? '0 0 0 2px #080808,0 0 0 4px var(--ft)' : 'inset 0 0 0 1px rgba(255,255,255,.16)') + '"></button>').join('') + '</div>';
  }

  function vHome() {
    const t = tierOf(me.forza), claimed = wallet.last === today();
    const sec = [['#tavolo', 'Giochi da tavolo', 'Tris, Sudoku e Calcio', 1], ['#quizzone', 'Quiz', 'Quiz, Parola, Anagrammi', 1], ['#casino', 'Casino', 'Blackjack, roulette, corse, bet', 1], ['#torneo', 'Torneo', 'Settimanale · montepremi', 1], ['#arcade', 'Arcade', 'In sviluppo', 0], ['#creator', 'Creator', 'In sviluppo', 0]];
    return '<div class="stack fade">' +
      '<section><p class="lbl acc">Stagione I · Arena live</p><h1 class="h-xl">Arena</h1><p class="sub">Rigori, Tiki-Taka-Toe, Chi è?, Parola, quiz e tris in tempo reale contro chi è online, oppure contro i bot.</p><div style="margin-top:18px">' + btn('Entra in scena', 'go', ' data-v="#gioca"') + '</div></section>' +
      '<section><a href="#profilo" class="row rule"><span class="lbl">Forza</span><span><b style="font:400 26px/1 var(--D)">' + fmt(me.forza) + '</b> <span class="acc" style="font-size:14px;text-transform:uppercase;letter-spacing:.1em">' + t.name + '</span></span></a>' +
      '<div class="row" style="border-bottom:1px solid var(--hl2);padding:11px 0"><div><p class="lbl" style="margin:0">Stipendio</p><p class="muted" style="margin:2px 0 0">' + (claimed ? 'Ritirato oggi · serie ' + wallet.dstreak + ' giorni' : 'Pronto da ritirare') + '</p></div>' +
      '<div class="row" style="gap:12px"><b style="font:400 24px/1 var(--D)">' + t.salary + ' <small class="muted" style="font-family:inherit">OC</small></b>' +
      (claimed ? '<span class="ghost" style="width:auto;height:44px;opacity:.5">Fatto</span>' : '<button class="btn c" style="width:auto;height:44px;font-size:16px" data-act="salary">Ritira</button>') + '</div></div></section>' +
      socialCard() +
      '<nav class="list">' + sec.map((s, i) => '<a href="' + s[0] + '"><span class="n">' + String(i + 1).padStart(2, '0') + '</span><span class="t' + (s[3] ? '' : ' off') + '">' + s[1] + '</span><span class="h">' + esc(s[2]) + '</span></a>').join('') + '</nav>' +
      '</div>';
  }

  function vSoon(title, text) {
    return '<div class="stack fade"><p class="lbl acc">' + (title === 'Casino' ? 'Spento' : 'In sviluppo') + '</p><h1 class="h-xl">' + title + '</h1><p class="sub">' + text + '</p><a class="ghost" href="#home">Torna alla home</a></div>';
  }

  // ---------- GIOCA: Tris ----------
  // ---- categorie ----
  const CATS = {
    tavolo: { t: 'Giochi da tavolo', k: 'Logica e strategia', back: '#gioca', items: [['#tris', 'Tris', '1v1 · online o CPU'], ['#sudoku', 'Sudoku', '1v1 · sudoku del giorno'], ['#calcio', 'Calcio', 'Rigori, Tiki-Taka-Toe, Chi è?']] },
    calcio: { t: 'Calcio', k: 'Giochi da tavolo', back: '#tavolo', items: [['#rigori', 'Rigori', '1v1 · porta a 6 settori'], ['#tiki', 'Tiki-Taka-Toe', '1v1 · lavagna tattica'], ['#chie', 'Chi è?', 'da 1v1 a 4v4 · carriere']] },
    quizzone: { t: 'Quiz', k: 'Sapere e parole', back: '#gioca', items: [['#quiz', 'Quiz', 'da 1v1 a 4v4 · categorie'], ['#parola', 'Parola', '1v1 · parola del giorno'], ['#anagrammi', 'Anagrammi', 'da 1v1 a 4v4 · 7 lettere']] },
  };
  function vCat(key) {
    const c = CATS[key];
    return '<div class="stack fade"><div><a class="lbl" href="' + c.back + '">← ' + (c.back === '#tavolo' ? 'Giochi da tavolo' : 'Gioca') + '</a><p class="lbl acc" style="margin:14px 0 0">' + c.k + '</p><h1 class="h-xl" style="font-size:' + (c.t.length > 8 ? 'clamp(44px,13vw,72px);line-height:.95' : 'clamp(56px,17vw,92px)') + '">' + c.t + '</h1></div>' +
      '<nav class="list">' + c.items.map((x, i) => '<a href="' + x[0] + '"><span class="n">' + String(i + 1).padStart(2, '0') + '</span><span class="t">' + x[1] + '</span><span class="h">' + x[2] + '</span></a>').join('') + '</nav></div>';
  }
  function socialCard() {
    subscribeChat();
    const online = room ? S.peers.filter((p) => p.presence?.nick && !p.sameTab) : [];
    const last = (S.chat || []).filter((m) => m.ch === 'all').slice(-2);
    return '<a href="#social" class="so-hero"><div class="so-glow"></div><div class="row" style="align-items:flex-start"><div><p class="lbl acc" style="margin:0">Social</p><h2 class="so-h">' + (online.length ? online.length + ' online ora' : 'La piazza') + '</h2></div><span class="so-go">Entra →</span></div>' +
      '<div class="so-avs">' + (online.length ? online.slice(0, 7).map((p, i) => '<span class="so-av" style="--i:' + i + '">' + av(p.presence.av, p.presence.fac, 44, p.presence.frame) + '<i></i></span>').join('') + (online.length > 7 ? '<span class="so-more">+' + (online.length - 7) + '</span>' : '') : '<span class="muted" style="font-size:13px">Nessuno online adesso: scrivi in chat e fatti trovare.</span>') + '</div>' +
      (last.length ? '<div class="so-last">' + last.map((m) => '<p><b style="color:' + m.fac + '">' + esc(m.nick) + '</b> ' + esc(String(m.t || '').slice(0, 70)) + '</p>').join('') + '</div>' : '') + '</a>';
  }
  function vGioca() {
    if (S.match) return vMatch();
    return '<div class="stack fade"><section><p class="lbl acc">Online o contro bot</p><h1 class="h-xl">Gioca</h1><p class="sub">' + (room ? ((n) => n === 1 ? '1 giocatore online ora.' : n + ' giocatori online ora.')(Math.max(0, S.peers.length - 1)) : 'Il gioco online si attiva aprendo OUTPLAY da claude.ai.') + '</p></section>' +
      '<nav class="list">' + [{ href: '#tavolo', t: 'Giochi da tavolo', h: 'Tris, Sudoku, Calcio' }, { href: '#quizzone', t: 'Quiz', h: 'Quiz, Parola, Anagrammi' }, { href: '#casino', t: 'Casino', h: 'Blackjack, roulette, corse, bet' }, { href: '#torneo', t: 'Torneo', h: 'settimanale · montepremi OC' }].map((x, i) => '<a href="' + x.href + '"><span class="n">' + String(i + 1).padStart(2, '0') + '</span><span class="t">' + x.t + '</span><span class="h">' + x.h + '</span></a>').join('') + '</nav></div>';
  }
  function vTris() {
    if (S.match) return vMatch();
    const online = room ? S.peers.filter((p) => !p.isMe).length : 0;
    return '<div class="stack fade">' +
      '<section><p class="lbl acc">Arena · Tris</p><h1 class="h-xl">Arena</h1><p class="sub">' + (room ? (online === 1 ? '1 giocatore online ora' : online + ' giocatori online ora') + '. La partita rapida ti abbina con chi sta cercando.' : 'Il gioco online non è disponibile in questa vista: puoi giocare contro il computer.') + '</p></section>' +
      '<div class="stack" style="--g:10px">' +
      (room ? (S.seek ? '<div class="tint row"><span><b class="lbl acc" style="display:block">Cerco un avversario…</b><span class="muted">Resta su questa pagina. Chi preme “Partita rapida” entra con te.</span></span></div><button class="ghost" data-act="seek-off">Annulla ricerca</button>' : stakeSeg('tstake') + btn('Partita rapida online', 'seek')) : '') +
      '<div class="grid3" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button class="ghost" data-act="cpu" data-v="easy">CPU facile</button><button class="ghost" data-act="cpu" data-v="hard">CPU imbattibile</button></div>' +
      '</div>' +
      '<section><div class="grid3"><div class="stat on"><b>' + fmt(me.games.tris.f + 0) + '</b><span>Forza tris</span></div><div class="stat"><b>' + me.games.tris.w + '</b><span>Vittorie</span></div><div class="stat"><b>' + me.games.tris.s + '</b><span>Serie</span></div></div></section>' +
      '<section><p class="lbl">Regole</p><p class="muted" style="margin:6px 0 0">Online: classificata, la FORZA cambia in base all’avversario. Ogni 5 vittorie di fila prendi un bonus (fino a 50), e resta anche dopo una sconfitta. Contro la CPU è allenamento: niente FORZA, +5 OC se vinci.</p></section>' +
      '</div>';
  }

  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const winner = (b) => { for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return { s: b[a], line: [a, c, d] }; return b.every(Boolean) ? { s: 'draw', line: [] } : null; };
  function cpuMove(b, me2, hard) {
    const free = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    if (!hard || Math.random() < 0.0) {
      if (Math.random() < 0.55) { for (const s of [me2, me2 === 'x' ? 'o' : 'x']) for (const i of free) { const t = b.slice(); t[i] = s; if (winner(t)?.s === s) return i; } }
      return free[Math.floor(Math.random() * free.length)];
    }
    const opp = me2 === 'x' ? 'o' : 'x';
    const mm = (bb, turn, depth) => { const w = winner(bb); if (w) return w.s === me2 ? 10 - depth : w.s === opp ? depth - 10 : 0; let best = turn === me2 ? -99 : 99; bb.forEach((v, i) => { if (v) return; bb[i] = turn; const sc = mm(bb, turn === 'x' ? 'o' : 'x', depth + 1); bb[i] = ''; best = turn === me2 ? Math.max(best, sc) : Math.min(best, sc); }); return best; };
    let bi = free[0], bs = -99; for (const i of free) { const t = b.slice(); t[i] = me2; const sc = mm(t, opp, 1); if (sc > bs) { bs = sc; bi = i; } } return bi;
  }

  function vMatch() {
    const m = S.match, w = winner(m.b);
    const mySide = m.side, myTurn = !w && m.turn === mySide && !m.over && !m.waiting;
    const opp = m.opp || {}, oppName = m.cpu ? (m.cpu === 'hard' ? 'CPU imbattibile' : 'CPU facile') : esc(opp.nick || 'Avversario');
    const oppAv = m.cpu ? av({ hair: 'bald', skin: '#9BA2AD', eye: '#2E2E2E', glasses: 'shades', beard: 'none' }, '#6C727F', 72) : av(opp.av, opp.fac || '#888', 72, opp.frame);
    const title = m.over ? (m.res === 'w' ? 'Vittoria' : m.res === 'l' ? 'Sconfitta' : 'Pareggio') : myTurn ? 'Tocca a te' : m.waiting ? 'In attesa' : 'Attendi';
    const cell = (v, i) => {
      const win = w && w.line.includes(i);
      const mark = v === 'x' ? '<svg viewBox="0 0 54 54" width="58%" aria-hidden="true"><path d="M8 8 L46 46 M46 8 L8 46" stroke="var(--ft)" stroke-width="7"/></svg>' : v === 'o' ? '<svg viewBox="0 0 54 54" width="58%" aria-hidden="true"><circle cx="27" cy="27" r="19" fill="none" stroke="#F2F0EB" stroke-width="7"/></svg>' : '';
      const blk = myTurn && !v && ((m.block && m.block.includes(i)) || (m.restrict && !m.restrict.includes(i))), hl = myTurn && !v && m.hint && m.hint.includes(i), th = !v && m.threat === i;
      return '<button class="' + (blk ? 'tr-blk' : '') + (hl ? ' tr-hint' : '') + (th ? ' tr-th' : '') + '" data-act="cell" data-v="' + i + '" aria-label="' + (v ? v.toUpperCase() : 'Casella libera ' + (i + 1)) + '" ' + (!myTurn || v ? 'disabled' : '') + ' style="border:0;display:grid;place-items:center;background:' + (win ? 'var(--fi)' : '#080808') + ';cursor:' + (myTurn && !v ? 'pointer' : 'default') + '">' + mark + '</button>';
    };
    return '<div class="stack fade">' +
      '<div class="row" style="align-items:flex-end"><div><p class="lbl acc" style="margin:0">' + (m.cpu ? 'Allenamento · Tris' : 'Arena · Tris classificata') + '</p><h1 class="h-l" style="margin-top:4px">' + title + '</h1></div><span class="lbl" style="padding-bottom:6px">' + (mySide === 'x' ? 'Sei X' : 'Sei O') + '</span></div>' +
      '<div class="grid3" style="align-items:center;text-align:center"><div>' + av(me.av, me.fac, 72, me.frame) + '<p style="margin:6px 0 0;font:400 20px/1 var(--D);text-transform:uppercase">' + esc(me.nick) + '</p><p class="muted" style="margin:2px 0 0">' + fmt(me.forza) + '</p></div><div style="font:400 44px/1 var(--D);color:#6A6A6A">VS</div><div>' + oppAv + '<p style="margin:6px 0 0;font:400 20px/1 var(--D);text-transform:uppercase">' + oppName + '</p><p class="muted" style="margin:2px 0 0">' + (m.cpu ? '—' : fmt(opp.forza)) + '</p></div></div>' +
      '<div style="height:4px;background:#1E1E1E"><div style="height:4px;background:var(--f);transition:width .3s;width:' + (m.over ? 100 : myTurn ? 100 : 35) + '%"></div></div>' +
      '<div style="margin:0 auto;width:100%;max-width:300px;aspect-ratio:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;background:#2A2A2A">' + m.b.map(cell).join('') + '</div>' +
      (!m.over && m.pp ? window.OP_PPC.btn(m.pp) : '') +
      (m.over ? '<div class="stack" style="border-top:1px solid var(--hl);padding-top:18px">' + (m.delta != null ? '<p style="margin:0;font:400 48px/1 var(--D);color:' + (m.delta >= 0 ? 'var(--ft)' : '#E5484D') + '">' + (m.delta > 0 ? '+' : '') + m.delta + ' FORZA</p>' + (m.bonus ? '<p class="acc" style="margin:4px 0 0;font-weight:600">Bonus serie: +' + m.bonus + '</p>' : '') : '') + (m.note ? '<p class="muted">' + esc(m.note) + '</p>' : '') +
        btn(m.cpu ? 'Rigioca' : 'Rivincita', 'again') + '</div>' : '') +
      '<div class="grid3" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button class="ghost" data-act="leave">Esci</button>' + (!m.over && !m.cpu ? '<button class="ghost" data-act="quit">Arrenditi</button>' : '<a class="ghost" href="#classifica">Classifica</a>') + '</div>' +
      '</div>';
  }

  // ---- Passpartout nel tris: ogni famiglia diventa un effetto sulla griglia ----
  function trisPP(m) {
    const P = window.OP_PPC; if (!P) return;
    Object.assign(m, { dbl: 0, dblB: 0, block: [], blockB: [], restrict: null, restrictB: null, cutMe: 0, cutThem: 0, hint: null });
    const opp = m.cpu ? { fac: '#6C727F', nick: 'CPU' } : { fac: (m.opp && m.opp.fac) || '#FFFFFF', nick: (m.opp && m.opp.nick) || 'Avversario' };
    const fx = (pw, ben, k) => {
      const p = P.scale(pw.p, k || 1), f = pw.f, mine = ben === 'me', other = mine ? 'them' : 'me';
      const freeCells = () => m.b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      const best = (side) => cpuMove(m.b, side, true);
      if (f === 'bonus' || f === 'doppio') { const val = f === 'doppio' ? (p.x - 1) : (p.v * (p.rep || 1)); if (val >= 0.45) { if (mine) m.dbl = 1; else m.dblB = 1; } else { if (mine) m.hint = [best(m.side)]; } }
      if (f === 'tempo') { if (p.opp || p.frz) { const tgt = other === 'me' ? m.side : (m.side === 'x' ? 'o' : 'x'), c = best(tgt); if (c != null) { if (other === 'me') m.block = [c]; else m.blockB = [c]; } } if (p.me && mine) m.hint = [best(m.side)]; }
      if (f === 'indizio' || f === 'occhio') { if (mine) { const b1 = best(m.side), b2 = best(m.side === 'x' ? 'o' : 'x'); const lvl = p.lvl || 1; m.hint = lvl >= 2 ? [b1] : [b1, freeCells().filter((i) => i !== b1).sort(() => Math.random() - 0.5)[0]].filter((x) => x != null); if (f === 'occhio') m.threat = b2; } }
      if (f === 'scudo' || f === 'chance') { if (mine) m.cutThem = 1; else m.cutMe = 1; }
      if (f === 'sabot') { const fr = freeCells().sort(() => Math.random() - 0.5), keep = fr.slice(0, Math.max(1, Math.ceil(fr.length / 2))); if (other === 'me') m.restrict = keep; else m.restrictB = keep; }
      render();
    };
    m.pp = P.ctx({
      key: 'tris', online: !m.cpu, me: { fac: me.fac, nick: me.nick }, opps: [opp], mates: [],
      phase: () => m.b.filter(Boolean).length / 6,
      behind: () => false,
      can: () => !m.over && m.turn === m.side && !m.waiting,
      say: (pw, k) => { const f = pw.f, p = P.scale(pw.p, k || 1); if (f === 'bonus' || f === 'doppio') return (f === 'doppio' ? p.x - 1 : p.v * (p.rep || 1)) >= 0.45 ? 'doppia mossa (la seconda non può chiudere il tris)' : 'ti mostro la mossa migliore'; if (f === 'tempo') return p.opp || p.frz ? 'blocchi la casella migliore all’avversario' : 'ti mostro la mossa migliore'; if (f === 'indizio') return 'ti mostro la mossa migliore'; if (f === 'occhio') return 'vedi dove l’avversario vuole giocare'; if (f === 'scudo' || f === 'chance') return 'il prossimo tris dell’avversario viene annullato'; if (f === 'sabot') return 'l’avversario può giocare solo in metà delle caselle'; return pw.desc; },
      send: (d) => m.room && m.room.emit('tpp', d).catch(() => {}),
      onApply: (pw, origin) => { const k = 1; if (origin === 'mine') fx(pw, 'me', k); else fx(pw, 'them', k); },
      hook: {},
    });
    P.use(m.pp);
  }
  function startCpu(level) {
    const side = Math.random() < 0.5 ? 'x' : 'o';
    S.match = { cpu: level, side, b: Array(9).fill(''), turn: 'x', over: false };
    trisPP(S.match);
    render();
    if (side === 'o') setTimeout(cpuTurn, 450);
  }
  function cpuTurn() {
    const m = S.match; if (!m || !m.cpu || m.over) return;
    const cs = m.side === 'x' ? 'o' : 'x';
    if (m.pp && !m.pp.botUsed && m.b.filter(Boolean).length >= 2) window.OP_PPC.botTick(m.pp, '#6C727F', 'CPU', true);
    let i = cpuMove(m.b, cs, m.cpu === 'hard');
    const banned = new Set(m.blockB || []), allowed = m.restrictB; m.blockB = []; m.restrictB = null;
    if (banned.has(i) || (allowed && !allowed.includes(i))) { const fr = m.b.map((v, j) => (v ? -1 : j)).filter((j) => j >= 0 && !banned.has(j) && (!allowed || allowed.includes(j))); i = fr.length ? fr[Math.floor(Math.random() * fr.length)] : i; }
    const t = m.b.slice(); t[i] = cs;
    if (m.cutThem && winner(t)?.s === cs) { m.cutThem = 0; m.turn = m.side; toast('Scudo: il tris della CPU è annullato!'); render(); return; }
    m.b[i] = cs;
    if (m.dblB && !winner(m.b)) { m.dblB = 0; const fr = m.b.map((v, j) => (v ? -1 : j)).filter((j) => j >= 0 && winner(Object.assign(m.b.slice(), { [j]: cs }))?.s !== cs); if (fr.length) { m.b[fr[Math.floor(Math.random() * fr.length)]] = cs; toast('La CPU fa una doppia mossa'); } }
    m.turn = m.side; checkEnd(); render();
  }
  function checkEnd() {
    const m = S.match, w = winner(m.b);
    if (!w || m.over) return;
    m.over = true;
    m.res = w.s === 'draw' ? 'd' : w.s === m.side ? 'w' : 'l';
    if (m.cpu) { if (m.res === 'w') { ledger('Vittoria contro la CPU', 5); m.note = '+5 OC. Contro la CPU la FORZA non cambia.'; } else m.note = 'Allenamento: la FORZA non cambia.'; saveMe(); return; }
    const r = applyResult('tris', m.res, m.opp?.forza, 0.6);
    m.delta = r.delta; m.bonus = r.bonus;
    if (window.OP_STAKE) { const sn = window.OP_STAKE.settle('tris', m.res); if (sn) m.note = sn.trim(); } if (window.OP_TOUR) window.OP_TOUR(m.res);
    if (m.res === 'w') ledger('Vittoria in Arena', 20);
    saveMe();
  }
  function play(i) {
    const m = S.match; if (!m || m.over || m.waiting || m.b[i] || m.turn !== m.side) return;
    if (m.block && m.block.includes(i)) return toast('Casella bloccata dal Passpartout avversario');
    if (m.restrict && !m.restrict.includes(i)) return toast('Sabotaggio: puoi giocare solo nelle caselle accese');
    const t = m.b.slice(); t[i] = m.side;
    m.hint = null; m.threat = null;
    if (m.cutMe && winner(t)?.s === m.side) { m.cutMe = 0; m.block = []; m.restrict = null; m.turn = m.side === 'x' ? 'o' : 'x'; m.seq = (m.seq || 0) + 1; toast('Il tuo tris è stato annullato dallo Scudo avversario!'); if (m.cpu) { render(); setTimeout(cpuTurn, 500); return; } m.room?.emit('move', { b: m.b.join(','), turn: m.turn, seq: m.seq }).catch(() => {}); render(); return; }
    m.block = []; m.restrict = null;
    if (m.dbl && !winner(t)) { m.dbl = 0; m.b[i] = m.side; m.dblArmed = true; m.seq = (m.seq || 0) + 1; toast('Doppia mossa: piazza il secondo segno'); if (!m.cpu) m.room?.emit('move', { b: m.b.join(','), turn: m.turn, seq: m.seq }).catch(() => {}); render(); return; }
    if (m.dblArmed && winner(t)?.s === m.side) return toast('Con la doppia mossa la seconda non può chiudere il tris');
    m.dblArmed = false;
    m.b[i] = m.side; m.turn = m.side === 'x' ? 'o' : 'x'; m.seq = (m.seq || 0) + 1;
    checkEnd();
    if (m.cpu) { render(); if (!m.over) setTimeout(cpuTurn, 380 + Math.random() * 300); return; }
    m.room?.emit('move', { b: m.b.join(','), turn: m.turn, seq: m.seq }).catch(() => toast('Mossa non inviata'));
    render();
  }

  // ---------- online: abbinamento e partita ----------
  // la ricerca resta visibile qualche secondo dopo l'abbinamento, così anche l'altro giocatore fa in tempo a vederla
  const HOLD = {};
  function held(k, v) {
    const now = Date.now(), h = HOLD[k];
    if (v != null) { HOLD[k] = { v, until: Infinity }; return v; }
    if (h && h.until === Infinity) { h.until = now + 3500; setTimeout(setPresence, 3600); }
    return h && now < h.until ? h.v : null;
  }
  function setPresence() {
    if (!room || !me?.nick) return;
    const gp = GM.presence(), seek = held('seek', S.seek ? S.seekAt : null), qseek = held('qseek', S.quiz?.phase === 'seek' ? { cat: S.quiz.cat, n: S.quiz.n, at: S.quiz.at, lvl: catLevel(S.quiz.cat), st: S.quiz.st || 0 } : null), gs = held('gs', gp.gs);
    const holding = (seek && !S.seek) || (qseek && S.quiz?.phase !== 'seek') || (gs && !gp.gs);
    room.presence({ tst: S.seekSt || 0, nick: me.nick.slice(0, 16), fac: me.fac, forza: me.forza, uid: uid, seek, qseek, ...gp, gs, play: !holding && ((!!S.match && !S.match.cpu) || (!!S.quiz && S.quiz.mode === 'online') || gp.gplay), av: me.av, frame: me.frame || '' }).catch(() => {});
  }
  function tryPair() {
    if (!S.seek || !room || S.match) return;
    const seekers = room.peers().filter((p) => p.kind === 'viewer' && p.presence?.seek && !p.presence?.play && (!p.isMe || p.sameTab));
    seekers.sort((a, b) => (a.presence.seek - b.presence.seek) || (a.peer < b.peer ? -1 : 1));
    const mine = seekers.findIndex((p) => p.sameTab);
    if (mine < 0 || seekers.length < 2) return;
    const pairIdx = mine % 2 === 0 ? mine + 1 : mine - 1;
    const opp = seekers[pairIdx]; if (!opp || (opp.isMe && !opp.sameTab)) return;
    const ids = [seekers[mine].peer, opp.peer].sort();
    const name = ('t-' + ids[0].slice(0, 20) + '-' + ids[1].slice(0, 20)).toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    startOnline(name, ids[0] === seekers[mine].peer ? 'x' : 'o', opp);
  }
  async function startOnline(name, side, oppPeer) {
    S.seek = false;
    const o = oppPeer.presence || {};
    S.match = { name, side, b: Array(9).fill(''), turn: 'x', over: false, seq: 0, opp: { nick: o.nick, fac: o.fac, forza: o.forza, av: o.av, frame: o.frame }, oppPeer: oppPeer.peer, waiting: true, st: S.seekSt || 0 };
    S.match.st = Math.min(S.match.st, +o.tst || 0);
    if (window.OP_STAKE) window.OP_STAKE.pay('tris', S.match.st);
    trisPP(S.match);
    setPresence(); location.hash = '#tris'; render();
    try {
      const r = await room.join(name);
      const m = S.match; if (!m || m.name !== name) { r.leave(); return; }
      m.room = r;
      r.presence({ nick: me.nick, side }).catch(() => {});
      r.on('move', (msg) => {
        const mm = S.match; if (!mm || mm.name !== name || msg.sameTab) return;
        const d = msg.data || {}; if (typeof d.b !== 'string' || !(d.seq > (mm.seq || 0))) return;
        const b = d.b.split(',').map((v) => (v === 'x' || v === 'o' ? v : ''));
        if (b.length !== 9) return;
        mm.b = b; mm.turn = d.turn === 'x' ? 'x' : 'o'; mm.seq = d.seq; mm.waiting = false;
        checkEnd(); render();
      });
      r.on('tpp', (msg) => { const mm = S.match; if (!mm || mm.name !== name || msg.sameTab || !mm.pp) return; const d = msg.data || {}; if (d.t === 'ppnull') window.OP_PPC.nulled(mm.pp); else window.OP_PPC.incoming(mm.pp, d, (mm.opp && mm.opp.nick) || 'Avversario'); render(); });
      r.on('again', (msg) => { const mm = S.match; if (!mm || msg.sameTab) return; mm.oppAgain = true; if (mm.meAgain) resetOnline(); else { toast('L’avversario vuole la rivincita'); } });
      r.on('quit', (msg) => { const mm = S.match; if (!mm || msg.sameTab || mm.over) return; oppLeft('L’avversario si è arreso.'); });
      r.onPeers((ch) => {
        const mm = S.match; if (!mm || mm.name !== name) return;
        if (ch.peers.some((p) => !p.sameTab)) mm.waiting = false;
        if (ch.left.some((p) => !p.sameTab) && !mm.over) oppLeft('L’avversario è uscito dalla partita.');
        render();
      });
    } catch (e) { toast('Partita online non disponibile'); S.match = null; render(); }
  }
  function oppLeft(note) {
    const m = S.match; if (!m || m.over) return;
    m.over = true; m.res = 'w'; m.note = note;
    const r = applyResult('tris', 'w', m.opp?.forza, 0.6); m.delta = r.delta; m.bonus = r.bonus; ledger('Vittoria in Arena', 20); if (window.OP_STAKE) { const sn = window.OP_STAKE.settle('tris', 'w'); if (sn) m.note += sn; } if (window.OP_TOUR) window.OP_TOUR('w'); saveMe(); render();
  }
  function resetOnline() { const m = S.match; trisPP(m); if (window.OP_STAKE && m.st) { if (m.st > wallet.oc) { toast('OC finiti: la rivincita è senza posta'); m.st = 0; } window.OP_STAKE.pay('tris', m.st); } m.b = Array(9).fill(''); m.turn = 'x'; m.over = false; m.seq = (m.seq || 0) + 100; m.side = m.side === 'x' ? 'o' : 'x'; m.meAgain = m.oppAgain = false; m.delta = null; m.bonus = 0; m.note = ''; render(); }
  function leaveMatch() { const m = S.match; if (m?.room) m.room.leave().catch(() => {}); S.match = null; setPresence(); render(); }

  // ---------- QUIZ: 1v1 fino a 4v4, online o contro bot ----------
  const catRating = (k) => (me.qr[k]?.r ?? 1);
  const catLevel = (k) => clamp(Math.round(catRating(k)), 1, 5);
  const LVL = ['', 'Base', 'Medio', 'Difficile', 'Esperto', 'Estremo'];
  const QN = 6;
  const BOTS = { easy: { name: 'Facile', acc: 0.45 }, mid: { name: 'Medio', acc: 0.65 }, hard: { name: 'Difficile', acc: 0.85 } };
  const BOT_NAMES = ['Rex', 'Nova', 'Vega', 'Orso', 'Lince', 'Kobra', 'Falco', 'Zara'];
  const timeFor = (lvl) => 20 - (lvl - 1) * 2.5;

  function pickQuestions(k, lvl) {
    const cat = D.QUIZ[k], seen = new Set(me.seen[k] || []);
    const pool = cat.qs.map((q, i) => Object.assign({ i }, q));
    const want = [lvl, lvl, lvl + 1, lvl, lvl + 1, Math.max(1, lvl - 1)];
    const used = new Set(), out = [];
    for (const L0 of want) {
      const L = clamp(L0, 1, 5);
      const same = shuffle(pool.filter((q) => !used.has(q.i) && q.l === L));
      let q = same.find((x) => !seen.has(x.i)) || same[0];
      if (!q) { const near = shuffle(pool.filter((x) => !used.has(x.i))).sort((a, b) => Math.abs(a.l - L) - Math.abs(b.l - L)); q = near.find((x) => !seen.has(x.i)) || near[0]; }
      if (q) { used.add(q.i); out.push({ i: q.i, o: shuffle([0, 1, 2, 3]) }); }
    }
    return out;
  }
  const expandQ = (k, list) => list.map(({ i, o }) => { const q = D.QUIZ[k].qs[i]; return { i, l: q.l, q: q.q, opts: o.map((j) => q.a[j]), right: q.a[0] }; });

  // vista: elenco categorie -> scelta modalità -> partita
  function vQuiz() {
    const z = S.quiz;
    if (z && z.phase === 'seek') return vQuizSeek();
    if (z && (z.phase === 'play' || z.phase === 'wait')) return vQuizQ();
    if (z && z.phase === 'end') return vQuizEnd();
    if (S.quizCat) return vQuizMode();
    const cats = Object.entries(D.QUIZ);
    return '<div class="stack fade"><section><p class="lbl acc">Online o contro bot · da 1v1 a 4v4</p><h1 class="h-xl">Quiz</h1><p class="sub">Più vinci, più si fa dura. Le categorie che sembrano facili sono quelle che salgono più in fretta.</p></section>' +
      '<nav class="list">' + cats.map(([k, c], i) => { const b = me.qr[k]?.best; return '<button class="li" data-act="qcat" data-v="' + k + '"><span class="n">' + String(i + 1).padStart(2, '0') + '</span><span style="flex:1"><span class="t" style="display:block">' + c.name + '</span><span class="muted" style="font-size:12px">' + (b != null ? 'record ' + b + '/' + QN : 'mai giocato') + '</span></span><span class="h acc" style="border:1px solid var(--fl);padding:4px 8px">Liv. ' + LVL[catLevel(k)] + '</span></button>'; }).join('') + '</nav>' +
      '<div class="grid3"><div class="stat on"><b>' + fmt(me.games.quiz.f) + '</b><span>Forza quiz</span></div><div class="stat"><b>' + me.games.quiz.w + '</b><span>Vinti</span></div><div class="stat"><b>' + me.games.quiz.s + '</b><span>Serie</span></div></div></div>';
  }
  function vQuizMode() {
    const k = S.quizCat, n = S.quizN || 1, bl = S.botLvl || 'mid';
    const sizes = [1, 2, 3, 4].map((x) => '<button data-act="qn" data-v="' + x + '" class="' + (n === x ? 'on' : '') + '">' + x + 'v' + x + '</button>').join('');
    return '<div class="stack fade"><div><button class="lbl" data-act="qcatback" style="background:none;border:0;padding:0">← Categorie</button><h1 class="h-l" style="margin-top:4px">' + D.QUIZ[k].name + '</h1><p class="sub">Livello ' + LVL[catLevel(k)] + ' · ' + QN + ' domande · ' + Math.round(timeFor(catLevel(k))) + ' secondi l’una</p></div>' +
      '<section class="stack"><p class="lbl">Squadre</p><div class="seg" style="grid-template-columns:repeat(4,minmax(0,1fr))">' + sizes + '</div><p class="muted" style="margin:8px 0 0">' + (n > 1 ? 'Nelle squadre giochi solo con chi ha la tua stessa fazione. Vince la squadra con più punti.' : 'Uno contro uno: risposta giusta 100 punti, più fino a 50 per la velocità.') + '</p></section>' +
      '<section class="stack"><p class="lbl">Online · classificata</p>' + (room ? stakeSeg('qstake') + btn('Cerca partita ' + n + 'v' + n, 'qseek') : '<p class="muted">Online non disponibile in questa vista.</p>') + '</section>' +
      '<section class="stack"><p class="lbl">Contro bot · allenamento</p><div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + Object.entries(BOTS).map(([key, b]) => '<button data-act="qbotl" data-v="' + key + '" class="' + (bl === key ? 'on' : '') + '">' + b.name + '</button>').join('') + '</div><button class="ghost" data-act="qbot">Gioca contro bot ' + n + 'v' + n + '</button><p class="muted" style="margin:0">Contro i bot la FORZA non cambia, ma il livello della categoria sì, e guadagni OC.</p></section></div>';
  }
  function vQuizSeek() {
    const z = S.quiz, need = z.n * 2;
    const same = room ? room.peers().filter((p) => p.presence?.qseek && p.presence.qseek.n === z.n).length : 1;
    return '<div class="stack fade"><p class="lbl acc">' + D.QUIZ[z.cat].name + ' · ' + z.n + 'v' + z.n + ' online</p><h1 class="h-l">Cerco giocatori</h1>' +
      '<div class="tint"><b style="font:400 44px/1 var(--D)">' + Math.min(same, need) + ' / ' + need + '</b><p class="muted" style="margin:6px 0 0">' + (z.n > 1 ? 'Servono ' + z.n + ' giocatori della tua fazione per la tua squadra, più ' + z.n + ' per l’altra.' : 'Appena un altro giocatore cerca lo stesso quiz, si parte.') + ' Resta su questa pagina.</p></div>' +
      '<button class="ghost" data-act="qseekoff">Annulla ricerca</button></div>';
  }

  // ---- avvio contro bot ----
  function startBotQuiz() {
    const k = S.quizCat, n = S.quizN || 1, bl = S.botLvl || 'mid', lvl = catLevel(k);
    const players = { me: { nick: me.nick, fac: me.fac, forza: me.forza, av: me.av, frame: me.frame, team: 'a' } };
    const names = shuffle(BOT_NAMES);
    for (let i = 1; i < n; i++) players['ba' + i] = { nick: names.pop(), fac: me.fac, forza: 99, av: randomAvatar(), team: 'a', bot: BOTS[bl].acc };
    const oppFac = shuffle(D.FACTIONS.filter((c) => c !== me.fac))[0];
    for (let i = 0; i < n; i++) players['bb' + i] = { nick: names.pop(), fac: oppFac, forza: 99, av: randomAvatar(), team: 'b', bot: BOTS[bl].acc };
    beginQuiz({ mode: 'bot', cat: k, n, lvl, list: pickQuestions(k, lvl), players, myId: 'me' });
  }

  // ---- motore comune ----
  function beginQuiz(o) {
    clearInterval(qTimer);
    const ans = {}; Object.keys(o.players).forEach((id) => { ans[id] = Array(QN).fill(null); });
    S.quiz = Object.assign({}, S.quiz && S.quiz.phase === 'wait' ? { room: S.quiz.room, name: S.quiz.name } : {}, o, { qs: expandQ(o.cat, o.list), idx: 0, t0: Date.now(), T: timeFor(o.lvl), ans, fb: null, phase: 'play', done: false });
    location.hash !== '#quiz' && (location.hash = '#quiz');
    quizPP(S.quiz);
    render(); tickQuiz(); scheduleBots();
  }
  // ---- Passpartout nel quiz ----
  function quizPP(z) {
    const P = window.OP_PPC; if (!P) return;
    const mine = z.players[z.myId].team, other = mine === 'a' ? 'b' : 'a';
    const opps = Object.values(z.players).filter((p) => p.team === other), mates = Object.entries(z.players).filter(([id, p]) => p.team === mine && id !== z.myId).map(([, p]) => p);
    Object.assign(z, { ext: 0, extNext: 0, frz: 0, elim: new Set(), elimNext: 0, elimLvl: 0, peek: null, scr: null, botLag: 0, botDumb: 0, ppAdd: 0, retry: null, oppPick: {} });
    const x = P.ctx({
      key: 'quiz', online: z.mode === 'online', me: { fac: me.fac, nick: me.nick }, opps, mates,
      phase: () => (z.idx + (z.ans[z.myId][z.idx] != null ? 1 : 0)) / QN,
      behind: () => teamScore(z, mine) < teamScore(z, other),
      can: () => z.phase === 'play' && z.ans[z.myId][z.idx] == null,
      say: (pw, k) => quizSay(pw, k),
      send: (d) => z.room && z.room.emit('qpp', d).catch(() => {}),
      hook: {
        time(who, s, rep) { if (who === 'me') { z.ext += s; if (rep > 1) z.extNext = s; } else { z.botLag += Math.max(0, -s); } },
        freeze(who, s) { if (who === 'me') { z.frz = Date.now() + s * 1000; render(); setTimeout(() => S.quiz === z && render(), s * 1000 + 50); } else z.botLag += s; },
        hint(lvl, rep) { qElim(z, lvl); if (rep > 1) { z.elimNext = rep - 1; z.elimLvl = lvl; } render(); },
        peek(lvl, rep) { z.peek = { lvl, left: rep, k: z.idx }; render(); },
        scramble(who) { if (who === 'me') { z.scr = z.idx; render(); } else z.botDumb += 0.3; },
        glitch(who, s) { if (who !== 'me') z.botLag += s; },
        now(who, f) { if (who === 'me') z.ppAdd += Math.round(100 * f); },
        undo() { z.retry = { keep: 1 }; },
      },
    });
    z.pp = x; P.use(x);
  }
  function quizSay(pw, k) {
    const p = window.OP_PPC.scale(pw.p, k || 1), f = pw.f;
    if (f === 'tempo') return [p.me && '+' + p.me + ' s su questa domanda', p.opp && '−' + p.opp + ' s agli avversari', p.frz && 'avversari bloccati ' + p.frz + ' s'].filter(Boolean).join(', ') + (p.rep > 1 ? ', anche alla prossima' : '');
    if (f === 'bonus') return p.now ? '+' + Math.round(100 * p.v) + ' punti subito' : p.floor ? 'se sbagli prendi ' + Math.round(100 * p.v) + ' punti' : '+' + Math.round(100 * p.v) + '% sulla prossima giusta' + (p.rep > 1 ? ' (×' + p.rep + ')' : '');
    if (f === 'indizio') return 'elimina ' + Math.min(2, p.lvl) + ' risposte sbagliate' + (p.rep > 1 ? ' ora e alla prossima' : '');
    if (f === 'scudo') return p.blk ? 'la prossima giusta avversaria vale ' + Math.round(100 * (1 - p.blk)) + '%' : 'se sbagli prendi comunque ' + Math.round(100 * (p.v || 0.6 * p.err)) + ' punti';
    if (f === 'doppio') return 'la prossima domanda vale ×' + p.x + (p.risk ? ', se sbagli perdi punti' : '');
    if (f === 'chance') return 'se sbagli puoi riprovare (' + Math.round(100 * Math.min(1.3, p.keep)) + '% dei punti)';
    if (f === 'occhio') return 'vedi cosa rispondono gli avversari';
    if (f === 'sabot') return p.cut ? 'la prossima giusta avversaria vale ' + Math.round(100 * (1 - p.cut)) + '%' : 'risposte mescolate e −' + (p.opp || p.glitch || 0) + ' s agli avversari';
    return pw.desc;
  }
  function qElim(z, lvl) { const q = z.qs[z.idx]; const wrong = q.opts.map((o, i) => (o === q.right || z.elim.has(i) ? -1 : i)).filter((i) => i >= 0); shuffle(wrong).slice(0, Math.min(2, lvl)).forEach((i) => z.elim.add(i)); }
  function scheduleBots() {
    const z = S.quiz; if (!z || z.phase !== 'play') return;
    const idx = z.idx;
    if (z.pp && z.mode === 'bot') { const foe = Object.values(z.players).find((p) => p.bot && p.team !== z.players[z.myId].team); if (foe) setTimeout(() => S.quiz === z && z.idx === idx && window.OP_PPC.botTick(z.pp, foe.fac, foe.nick), 1500 + Math.random() * 3000); }
    Object.entries(z.players).forEach(([id, p]) => {
      if (!p.bot) return;
      const q = z.qs[idx], hardness = (q.l - 1) * 0.07;
      const mine = z.players[z.myId].team, foe = p.team !== mine;
      const ok = Math.random() < clamp(p.bot - hardness - (foe ? z.botDumb || 0 : 0), 0.1, 0.95);
      const t = Math.min(z.T - 0.3, z.T * (0.25 + Math.random() * 0.6) + (foe ? z.botLag || 0 : 0));
      const wrongs = q.opts.map((o, i) => (o === q.right ? -1 : i)).filter((i) => i >= 0), pick = ok ? q.opts.indexOf(q.right) : wrongs[Math.floor(Math.random() * wrongs.length)];
      setTimeout(() => {
        const zz = S.quiz; if (zz !== z || zz.idx !== idx || zz.ans[id][idx] != null) return;
        let pts = ok ? 100 + Math.round(50 * (1 - t / z.T)) : 0;
        if (z.pp && foe) { if (ok) pts = window.OP_PPC.good(z.pp, 'them', pts, t < z.T / 2); else { const r = window.OP_PPC.bad(z.pp, 'them'); pts = r.retry ? Math.round(80 * r.keep) : Math.round(100 * (r.give || 0.6 * r.forgive) - 100 * r.penalty); } }
        zz.ans[id][idx] = pts; zz.oppPick[id] = pick;
        if (allIn()) nextQ(); else renderBg();
      }, t * 1000);
    });
  }
  let qTimer = 0;
  function tickQuiz() {
    clearInterval(qTimer);
    qTimer = setInterval(() => {
      const z = S.quiz; if (!z || z.phase !== 'play') return;
      const left = z.T + (z.ext || 0) - (Date.now() - z.t0) / 1000;
      const ring = $('#qring'), num = $('#qnum');
      if (left <= 0) { if (z.ans[z.myId][z.idx] == null) answer(-1); else nextQ(); return; }
      if (z.pp && !z.pp.used) { window.OP_PPC.auto(z.pp); window.OP_PPC.tick(z.pp); }
      if (ring) { const c = 2 * Math.PI * 52; ring.setAttribute('stroke-dasharray', (c * Math.min(1, left / z.T)) + ' ' + c); ring.setAttribute('stroke', left < 5 ? '#E5484D' : 'var(--f)'); }
      if (num) num.textContent = String(Math.ceil(left)).padStart(2, '0');
    }, 100);
  }
  const allIn = () => { const z = S.quiz; return Object.values(z.ans).every((a) => a[z.idx] != null); };
  function answer(ai) {
    const z = S.quiz; if (!z || z.phase !== 'play' || z.ans[z.myId][z.idx] != null) return;
    if (z.frz && Date.now() < z.frz && ai >= 0) return toast('Sei congelato!');
    const q = z.qs[z.idx], t = (Date.now() - z.t0) / 1000;
    const ok = ai >= 0 && q.opts[ai] === q.right;
    let pts = ok ? 100 + Math.round(50 * clamp((z.T + (z.ext || 0) - t) / (z.T + (z.ext || 0)), 0, 1)) : 0;
    const P = window.OP_PPC;
    if (P && z.pp) {
      if (ok) { pts = P.good(z.pp, 'me', pts, t < z.T / 2); if (z.retry) { pts = Math.round(pts * z.retry.keep); z.retry = null; } }
      else if (z.retry) { z.retry = null; }
      else { const r = P.bad(z.pp, 'me'); if (r.retry && ai >= 0) { z.retry = { keep: r.keep }; z.elim.add(ai); toast('Seconda chance: riprova!'); render(); return; } pts = Math.round(100 * (r.give || 0.6 * r.forgive) - 100 * r.penalty); if (r.forgive || r.give) toast('Scudo: +' + pts + ' punti'); }
      pts += z.ppAdd || 0; z.ppAdd = 0;
    }
    z.ans[z.myId][z.idx] = pts; z.fb = { ai, ok };
    if (z.mode === 'online') z.room?.emit('qans', { k: z.idx, p: pts, a: ai }).catch(() => {});
    render();
    if (allIn()) nextQ();
  }
  function nextQ() {
    const z = S.quiz; if (!z || z.phase !== 'play' || z.adv) return;
    z.adv = true;
    if (z.ans[z.myId][z.idx] == null) z.ans[z.myId][z.idx] = 0;
    render();
    setTimeout(() => {
      z.adv = false; if (S.quiz !== z) return;
      Object.values(z.ans).forEach((a) => { if (a[z.idx] == null) a[z.idx] = 0; });
      z.idx++; z.fb = null; z.t0 = Date.now();
      z.ext = z.extNext || 0; z.extNext = 0; z.elim = new Set(); z.oppPick = {}; z.retry = null;
      if (z.peek && --z.peek.left <= 0) z.peek = null; else if (z.peek) z.peek.k = z.idx;
      if (z.idx < QN && z.elimNext > 0) { z.elimNext--; qElim(z, z.elimLvl); }
      if (z.idx >= QN) { finishQuiz(); return; }
      render(); scheduleBots();
    }, 1400);
  }
  function teamScore(z, t) { return Object.entries(z.players).filter(([, p]) => p.team === t).reduce((s, [id]) => s + z.ans[id].reduce((a, b) => a + (b || 0), 0), 0); }
  function finishQuiz() {
    const z = S.quiz; clearInterval(qTimer);
    const mine = z.players[z.myId].team, other = mine === 'a' ? 'b' : 'a';
    const sa = teamScore(z, mine), sb = teamScore(z, other);
    const res = sa > sb ? 'w' : sa < sb ? 'l' : 'd';
    const correct = z.ans[z.myId].filter((p) => p > 0).length;
    const opps = Object.values(z.players).filter((p) => p.team === other);
    const oppForza = opps.reduce((s, p) => s + (p.forza || 99), 0) / Math.max(1, opps.length);
    let delta = null, bonus = 0;
    if (z.mode === 'online') { const r = applyResult('quiz', res, oppForza, 0.8); delta = r.delta; bonus = r.bonus; const sn = window.OP_STAKE ? window.OP_STAKE.settle('quiz', res) : ''; if (sn) setTimeout(() => toast(sn.trim()), 600); if (window.OP_TOUR) window.OP_TOUR(res); }
    const cat = D.QUIZ[z.cat], qr = me.qr[z.cat] || { r: 1, best: null };
    const before = clamp(Math.round(qr.r), 1, 5);
    const good = res === 'w' || correct >= 4;
    qr.r = clamp(qr.r + (good ? (cat.fast ? 0.6 : 0.4) * (correct === QN ? 1.5 : 1) : -0.25), 1, 5);
    qr.best = Math.max(qr.best ?? 0, correct); me.qr[z.cat] = qr;
    me.seen[z.cat] = (me.seen[z.cat] || []).concat(z.qs.map((q) => q.i)).slice(-10);
    const oc = correct * 5 + (res === 'w' ? (z.mode === 'online' ? 30 : 15) : 0);
    ledger('Quiz ' + cat.name + (z.mode === 'online' ? ' online' : ' contro bot'), oc);
    Object.assign(z, { phase: 'end', res, sa, sb, correct, delta, bonus, oc, up: clamp(Math.round(qr.r), 1, 5) > before });
    saveMe(); render();
  }
  function quitQuiz() {
    const z = S.quiz; clearInterval(qTimer);
    if (z && (z.mode === 'online' || z.phase === 'wait') && window.OP_STAKE) { if (z.phase === 'play') { window.OP_STAKE.settle('quiz', 'l'); if (window.OP_TOUR) window.OP_TOUR('l'); } else if (z.phase === 'wait') window.OP_STAKE.refund(); }
    if (z?.room) z.room.leave().catch(() => {});
    S.quiz = null; setPresence();
  }

  // ---- online: ricerca, squadre per fazione, partita ----
  function stakeSeg(act) {
    const ST = window.OP_STAKE; if (!ST) return '';
    return '<div class="stack" style="--g:6px"><span class="muted" style="font-size:12px">Posta in OC: chi vince prende il doppio, col pareggio torna indietro. Hai ' + fmt(wallet.oc) + ' OC.</span><div class="seg" style="grid-template-columns:repeat(' + ST.list.length + ',minmax(0,1fr))">' + ST.list.map((v) => '<button data-act="' + act + '" data-v="' + v + '" class="' + (ST.get() === v ? 'on' : '') + '">' + (v ? v + ' OC' : 'Gratis') + '</button>').join('') + '</div></div>';
  }
  function seekQuiz() {
    if (!room) return;
    const st = window.OP_STAKE ? window.OP_STAKE.get() : 0; if (st > wallet.oc) return toast('Non hai abbastanza OC per questa posta');
    S.quiz = { phase: 'seek', cat: S.quizCat, n: S.quizN || 1, at: Date.now(), st };
    setPresence(); render(); setTimeout(tryPairQuiz, 600);
  }
  function hash36(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function tryPairQuiz() {
    const z = S.quiz; if (!z || z.phase !== 'seek' || !room) return;
    const seekers = room.peers().filter((p) => p.kind === 'viewer' && (!p.isMe || p.sameTab) && p.presence?.qseek && p.presence.qseek.n === z.n)
      .sort((a, b) => (a.presence.qseek.at - b.presence.qseek.at) || (a.peer < b.peer ? -1 : 1));
    if (seekers.length < z.n * 2) { renderBg(); return; }
    let teamA = null, teamB = null;
    if (z.n === 1) { teamA = [seekers[0]]; teamB = [seekers[1]]; }
    else {
      const byFac = {}; seekers.forEach((p) => { (byFac[p.presence.fac] = byFac[p.presence.fac] || []).push(p); });
      const groups = Object.values(byFac).filter((g) => g.length >= z.n);
      if (groups.length) { teamA = groups[0].slice(0, z.n); const rest = groups[0].length >= z.n * 2 ? groups[0].slice(z.n, z.n * 2) : (groups[1] ? groups[1].slice(0, z.n) : null); teamB = rest; }
    }
    if (!teamA || !teamB) { renderBg(); return; }
    const all = teamA.concat(teamB), mine = all.find((p) => p.sameTab);
    if (!mine) { renderBg(); return; }
    const ids = all.map((p) => p.peer).sort();
    // categoria di chi cerca da più tempo, posta più bassa: così ci si trova sempre
    const first = all.slice().sort((a, b) => (a.presence.qseek.at - b.presence.qseek.at) || (a.peer < b.peer ? -1 : 1))[0];
    if (first.presence.qseek.cat && D.QUIZ[first.presence.qseek.cat] && first.presence.qseek.cat !== z.cat) { z.cat = first.presence.qseek.cat; toast('Categoria: ' + D.QUIZ[z.cat].name + ', scelta da chi cercava prima'); }
    z.st = Math.min(...all.map((p) => +p.presence.qseek.st || 0));
    const name = ('q-' + z.cat.slice(0, 8) + '-' + z.n + '-' + hash36(ids.join('|'))).toLowerCase();
    const players = {};
    teamA.forEach((p) => { players[p.peer] = Object.assign(info(p), { team: 'a' }); });
    teamB.forEach((p) => { players[p.peer] = Object.assign(info(p), { team: 'b' }); });
    joinQuiz(name, players, mine.peer, ids[0] === mine.peer);
  }
  const info = (p) => ({ nick: String(p.presence.nick || 'Giocatore').slice(0, 16), fac: p.presence.fac, forza: +p.presence.forza || 99, av: p.presence.av, frame: p.presence.frame, lvl: +p.presence.qseek?.lvl || 1 });
  async function joinQuiz(name, players, myPeer, host) {
    const z = S.quiz; z.phase = 'wait'; z.name = name; z.players = players; z.myId = myPeer; z.host = host;
    if (window.OP_STAKE) window.OP_STAKE.pay('quiz', z.st || 0);
    setPresence(); render();
    try {
      const r = await room.join(name);
      if (S.quiz !== z) { r.leave(); return; }
      z.room = r;
      r.on('qstart', (msg) => {
        const zz = S.quiz; if (!zz || zz.name !== name || zz.phase !== 'wait') return;
        const d = msg.data || {}; if (!Array.isArray(d.qs) || d.qs.length !== QN) return;
        const list = d.qs.map((x) => ({ i: clamp(+x.i, 0, D.QUIZ[zz.cat].qs.length - 1), o: Array.isArray(x.o) && x.o.length === 4 ? x.o.map((j) => clamp(+j, 0, 3)) : [0, 1, 2, 3] }));
        beginQuiz({ mode: 'online', cat: zz.cat, n: zz.n, lvl: clamp(+d.lvl || 1, 1, 5), list, players: zz.players, myId: zz.myId, room: zz.room, name });
      });
      r.on('qans', (msg) => {
        const zz = S.quiz; if (!zz || zz.name !== name || msg.sameTab || !zz.ans || !zz.ans[msg.peer]) return;
        const d = msg.data || {}, k = +d.k; if (!(k >= 0 && k < QN) || zz.ans[msg.peer][k] != null) return;
        zz.ans[msg.peer][k] = clamp(+d.p || 0, -150, 600); if (d.a != null) zz.oppPick[msg.peer] = +d.a;
        if (zz.phase === 'play' && k === zz.idx && allIn()) nextQ(); else renderBg();
      });
      r.on('qpp', (msg) => {
        const zz = S.quiz; if (!zz || zz.name !== name || msg.sameTab || !zz.pp) return;
        const d = msg.data || {}, who = zz.players[msg.peer]; if (!who) return;
        if (who.team === zz.players[zz.myId].team) return; // compagni: solo i loro effetti
        if (d.t === 'ppnull') window.OP_PPC.nulled(zz.pp); else window.OP_PPC.incoming(zz.pp, d, who.nick);
        renderBg();
      });
      r.onPeers((ch) => {
        const zz = S.quiz; if (!zz || zz.name !== name) return;
        if (zz.phase === 'wait' && zz.host && !zz.sent) {
          const here = new Set(ch.peers.map((p) => p.peer));
          if (Object.keys(zz.players).every((id) => here.has(id))) {
            zz.sent = true;
            const lvl = clamp(Math.round(Object.values(zz.players).reduce((s, p) => s + p.lvl, 0) / Object.keys(zz.players).length), 1, 5);
            const payload = { qs: pickQuestions(zz.cat, lvl), lvl }; let k = 0; const send = () => r.emit('qstart', payload).catch(() => {}); send();
            beginQuiz({ mode: 'online', cat: zz.cat, n: zz.n, lvl, list: payload.qs, players: zz.players, myId: zz.myId, room: zz.room, name }); const iv = setInterval(() => { if (++k > 3 || S.quiz?.name !== name) { clearInterval(iv); return; } send(); }, 1500);
          }
        }
        if (zz.phase === 'play') ch.left.forEach((p) => { if (zz.ans[p.peer]) zz.ans[p.peer] = zz.ans[p.peer].map((v) => (v == null ? 0 : v)); });
        renderBg();
      });
    } catch (e) { toast('Partita online non disponibile'); if (window.OP_STAKE) window.OP_STAKE.refund(); S.quiz = null; render(); }
  }

  // ---- viste partita ----
  function teamStrip(z) {
    const row = (t) => Object.entries(z.players).filter(([, p]) => p.team === t).map(([id, p]) => {
      const a = z.ans[id] || [], got = z.phase === 'play' ? a[z.idx] : null;
      return '<span style="display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0">' + av(p.av, p.fac, 34, p.frame) + '<span style="font-size:11px;max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' + (id === z.myId ? 'color:var(--ft);font-weight:600' : 'color:var(--ink2)') + '">' + (id === z.myId ? 'Tu' : esc(p.nick)) + '</span><span style="width:6px;height:6px;border-radius:50%;background:' + (got == null ? '#2A2A2A' : 'var(--f)') + '"></span></span>';
    }).join('');
    return '<div class="row" style="align-items:flex-start;gap:8px"><div style="display:flex;gap:8px;flex-wrap:wrap">' + row(z.players[z.myId].team) + '</div><div style="text-align:center;flex:none"><b style="font:400 30px/1 var(--D)">' + teamScore(z, z.players[z.myId].team) + '<span style="color:#6A6A6A"> – </span>' + teamScore(z, z.players[z.myId].team === 'a' ? 'b' : 'a') + '</b></div><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">' + row(z.players[z.myId].team === 'a' ? 'b' : 'a') + '</div></div>';
  }
  function vQuizQ() {
    const z = S.quiz;
    if (z.phase === 'wait') return '<div class="stack fade"><p class="lbl acc">' + D.QUIZ[z.cat].name + ' · ' + z.n + 'v' + z.n + '</p><h1 class="h-l">Squadre pronte</h1>' + '<p class="muted">Aspetto che entrino tutti nella partita…</p><button class="ghost" data-act="qleave">Esci</button></div>';
    const q = z.qs[z.idx], c = 2 * Math.PI * 52, mine = z.ans[z.myId][z.idx], fb = z.fb, reveal = mine != null;
    return '<div class="stack fade">' +
      '<div class="row"><span class="lbl acc">' + D.QUIZ[z.cat].name + ' · ' + z.n + 'v' + z.n + (z.mode === 'bot' ? ' · bot' : '') + '</span><span class="muted">' + (z.idx + 1) + ' / ' + QN + '</span></div>' +
      teamStrip(z) +
      '<div class="row" style="justify-content:flex-start;gap:20px"><div style="position:relative;width:110px;height:110px;flex:none"><svg width="110" height="110" viewBox="0 0 118 118" aria-hidden="true"><circle cx="59" cy="59" r="52" fill="none" stroke="#1E1E1E" stroke-width="8"/><circle id="qring" cx="59" cy="59" r="52" fill="none" stroke="var(--f)" stroke-width="8" stroke-dasharray="' + c + ' ' + c + '" transform="rotate(-90 59 59)"/></svg><div id="qnum" style="position:absolute;inset:0;display:grid;place-items:center;font:400 46px/1 var(--D)">' + String(Math.ceil(z.T)).padStart(2, '0') + '</div></div>' +
      '<p class="muted" style="margin:0">' + (reveal ? (mine > 0 ? 'Giusta: +' + mine + ' punti. Aspetto gli altri…' : 'Sbagliata. Aspetto gli altri…') : 'Domanda di livello ' + LVL[q.l].toLowerCase() + '. Giusta vale 100, più fino a 50 per la velocità.') + '</p></div>' +
      '<h1 style="font:400 30px/1.12 var(--D);text-transform:uppercase;margin:0">' + esc(q.q) + '</h1>' +
      '<div class="' + (z.scr === z.idx ? 'pp-scr ' : '') + (z.frz && Date.now() < z.frz ? 'pp-frz' : '') + '" style="display:flex;flex-direction:column;gap:10px;position:relative">' + (z.scr === z.idx ? shuffle(q.opts.map((o, i) => i)) : q.opts.map((o, i) => i)).map((i) => {
        const o = q.opts[i], right = o === q.right, chosen = fb && fb.ai === i, gone = z.elim && z.elim.has(i);
        const st = reveal && right ? 'background:var(--f);color:var(--fo);border-color:var(--fe)' : chosen ? 'border-color:#E5484D' : '';
        const pk = z.peek && z.peek.k === z.idx ? Object.entries(z.oppPick || {}).filter(([id, a]) => a === i && z.players[id] && z.players[id].team !== z.players[z.myId].team).map(([id]) => av(z.players[id].av, z.players[id].fac, 22, '')).join('') : '';
        return '<button class="' + (gone ? 'pp-gone' : '') + '" data-act="ans" data-v="' + i + '" ' + (reveal || gone ? 'disabled' : '') + ' style="min-height:54px;display:flex;align-items:center;gap:14px;padding:10px 16px;background:var(--s1);border:1px solid var(--hl2);text-align:left;font-size:17px;font-weight:600;' + st + '"><span style="font:400 18px var(--D);' + (reveal && right ? '' : 'color:var(--ft)') + '">' + 'ABCD'[i] + '</span><span style="flex:1">' + esc(o) + '</span>' + (pk ? '<span class="pp-peek">' + pk + '</span>' : '') + (reveal && right ? '<span style="font-size:12px;letter-spacing:.12em">GIUSTA</span>' : '') + '</button>';
      }).join('') + (z.frz && Date.now() < z.frz ? '<div class="pp-ice"><b>CONGELATO</b></div>' : '') + '</div>' + (z.pp ? window.OP_PPC.btn(z.pp) : '') + '</div>';
  }
  function vQuizEnd() {
    const z = S.quiz, title = z.res === 'w' ? 'Vittoria' : z.res === 'l' ? 'Sconfitta' : 'Pareggio';
    const rows = Object.entries(z.players).map(([id, p]) => [id, p, z.ans[id].reduce((a, b) => a + (b || 0), 0)]).sort((a, b) => b[2] - a[2]);
    return '<div class="stack fade"><p class="lbl acc">' + D.QUIZ[z.cat].name + ' · ' + z.n + 'v' + z.n + (z.mode === 'bot' ? ' · contro bot' : ' · online') + '</p><h1 class="h-xl" style="font-size:88px">' + title + '</h1>' +
      '<p style="margin:0;font:400 40px/1 var(--D)">' + z.sa + '<span style="color:#6A6A6A"> – </span>' + z.sb + '</p>' +
      (z.delta != null ? '<p style="margin:0;font:400 40px/1 var(--D);color:' + (z.delta >= 0 ? 'var(--ft)' : '#E5484D') + '">' + (z.delta > 0 ? '+' : '') + z.delta + ' FORZA</p>' : '<p class="muted" style="margin:0">Contro i bot la FORZA non cambia.</p>') +
      (z.bonus ? '<p class="acc" style="margin:0;font-weight:600">Bonus serie: +' + z.bonus + '</p>' : '') +
      (z.up ? '<div class="tint"><b class="acc">Livello su: ora ' + LVL[catLevel(z.cat)] + '.</b> <span class="muted">Le prossime domande saranno più toste.</span></div>' : '') +
      '<div>' + rows.map(([id, p, s]) => '<div class="row" style="height:48px;border-bottom:1px solid #1C1C1C"><span style="display:flex;align-items:center;gap:10px;min-width:0">' + av(p.av, p.fac, 30, p.frame) + '<span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (id === z.myId ? 'Tu' : esc(p.nick)) + '</span><span class="muted" style="font-size:12px">' + (p.team === z.players[z.myId].team ? 'squadra tua' : 'avversari') + '</span></span><b style="font:400 20px/1 var(--D)">' + s + '</b></div>').join('') + '</div>' +
      '<div class="grid3"><div class="stat on"><b>' + z.correct + '/' + QN + '</b><span>Giuste</span></div><div class="stat"><b>+' + z.oc + '</b><span>OC</span></div><div class="stat"><b>' + LVL[catLevel(z.cat)] + '</b><span>Livello</span></div></div>' +
      '<div class="grid3" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button class="btn c" data-act="' + (z.mode === 'bot' ? 'qbot' : 'qseek') + '">Rigioca</button><button class="ghost" data-act="qleave">Categorie</button></div></div>';
  }

  // ---------- CLASSIFICA ----------
  function vClassifica() {
    const tab = S.boardTab;
    let rows = (S.board || []).slice();
    const key = (r) => (tab === 'all' ? r.forza : (r.games?.[tab]?.f ?? 0) + 99);
    rows.sort((a, b) => key(b) - key(a));
    if (!db) rows = [Object.assign({ id: uid }, publicMe())];
    const top = rows.slice(0, 3), rest = rows.slice(3);
    const pod = (r, place) => {
      if (!r) return '<div style="flex:1"></div>';
      const c = pal(r.fac).acc, h = place === 1 ? 92 : place === 2 ? 64 : 44;
      return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0">' + av(r.av, r.fac, place === 1 ? 76 : 60, r.frame) + '<span style="font-weight:600;font-size:14px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(r.nick) + '</span><span style="font-size:13px;color:' + pal(r.fac).txt + '">' + fmt(key(r)) + '</span><div style="width:100%;height:' + h + 'px;background:#141414;border-top:2px solid ' + c + ';display:flex;justify-content:center;padding-top:6px"><span style="font:400 34px/1 var(--D)">' + place + '</span></div></div>';
    };
    return '<div class="stack fade"><div class="row" style="align-items:flex-end"><h1 class="h-l">Classifica</h1><span class="lbl" style="padding-bottom:6px">Stagione I</span></div>' +
      '<div class="tabs">' + [['all', 'Generale'], ['tris', 'Tris'], ['quiz', 'Quiz']].concat(GM.boardTabs).map(([k, l]) => '<button data-act="btab" data-v="' + k + '" class="' + (tab === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
      (S.board === null && db ? '<p class="muted">Carico la classifica…</p>' : '') +
      (rows.length ? '<div style="display:flex;align-items:flex-end;gap:10px">' + pod(top[1], 2) + pod(top[0], 1) + pod(top[2], 3) + '</div>' : '') +
      '<div>' + rest.map((r, i) => { const mine = r.id === uid; return '<div class="row" style="height:52px;padding:0 10px;' + (mine ? 'background:var(--fi);border:1px solid var(--fl)' : 'border-bottom:1px solid #1C1C1C') + '"><span style="display:flex;align-items:center;gap:12px;min-width:0"><span style="width:28px;font:400 22px/1 var(--D)">' + (i + 4) + '</span>' + av(r.av, r.fac, 32, r.frame) + '<span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(r.nick) + (mine ? ' · tu' : '') + '</span><span class="dot" style="background:' + pal(r.fac).acc + '"></span></span><b style="font:400 20px/1 var(--D)">' + fmt(key(r)) + '</b></div>'; }).join('') + '</div>' +
      (!db ? '<p class="muted">La classifica condivisa si attiva quando OUTPLAY è aperto da claude.ai con l’accesso.</p>' : '') + '</div>';
  }
  function publicMe() { return { nick: me.nick, fac: me.fac, forza: me.forza, games: me.games, av: me.av, frame: me.frame }; }
  async function loadBoard() {
    if (!db) return;
    try {
      const snap = await db.collection('players').orderBy('forza', 'desc').limit(50).get();
      S.board = snap.docs.map((d) => Object.assign({ id: d.id }, d.data())).filter((r) => r.nick);
    } catch (e) { S.board = [Object.assign({ id: uid }, publicMe())]; }
    if (S.view === 'classifica') renderBg();
  }

  // ---------- SHOP ----------
  function vShop() {
    const tab = S.shopTab, items = D.SHOP.filter((i) => tab === 'all' || i.type === tab);
    const own = (k) => wallet.inv.includes(k);
    const prev = (it) => it.type === 'frame' ? av(me.av, me.fac, 64, it.value) : av(Object.assign({}, me.av, { [it.part]: it.value }), me.fac, 64);
    const action = (it) => own(it.key) ? (it.type === 'frame' ? '<button class="ghost" style="height:40px;font-size:12px" data-act="frame" data-v="' + (me.frame === it.value ? '' : it.value) + '">' + (me.frame === it.value ? 'In uso' : 'Usa') + '</button>' : '<a class="ghost" style="height:40px;font-size:12px" href="#avatar">Tuo · usa</a>') :
      '<button class="btn c" style="height:40px;font-size:16px" data-act="buy" data-v="' + it.key + '"' + (wallet.oc < it.price ? ' disabled' : '') + '>' + it.price + ' OC</button>';
    return '<div class="stack fade"><div class="row" style="align-items:flex-end"><div><p class="lbl" style="margin:0">Il tuo saldo</p><p style="margin:4px 0 0;font:400 60px/1 var(--D)">' + fmt(wallet.oc) + ' <span class="acc" style="font-size:24px">OC</span></p></div></div>' +
      '<div class="tabs">' + [['all', 'Tutto'], ['avatar', 'Avatar'], ['frame', 'Cornici']].map(([k, l]) => '<button data-act="stab" data-v="' + k + '" class="' + (tab === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">' + items.map((it) => '<article class="card" style="display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center">' + prev(it) + '<span class="lbl acc" style="font-size:11px">' + it.rarity + '</span><b style="font:400 20px/1 var(--D);text-transform:uppercase">' + esc(it.name) + '</b><span class="muted" style="font-size:13px;line-height:1.35">' + esc(it.desc) + '</span><div style="width:100%;margin-top:auto">' + action(it) + '</div></article>').join('') + '</div>' +
      '<section><p class="lbl">Movimenti</p>' + wallet.ledger.slice(0, 8).map((l) => '<div class="row" style="border-bottom:1px solid #1C1C1C;padding:8px 0"><span>' + esc(l.t) + '</span><b style="color:' + (l.v >= 0 ? 'var(--ft)' : 'var(--ink2)') + '">' + (l.v > 0 ? '+' : '') + l.v + '</b></div>').join('') + '<p class="muted">Gli OUTCOIN non danno vantaggi in gioco e non si convertono in soldi veri.</p></section></div>';
  }

  // ---------- PROFILO ----------
  function vProfilo() {
    const t = tierOf(me.forza), nt = nextTier(me.forza);
    const best = Math.max(me.games.tris.best, me.games.quiz.best);
    const played = me.games.tris.w + me.games.tris.l + (me.games.tris.d || 0) + me.games.quiz.w + me.games.quiz.l;
    const wins = me.games.tris.w + me.games.quiz.w;
    const frames = Array.from({ length: 10 }, (_, i) => clamp(best - i * 5, 0, 5) / 5);
    const facCost = me.facCh < 1 ? 0 : 1000, canFac = true;
    const pend = S.pendingFac && S.pendingFac !== me.fac;
    return '<div class="stack fade">' +
      '<header class="row" style="justify-content:flex-start;gap:16px">' + av(me.av, me.fac, 96, me.frame) + '<div style="min-width:0"><h1 class="h-l" style="font-size:44px;overflow:hidden;text-overflow:ellipsis">' + esc(me.nick) + '</h1><p class="muted" style="margin:4px 0 0">' + t.name + (nt ? ' · ' + (nt.min - me.forza) + ' a ' + nt.name : '') + '</p><a href="#fazione" data-act="tofac" style="display:inline-flex;align-items:center;gap:8px;margin-top:10px;border:1px solid var(--fl);padding:6px 10px;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase"><span class="dot" style="margin:0;width:10px;height:10px;background:var(--f)"></span>La tua fazione</a></div></header>' +
      '<div class="row" style="justify-content:flex-start;align-items:flex-end;gap:12px"><span class="acc" style="font:400 clamp(96px,33vw,140px)/.85 var(--D)">' + fmt(me.forza) + '</span><span class="lbl" style="padding-bottom:6px">Forza</span></div>' +
      '<div class="grid3"><div class="stat on"><b>' + wins + '</b><span>Vittorie</span></div><div class="stat"><b>' + played + '</b><span>Partite</span></div><div class="stat"><b>' + (played ? Math.round(wins / played * 100) + '%' : '—') + '</b><span>Vinte</span></div></div>' +
      '<section><div class="row"><span class="lbl" style="letter-spacing:.14em">Pellicola · serie migliore ' + best + '</span><span class="acc" style="font-size:13px">bonus ogni 5</span></div><div style="display:flex;gap:4px;background:#141414;padding:6px 4px;margin-top:10px">' + frames.map((f) => '<div style="flex:1;height:26px;background:#262626;position:relative"><div style="position:absolute;inset:0 auto 0 0;width:' + (f * 100) + '%;background:var(--f)"></div></div>').join('') + '</div></section>' +
      '<section><p class="lbl">Forza per gioco</p>' + [['Tris', me.games.tris], ['Quiz', me.games.quiz]].map(([n, g]) => '<div class="row" style="height:44px;border-bottom:1px solid #1C1C1C"><span style="font:400 21px/1 var(--D);text-transform:uppercase">' + n + '</span><span style="font-weight:600">' + (g.f > 0 ? '+' : '') + g.f + ' <span class="muted" style="font-size:12px;font-weight:400">' + g.w + 'V · ' + g.l + 'S · bonus ' + g.bonus + '</span></span></div>').join('') +
      Object.entries(D.QUIZ).map(([k, c]) => me.qr[k] ? '<div class="row" style="height:38px;border-bottom:1px solid #1C1C1C"><span class="muted">Quiz · ' + c.name + '</span><span class="acc" style="font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.1em">Liv. ' + LVL[catLevel(k)] + '</span></div>' : '').join('') + '</section>' +
      (window.OP_PPUI ? '<a href="#passpartout" style="display:block">' + window.OP_PPUI.card(window.OP_PPUI.of(me.fac)) + '</a>' : '') +
      '<div class="grid3" style="grid-template-columns:repeat(2,minmax(0,1fr))"><a class="ghost" href="#avatar">Modifica avatar</a><a class="ghost" href="#shop">Shop</a></div>' +
      '<section class="stack" style="border-top:1px solid var(--hl);padding-top:22px"><h2 class="h-m">Dati pubblici</h2><form id="pform" class="stack" style="--x:0"><label class="field"><span class="lbl">Nickname</span><input class="in1" id="pNick" maxlength="16" value="' + esc(me.nick) + '"></label><label class="field"><span class="lbl">Bio</span><textarea class="in1" id="pBio" rows="3" maxlength="200" placeholder="Due righe su di te">' + esc(me.bio) + '</textarea></label><button class="btn c" type="submit">Salva</button></form></section>' +
      '<section id="fazione" class="stack" style="border-top:1px solid var(--hl);padding-top:22px"><div class="row"><h2 class="h-m">Fazione</h2><span class="lbl" style="font-size:12px">' + (facCost ? 'Cambio: ' + facCost + ' OC' : '1 cambio gratis') + '</span></div><p class="muted">Tocca un colore per vedere l’anteprima. Logo, pulsanti e aura cambiano subito.</p>' +
      '<div class="row" style="justify-content:flex-start;gap:16px">' + logo(S.pendingFac || me.fac, 56) + '<span class="muted">' + (pend ? 'Anteprima: confermi per tenerlo.' : 'Il tuo colore attuale.') + '</span></div>' +
      (canFac ? facGrid(S.pendingFac || me.fac) : '') + (canFac && pend ? '<p style="color:#F0B440;margin:0;font-size:14px">' + (facCost ? 'Questo cambio costa ' + facCost + ' OC. Cambia anche il tuo Passpartout.' : 'Il primo cambio è gratis, i successivi costano 1.000 OC. Cambia anche il tuo Passpartout.') + '</p>' + btn('Conferma fazione' + (facCost ? ' · ' + facCost + ' OC' : ''), 'facok') + '<button class="ghost" data-act="facno">Annulla anteprima</button>' : '') + '</section>' +
      (S.acc && S.acc.ok ? '<section class="stack" style="border-top:1px solid var(--hl);padding-top:22px"><h2 class="h-m">Account</h2>' + (S.acc.anon
        ? '<p class="muted" style="margin:0">Il tuo profilo vive solo su questo browser. Scegli una password per ritrovarlo ovunque.</p><form id="aform" class="stack" style="--g:10px"><input class="in1" id="aPass" type="password" autocomplete="new-password" placeholder="Password, quella che vuoi"><button class="btn c" type="submit"><span>Proteggi account</span></button></form>'
        : '<p class="muted" style="margin:0">Entri da qualsiasi telefono con <b style="color:var(--ink)">' + esc(me.nick) + '</b> e la tua password.</p><button class="ghost" data-act="logout">Esci</button>') + '</section>' : '') +
      '<section class="stack" style="border-top:1px solid var(--hl);padding-top:22px"><h2 class="h-m">Aura</h2><div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + [['off', 'Spenta'], ['soft', 'Soffusa'], ['full', 'Piena']].map(([k, l]) => '<button data-act="aura" data-v="' + k + '" class="' + (me.aura === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div></section>' +
      '</div>';
  }

  // ---------- AVATAR ----------
  function vAvatar() {
    const a = S.avDraft || (S.avDraft = Object.assign({}, window.OP_AV ? window.OP_AV.AV0 : AV0, me.av));
    const tab = S.avTab;
    const slider = (k, l) => '<label class="row" style="gap:12px;font-size:14px;color:var(--ink2)"><span style="width:118px">' + l + '</span><input type="range" min="0" max="100" value="' + a[k] + '" data-in="' + k + '" style="flex:1;accent-color:var(--f)" aria-label="' + l + '"></label>';
    const sw = (k, list) => '<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px">' + list.map((c0) => { const v = Array.isArray(c0) ? c0[0] : c0, c = Array.isArray(c0) ? c0[1] : c0; return '<button data-act="avset" data-k="' + k + '" data-v="' + v + '" aria-label="' + v + '" style="aspect-ratio:1;border-radius:50%;border:0;background:' + c + ';box-shadow:' + (a[k] === v ? '0 0 0 2px #080808,0 0 0 4px var(--ft)' : 'inset 0 0 0 1px rgba(255,255,255,.16)') + '"></button>'; }).join('') + '</div>';
    const opts = (k, list) => '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">' + list.map(([v, l]) => { const lock = LOCKED[k]?.[v], has = !lock || wallet.inv.includes(lock); return '<button data-act="' + (has ? 'avset' : 'avlock') + '" data-k="' + k + '" data-v="' + v + '" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;background:' + (a[k] === v ? 'var(--fi)' : 'var(--s1)') + ';border:1px solid ' + (a[k] === v ? 'var(--fl)' : 'var(--hl2)') + ';font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase">' + avatarSVG(Object.assign({}, a, { [k]: v }), me.fac, 52) + '<span>' + l + (has ? '' : ' · ' + D.SHOP.find((s) => s.key === lock).price) + '</span></button>'; }).join('') + '</div>';
    const O = window.OP_AV ? window.OP_AV.OPT : {}, X = window.OP_AV || {};
    const T = {
      viso: '<p class="lbl">Forma</p>' + opts('head', O.head || []) + slider('faceW', 'Larghezza viso') + slider('jaw', 'Mascella'),
      pelle: '<p class="lbl">Tono</p>' + sw('skin', X.SKINS || SKINS) + slider('blush', 'Guance') + slider('freckles', 'Lentiggini') + slider('age', 'Età e rughe'),
      occhi: '<p class="lbl">Forma</p>' + opts('eyeShape', O.eyeShape || []) + slider('eyeS', 'Grandezza') + slider('eyeG', 'Distanza') + slider('lash', 'Ciglia') + '<p class="lbl">Colore occhi</p>' + sw('eye', X.EYEC || EYEC),
      sopracciglia: opts('browStyle', O.browStyle || []) + slider('brow', 'Spessore') + slider('browT', 'Inclinazione'),
      naso: '<p class="lbl">Naso</p>' + opts('nose', O.nose || []) + slider('noseW', 'Larghezza naso') + slider('noseL', 'Lunghezza naso'),
      bocca: '<p class="lbl">Espressione</p>' + opts('mouth', O.mouth || []) + slider('mouthW', 'Larghezza bocca') + slider('lips', 'Labbra') + '<p class="lbl">Colore labbra</p>' + sw('lipC', (X.LIPC || []).map((c) => (c === 'auto' ? ['auto', 'linear-gradient(135deg,' + a.skin + ',#8A2A2E)'] : c))),
      capelli: opts('hair', O.hair || HAIRS) + '<p class="lbl">Colore</p>' + sw('hairC', X.HAIRC || HAIRC),
      barba: opts('beard', O.beard || BEARDS),
      vestiti: opts('outfit', O.outfit || []) + '<p class="lbl">Colore</p>' + sw('clothC', (X.CLOTHC || []).map((c) => (c === 'fac' ? ['fac', pal(me.fac).acc] : c))) + (a.outfit === 'jersey' ? slider('num', 'Numero di maglia') : ''),
      extra: '<p class="lbl">Occhiali</p>' + opts('glasses', O.glasses || GLASSES) + '<p class="lbl">Cappello</p>' + opts('hat', O.hat || HATS) + '<p class="lbl">Orecchini</p>' + opts('earring', O.earring || EARRINGS) + '<p class="lbl">Dettagli</p>' + opts('extra', O.extra || []),
    };
    return '<div class="stack fade"><div class="row" style="align-items:flex-end"><div><a href="#profilo" class="lbl">← Profilo</a><h1 class="h-l" style="margin-top:4px">Avatar</h1></div><span class="lbl acc" style="padding-bottom:6px">Anteprima live</span></div>' +
      '<div class="row" style="justify-content:flex-start;gap:16px"><span id="avBig">' + av(a, me.fac, 150, me.frame) + '</span><div style="flex:1;display:flex;flex-direction:column;gap:8px"><button class="ghost" data-act="avrand">Casuale</button><button class="ghost" data-act="avreset">Annulla modifiche</button></div></div>' +
      '<div class="tabs">' + [['viso', 'Viso'], ['pelle', 'Pelle'], ['occhi', 'Occhi'], ['sopracciglia', 'Sopracciglia'], ['naso', 'Naso'], ['bocca', 'Bocca'], ['capelli', 'Capelli'], ['barba', 'Barba'], ['vestiti', 'Vestiti'], ['extra', 'Accessori']].map(([k, l]) => '<button data-act="avtab" data-v="' + k + '" class="' + (tab === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:14px">' + T[tab] + '</div>' +
      btn('Salva avatar', 'avsave') + '<p class="muted">Arriveranno: modello 3D, creazione da selfie, corpo e vestiti.</p></div>';
  }

  // ---------- SOCIAL ----------
  function vSocial() {
    const online = room ? S.peers.filter((p) => p.presence?.nick) : [];
    const msgs = S.chat.filter((m) => S.chatTab === 'all' ? m.ch === 'all' : (m.ch === 'fac' && m.fac === me.fac));
    return '<div class="stack fade"><div class="row" style="align-items:flex-end"><h1 class="h-l">Social</h1><span class="lbl" style="padding-bottom:6px">' + online.length + ' online</span></div>' +
      (online.length ? '<div style="display:flex;gap:14px;overflow-x:auto;padding:4px 2px">' + online.map((p) => '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:58px;flex:none">' + av(p.presence.av, p.presence.fac, 52, p.presence.frame) + '<span style="font-size:12px;color:var(--ink2);max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (p.isMe ? 'Tu' : esc(p.presence.nick)) + '</span></div>').join('') + '</div>' : '<p class="muted">' + (room ? 'Nessun altro online in questo momento.' : 'Chi è online si vede quando OUTPLAY è aperto da claude.ai.') + '</p>') +
      '<div class="tabs">' + [['all', 'Generale'], ['fac', 'La tua fazione']].map(([k, l]) => '<button data-act="ctab" data-v="' + k + '" class="' + (S.chatTab === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:14px">' + (msgs.length ? msgs.slice(-40).map((m) => '<div style="display:flex;gap:10px">' + av(m.av, m.fac, 40) + '<div style="min-width:0"><div style="font-weight:600;font-size:15px">' + esc(m.nick) + '<span class="dot" style="background:' + pal(m.fac).acc + '"></span> <span class="muted" style="font-weight:400;font-size:12px">' + new Date(m.at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + '</span></div><div style="font-size:16px;line-height:1.45;overflow-wrap:anywhere">' + esc(m.t) + '</div></div></div>').join('') : '<p class="muted">Ancora nessun messaggio qui. Scrivi il primo.</p>') + '</div>' +
      (db ? '<form id="cform" class="row" style="gap:8px;position:sticky;bottom:76px;background:#080808;padding:8px 0"><input class="in1" id="cIn" maxlength="200" placeholder="Scrivi…" autocomplete="off" aria-label="Messaggio"><button class="btn c" style="width:auto;height:50px">Invia</button></form>' : '') + '</div>';
  }
  function subscribeChat() {
    if (!db || S.chatSub) return;
    S.chatSub = db.collection('chat').onSnapshot((snap) => {
      const all = [];
      snap.docs.forEach((d) => { const x = d.data() || {}; (x.msgs || []).forEach((m) => all.push({ t: String(m.t || '').slice(0, 200), at: +m.at || 0, ch: m.ch === 'fac' ? 'fac' : 'all', nick: String(x.nick || '').slice(0, 16), fac: x.fac, av: x.av })); });
      all.sort((a, b) => a.at - b.at); S.chat = all;
      if (S.view === 'social') renderBg();
    }, () => {});
  }
  async function sendChat(t) {
    if (!db || !t.trim()) return;
    S.myMsgs = (S.myMsgs || []).concat([{ t: t.trim().slice(0, 200), at: Date.now(), ch: S.chatTab }]).slice(-20);
    try { await db.doc('chat/' + uid).set({ nick: me.nick, fac: me.fac, av: me.av, msgs: S.myMsgs }); } catch (e) { toast('Messaggio non inviato'); }
  }

  // ---------------- giochi (moduli esterni) ----------------
  const API = { get me() { return me; }, get wallet() { return wallet; }, get room() { return room; }, get db() { return db; }, get uid() { return uid; }, S, render, renderBg, toast, av, avatarSVG, esc, fmt, clamp, shuffle, btn, ledger, saveMe, applyResult, setPresence, pal, randomAvatar, today, tierOf };
  const GM = window.OP_GAMES ? window.OP_GAMES(API) : { views: {}, click: () => false, after() {}, busy: () => false, route() {}, presence: () => ({}), peers() {}, submit: () => false, input: () => false, key() {}, boardTabs: [], hub: [] };
  // ---------------- router e render ----------------
  const VIEWS = { tavolo: () => vCat('tavolo'), calcio: () => vCat('calcio'), quizzone: () => vCat('quizzone'), home: vHome, gioca: vGioca, tris: vTris, quiz: vQuiz, classifica: vClassifica, shop: vShop, profilo: vProfilo, avatar: vAvatar, social: vSocial,
    arcade: () => vSoon('Arcade', 'Centinaia di giochi rapidi a modelli: riflessi, memoria, precisione. Arrivano qui.'), casino: () => vSoon('Casino', 'Resta spento finché non c’è un parere legale. Userà solo Casino Coins gratuiti, mai soldi veri.'),
    bet: () => vSoon('Bet', 'Pronostici con punti gratuiti, quote simulate, nessun premio in denaro.'), creator: () => vSoon('Creator', 'Crea quiz e sfide: chi li gioca ti fa guadagnare OUTCOIN.') };
  Object.assign(VIEWS, GM.views);
  const GAMEV = new Set(['quiz', 'tris'].concat(GM.hub.map((h) => h.href.slice(1))));
  function render() {
    if (!ready) return;
    const onb = !me.nick || !me.born || !me.fac;
    $('#top').hidden = onb; $('#nav').hidden = onb;
    if (onb) { $('#view').innerHTML = vOnboard(); return; }
    $('#ocTop').textContent = fmt(wallet.oc);
    $('#avTop').innerHTML = av(me.av, me.fac, 36, me.frame);
    const v = VIEWS[S.view] ? S.view : 'home';
    document.querySelectorAll('nav.bot a').forEach((a) => a.classList.toggle('on', a.dataset.n === v || (GAMEV.has(v) && a.dataset.n === 'gioca') || (v === 'avatar' && a.dataset.n === 'profilo')));
    const y = window.scrollY, same = render.last === v;
    $('#view').innerHTML = VIEWS[v]();
    if (same) window.scrollTo(0, y); else window.scrollTo(0, 0);
    render.last = v;
    GM.after(v);
  }
  function renderBg() { if (GM.busy()) return; const a = document.activeElement; if (a && a.matches && a.matches('#view input, #view textarea')) return; render(); }
  function route() {
    const h = (location.hash || '#home').slice(1);
    if (h === 'fazione') { S.view = 'profilo'; render(); setTimeout(() => document.getElementById('fazione')?.scrollIntoView({ behavior: 'smooth' }), 50); return; }
    if (S.view === 'avatar' && h !== 'avatar') S.avDraft = null;
    if (S.view === 'profilo' && h !== 'profilo' && S.pendingFac) { S.pendingFac = null; applyTheme(me.fac, me.aura); }
    if (h !== 'quiz' && S.quiz) quitQuiz();
    if (h !== 'quiz') S.quizCat = null;
    GM.route(h, S.view);
    S.view = VIEWS[h] ? h : 'home';
    if (S.view === 'classifica') { S.board = null; loadBoard(); }
    if (S.view === 'social') subscribeChat();
    render();
  }
  addEventListener('hashchange', route);

  // ---------------- eventi ----------------
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act, v = el.dataset.v;
    if (GM.click(act, v, el, e)) return;
    if (act === 'go') { location.hash = v; return; }
    if (act === 'loginshow') { S.login = true; render(); return; }
    if (act === 'loginhide') { S.login = false; render(); return; }
    if (act === 'logout') { if (!confirmLogout()) return; window.OP_AUTH.logout().then(() => { LS.set('me', null); LS.set('wallet', null); LS.set('uid', null); location.hash = '#home'; location.reload(); }); return; }
    if (act === 'fac') { S.pendingFac = v; applyTheme(v, me.aura); if (!me.fac || !me.nick) { const nick = $('#onNick')?.value, born = $('#onBorn')?.value, pw = $('#onPass')?.value; render(); if (nick != null) { $('#onNick').value = nick; $('#onBorn').value = born; $('#onPass').value = pw || ''; } } else render(); return; }
    if (act === 'facok') { const cost = me.facCh < 1 ? 0 : 1000; if (cost > wallet.oc) return toast('Servono ' + cost + ' OC per cambiare fazione'); if (cost) ledger('Cambio fazione', -cost); me.fac = S.pendingFac; me.facCh++; S.pendingFac = null; applyTheme(me.fac, me.aura); saveMe(); setPresence(); toast('Fazione aggiornata'); render(); return; }
    if (act === 'facno') { S.pendingFac = null; applyTheme(me.fac, me.aura); render(); return; }
    if (act === 'tofac') { e.preventDefault(); document.getElementById('fazione')?.scrollIntoView({ behavior: 'smooth' }); return; }
    if (act === 'aura') { me.aura = v; applyTheme(me.fac, me.aura); saveMe(); render(); return; }
    if (act === 'salary') { const t = tierOf(me.forza); if (wallet.last === today()) return; const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0'); wallet.dstreak = wallet.last === yd ? wallet.dstreak + 1 : 1; wallet.last = today(); ledger('Stipendio ' + t.name, t.salary); saveMe(); toast('+' + t.salary + ' OC · serie ' + wallet.dstreak + ' giorni'); render(); return; }
    if (act === 'cpu') { startCpu(v); return; }
    if (act === 'qstake' || act === 'tstake') { if (window.OP_STAKE) window.OP_STAKE.set(+v); render(); return; }
    if (act === 'seek') { if (!room) return; S.seekSt = window.OP_STAKE ? window.OP_STAKE.get() : 0; if (S.seekSt > wallet.oc) return toast('Non hai abbastanza OC per questa posta'); S.seek = true; S.seekAt = Date.now(); setPresence(); render(); setTimeout(tryPair, 600); return; }
    if (act === 'seek-off') { S.seek = false; setPresence(); render(); return; }
    if (act === 'cell') { play(+v); return; }
    if (act === 'again') { const m = S.match; if (!m) return; if (m.cpu) { startCpu(m.cpu); return; } m.meAgain = true; m.room?.emit('again', { at: Date.now() }).catch(() => {}); if (m.oppAgain) resetOnline(); else { toast('Rivincita chiesta: aspetto l’avversario'); } return; }
    if (act === 'quit') { const m = S.match; if (!m || m.over) return; m.room?.emit('quit', {}).catch(() => {}); m.over = true; m.res = 'l'; const r = applyResult('tris', 'l', m.opp?.forza, 0.6); m.delta = r.delta; m.note = 'Ti sei arreso.'; if (window.OP_STAKE) window.OP_STAKE.settle('tris', 'l'); if (window.OP_TOUR) window.OP_TOUR('l'); saveMe(); render(); return; }
    if (act === 'leave') { if (S.match && !S.match.over && !S.match.cpu) { const m = S.match; m.room?.emit('quit', {}).catch(() => {}); applyResult('tris', 'l', m.opp?.forza, 0.6); if (window.OP_STAKE) window.OP_STAKE.settle('tris', 'l'); if (window.OP_TOUR) window.OP_TOUR('l'); saveMe(); } leaveMatch(); return; }
    if (act === 'qcat') { S.quizCat = v; render(); return; }
    if (act === 'qcatback') { S.quizCat = null; render(); return; }
    if (act === 'qn') { S.quizN = +v; render(); return; }
    if (act === 'qbotl') { S.botLvl = v; render(); return; }
    if (act === 'qbot') { if (S.quiz) quitQuiz(); startBotQuiz(); return; }
    if (act === 'qseek') { if (S.quiz) quitQuiz(); seekQuiz(); return; }
    if (act === 'qseekoff' || act === 'qleave') { quitQuiz(); render(); return; }
    if (act === 'ans') { answer(+v); return; }
    if (act === 'btab') { S.boardTab = v; render(); return; }
    if (act === 'stab') { S.shopTab = v; render(); return; }
    if (act === 'ctab') { S.chatTab = v; render(); return; }
    if (act === 'buy') { const it = D.SHOP.find((s) => s.key === v); if (!it || wallet.inv.includes(v) || wallet.oc < it.price) return; ledger('Acquisto: ' + it.name, -it.price); wallet.inv.push(v); saveMe(); toast(it.name + ' è tuo per sempre'); render(); return; }
    if (act === 'frame') { me.frame = v; saveMe(); setPresence(); render(); return; }
    if (act === 'avtab') { S.avTab = v; render(); return; }
    if (act === 'avset') { S.avDraft[el.dataset.k] = v; render(); return; }
    if (act === 'avlock') { const lock = LOCKED[el.dataset.k][v]; const it = D.SHOP.find((s) => s.key === lock); toast(it.name + ': si sblocca nello shop per ' + it.price + ' OC'); return; }
    if (act === 'avrand') { const keep = { hat: S.avDraft.hat, earring: S.avDraft.earring }; S.avDraft = Object.assign(randomAvatar(), keep); render(); return; }
    if (act === 'avreset') { S.avDraft = Object.assign({}, AV0, me.av); render(); return; }
    if (act === 'avsave') { me.av = Object.assign({}, S.avDraft); saveMe(); setPresence(); toast('Avatar salvato'); render(); return; }
  });
  document.addEventListener('input', (e) => {
    if (GM.input(e)) return;
    const k = e.target.dataset?.in; if (!k || !S.avDraft) return;
    S.avDraft[k] = +e.target.value; $('#avBig').innerHTML = av(S.avDraft, me.fac, 150, me.frame);
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    if (GM.submit(e)) return;
    if (e.target.id === 'onb') {
      const nick = $('#onNick').value.trim().replace(/[^A-Za-z0-9_]/g, '').slice(0, 16), born = $('#onBorn').value, fac = S.pendingFac || me.fac;
      if (nick.length < 3) return toast('Il nickname deve avere almeno 3 caratteri');
      if (!born) return toast('Inserisci la data di nascita');
      const b = new Date(born + 'T12:00:00'), n = new Date(); let age = n.getFullYear() - b.getFullYear(); if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) age--;
      if (age < 16) return toast('OUTPLAY è per chi ha almeno 16 anni');
      if (!fac) return toast('Scegli il colore della tua fazione');
      const pass = $('#onPass').value;
      if (!pass) return toast('Scegli una password');
      if (window.OP_AUTH && window.supabase && !(S.acc && !S.acc.anon)) {
        const sb = e.target.querySelector('button[type=submit]'); if (sb) sb.disabled = true;
        window.OP_AUTH.claim(nick, pass).then((r) => {
          if (sb) sb.disabled = false;
          if (!r.ok) return (r.err === 'preso' ? (S.login = true, render(), setTimeout(() => { const i = $('#lNick'); if (i) i.value = nick; }, 50), toast('Questo nickname esiste già: se è tuo, entra con la password')) : toast('Non riesco a creare l’account, riprova'));
          S.acc = { ok: true, anon: false, name: nick.toLowerCase() };
          me.nick = nick; me.born = born; me.fac = fac; S.pendingFac = null; applyTheme(fac, me.aura); saveMe(); setPresence(); location.hash = '#home'; render(); welcome();
        }).catch(() => { if (sb) sb.disabled = false; toast('Non riesco a creare l’account, riprova'); });
        return;
      }
      me.nick = nick; me.born = born; me.fac = fac; S.pendingFac = null; applyTheme(fac, me.aura); saveMe(); setPresence(); location.hash = '#home'; render(); welcome(); return;
    }
    if (e.target.id === 'lform') {
      const nick = $('#lNick').value.trim(), pass = $('#lPass').value; if (!nick || !pass || !window.OP_AUTH) return;
      window.OP_AUTH.login(nick, pass).then((r) => { if (!r.ok) return toast('Nickname o password sbagliati'); LS.set('me', null); LS.set('wallet', null); location.hash = '#home'; location.reload(); });
      return;
    }
    if (e.target.id === 'aform') {
      const pass = $('#aPass').value; if (!pass || !window.OP_AUTH) return toast('Scegli una password');
      window.OP_AUTH.claim(me.nick, pass).then((r) => { if (!r.ok) return toast(r.err === 'preso' ? 'Il tuo nickname è già usato da un altro account: cambialo e riprova' : 'Non riesco a salvare la password, riprova'); S.acc = { ok: true, anon: false, name: me.nick.toLowerCase() }; toast('Account protetto'); render(); });
      return;
    }
    if (e.target.id === 'pform') { const nick = $('#pNick').value.trim().replace(/[^A-Za-z0-9_]/g, '').slice(0, 16); if (nick.length < 3) return toast('Nickname troppo corto');
      if (nick !== me.nick) { if (wallet.oc < 200) return toast('Cambiare nickname costa 200 OC'); if (!S.nickOk || S.nickOk !== nick) { S.nickOk = nick; return toast('Cambiare nickname costa 200 OC: premi di nuovo Salva per confermare'); } S.nickOk = null; ledger('Cambio nickname', -200); }
      if (S.acc && !S.acc.anon && nick.toLowerCase() !== S.acc.name && window.OP_AUTH) { window.OP_AUTH.rename(nick).then((r) => { if (!r.ok) return toast(r.err === 'preso' ? 'Nickname già preso' : 'Non riesco a cambiare il nickname'); S.acc.name = nick.toLowerCase(); me.nick = nick; me.bio = $('#pBio').value.slice(0, 200); saveMe(); setPresence(); toast('Profilo aggiornato: ora entri con ' + nick); render(); }); return; }
      me.nick = nick; me.bio = $('#pBio').value.slice(0, 200); saveMe(); setPresence(); toast('Profilo aggiornato'); render(); return; }
    if (e.target.id === 'cform') { const i = $('#cIn'); const t = i.value; i.value = ''; sendChat(t); }
  });
  document.addEventListener('keydown', (e) => GM.key(e));
  $('#lockup').addEventListener('click', () => { location.hash = '#home'; });
  $('#ocBtn').addEventListener('click', () => { location.hash = '#shop'; });
  $('#avTop').addEventListener('click', () => { location.hash = '#profilo'; });

  // ---------------- avvio ----------------
  function welcome() { const U = window.OP_PPUI; if (!U) return; U.intro(me.nick, me.fac, logo(me.fac, 130), () => setTimeout(showPP, 700)); }
  function showPP() { const U = window.OP_PPUI; if (!U || me.ppSeen || S.ppOpen) return; S.ppOpen = true; U.reveal(me.fac, () => { S.ppOpen = false; me.ppSeen = 1; saveMe(); }); }
  function confirmLogout() { if (S.outArm && Date.now() - S.outArm < 4000) return true; S.outArm = Date.now(); toast('Tocca di nuovo Esci per confermare'); return false; }
  // nuova versione pubblicata? ricarico da solo, così non serve un link nuovo
  async function checkVersion() {
    if (!window.OP_VER || location.protocol === 'file:') return;
    try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); const j = await r.json(); if (j.v && j.v !== window.OP_VER && !GM.busy() && !S.quiz && !S.match) { toast('Nuova versione di OUTPLAY: aggiorno…'); setTimeout(() => { location.replace(location.pathname + '?v=' + j.v + location.hash); }, 900); } } catch (e) { /* niente */ }
  }
  setInterval(checkVersion, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkVersion(); setTimeout(() => { try { setPresence(); } catch (e) { /* niente */ } }, 800); } });
  async function boot() {
    me = Object.assign(newMe(), LS.get('me') || {});
    wallet = Object.assign(newWallet(), LS.get('wallet') || {});
    uid = LS.get('uid') || ('local-' + Math.random().toString(36).slice(2, 10)); LS.set('uid', uid);
    applyTheme(me.fac || DEFAULT_FAC, me.aura);
    ready = true; route();
    const cl = window.claude;
    if (!cl?.use) return;
    const timeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
    try { user = await timeout(cl.use('user'), 15000); } catch (e) { user = null; }
    try { db = await timeout(cl.use('db'), 15000); } catch (e) { db = null; }
    if (user && db) {
      try {
        uid = await user.id();
        const [ps, ss] = await Promise.all([db.doc('players/' + uid).get(), db.doc('data/users/' + uid + '/state').get()]);
        if (ps.exists) { const d = ps.data(); me = Object.assign(newMe(), me, { nick: d.nick, fac: d.fac, forza: d.forza, games: Object.assign(newMe().games, d.games), av: d.av || me.av, bio: d.bio || '', frame: d.frame || '' }); }
        if (ss.exists) { const d = ss.data(); Object.assign(me, { ppSeen: d.pps || me.ppSeen || 0, born: d.born || me.born, qr: d.qr || {}, seen: d.seen || {}, aura: d.aura || 'soft', facCh: d.facCh || 0 }); if (d.wallet) wallet = Object.assign(newWallet(), d.wallet); }
        else if (me.nick) saveMe();
        const played = me.games.tris.w + me.games.tris.l + (me.games.tris.d || 0) + me.games.quiz.w + me.games.quiz.l;
        if (!played && me.forza === 100) { me.forza = 99; if (me.nick) saveMe(); }
        applyTheme(me.fac || DEFAULT_FAC, me.aura); render();
        if (me.nick && me.fac && !me.ppSeen) setTimeout(showPP, 1200);
      } catch (e) { db = null; toast('Uso il salvataggio locale: online non disponibile'); }
    } else db = null;
    if (db && window.OP_AUTH) { try { S.acc = await window.OP_AUTH.state(); if (S.view === 'profilo' || !me.nick) render(); } catch (e) { S.acc = null; } }
    try { room = await timeout(cl.use('room'), 15000); } catch (e) { room = null; }
    if (room) {
      room.onPeers((ch) => { const seen = new Set(); S.peers = ch.peers.filter((p) => p.kind === 'viewer').sort((a, b) => (b.sameTab ? 1 : 0) - (a.sameTab ? 1 : 0)).filter((p) => { const k = p.isMe ? 'me' : (p.by || p.presence?.uid || p.peer); if (seen.has(k)) return false; seen.add(k); return true; }); tryPair(); tryPairQuiz(); GM.peers(); if (['home', 'gioca', 'tris', 'social'].includes(S.view) && !S.match) renderBg(); }, () => { room = null; });
      setPresence();
      if (S.view === 'gioca') render();
    }
  }
  boot();
}
