// OUTPLAY · sim: estrazioni della roulette (ogni minuto) e corse dei cavalli (ogni 10 minuti), generate qui sul server.
// Il browser non può truccarle: le scrive solo questa funzione, con numeri casuali sicuri.
import { createClient } from 'npm:@supabase/supabase-js@2';

// --- carta delle corse: identica a sim_card.js dell'app ---
const NAMES = ['Fulmine Nero', 'Vento del Sud', 'Re di Coppe', 'Lampo Rosso', 'Stella Polare', 'Bufera', 'Ombra Lunga', 'Gran Sasso', 'Notte Fonda', 'Sette Bello', 'Vesuvio', 'Lama d\u2019Oro', 'Fiume Blu', 'Tempesta', 'Duca Bianco', 'Brigante', 'Corsaro', 'Zefiro', 'Saetta', 'Mistral', 'Orgoglio', 'Barone', 'Cometa', 'Diavolo Rosso', 'Granito', 'Falco Pellegrino', 'Trottola', 'Polvere di Stelle', 'Uragano', 'Mezzanotte', 'Pietra Viva', 'Gigante Buono'];
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ratings(race: number) {
  const r = rng(race * 7919 + 13), pool = NAMES.slice(), out: number[] = [];
  for (let i = 0; i < 8; i++) { pool.splice(Math.floor(r() * pool.length), 1); const rating = Math.round(70 + r() * 25); for (let k = 0; k < 5; k++) { const x = r(); if (!(x < (rating - 60) / 60) && x < 0.55) r(); else if (!(x < (rating - 60) / 60)) r(); } r(); out.push(rating); }
  return out;
}
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

Deno.serve(async () => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const now = Date.now(), minute = Math.floor(now / 60000), out: Record<string, unknown> = {};
  // roulette: un'estrazione per minuto
  const { data: rd } = await sb.from('docs').select('data').eq('path', 'sim/roulette').maybeSingle();
  const prev = (rd?.data ?? { round: 0, hist: [] }) as { round: number; hist: number[] };
  if (prev.round < minute) {
    const n = Math.floor(rnd() * 37);
    const hist = [n].concat(prev.hist ?? []).slice(0, 24);
    await sb.from('docs').upsert({ path: 'sim/roulette', coll: 'sim', data: { round: minute, n, at: now, hist }, updated_at: new Date().toISOString() });
    out.roulette = { round: minute, n };
  }
  // cavalli: una corsa ogni 10 minuti
  const race = Math.floor(minute / 10);
  const { data: hd } = await sb.from('docs').select('data').eq('path', 'sim/horses').maybeSingle();
  const hp = (hd?.data ?? { race: 0, hist: [] }) as { race: number; hist: unknown[] };
  if (hp.race < race) {
    const rt = ratings(race);
    const perf = rt.map((x, i) => ({ i, v: x + gauss() * 7 }));
    perf.sort((a, b) => b.v - a.v);
    const best = perf[0].v;
    const times = perf.map((p, k) => Math.round((36 + (best - p.v) * 0.09 + k * 0.05) * 100) / 100);
    const order = perf.map((p) => p.i);
    const hist = [{ race, order: order.slice(0, 3) }].concat((hp.hist ?? []) as never[]).slice(0, 12);
    await sb.from('docs').upsert({ path: 'sim/horses', coll: 'sim', data: { race, order, times, at: now, hist }, updated_at: new Date().toISOString() });
    out.horses = { race, order };
  }
  return Response.json({ ok: true, ...out });
});
