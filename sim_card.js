// OUTPLAY · carta delle corse: stessi cavalli per tutti, calcolata dal numero della corsa (uguale su server e app)
(function (root) {
  const NAMES = ['Fulmine Nero', 'Vento del Sud', 'Re di Coppe', 'Lampo Rosso', 'Stella Polare', 'Bufera', 'Ombra Lunga', 'Gran Sasso', 'Notte Fonda', 'Sette Bello', 'Vesuvio', 'Lama d\u2019Oro', 'Fiume Blu', 'Tempesta', 'Duca Bianco', 'Brigante', 'Corsaro', 'Zefiro', 'Saetta', 'Mistral', 'Orgoglio', 'Barone', 'Cometa', 'Diavolo Rosso', 'Granito', 'Falco Pellegrino', 'Trottola', 'Polvere di Stelle', 'Uragano', 'Mezzanotte', 'Pietra Viva', 'Gigante Buono'];
  const SILKS = [['#C8333A', '#F4F1E8'], ['#2B4C9B', '#F3CE3A'], ['#2E7D4F', '#F4F1E8'], ['#141414', '#E8E2D0'], ['#6A3FA0', '#F3CE3A'], ['#E07A1F', '#141414'], ['#F4F1E8', '#C8333A'], ['#1F8A8A', '#F4F1E8']];
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function card(race) {
    const r = rng(race * 7919 + 13), pool = NAMES.slice(), horses = [];
    for (let i = 0; i < 8; i++) {
      const name = pool.splice(Math.floor(r() * pool.length), 1)[0];
      const rating = Math.round(70 + r() * 25);
      const form = Array.from({ length: 5 }, () => { const x = r(); return x < (rating - 60) / 60 ? '1' : x < 0.55 ? String(2 + Math.floor(r() * 3)) : String(5 + Math.floor(r() * 4)); }).join('');
      horses.push({ i, name, rating, form, silk: SILKS[i], jockey: ['L. Conti', 'M. Ferri', 'A. Galli', 'S. Rinaldi', 'G. Bassi', 'D. Moretti', 'F. Testa', 'R. Fontana'][Math.floor(r() * 8)] });
    }
    // probabilità di vittoria da rating (softmax), quote con margine
    const ex = horses.map((h) => Math.exp((h.rating - 80) / 6)), tot = ex.reduce((a, b) => a + b, 0);
    horses.forEach((h, k) => { h.p = ex[k] / tot; h.odd = Math.max(1.3, Math.round(100 / (h.p * 1.12)) / 100); h.place = Math.max(1.05, Math.round(100 / (Math.min(0.95, h.p * 2.6) * 1.12)) / 100); });
    return horses;
  }
  root.OP_SIM = { card, rng, NAMES };
})(typeof window !== 'undefined' ? window : globalThis);
