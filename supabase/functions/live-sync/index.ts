// OUTPLAY · live-sync: prende calendario, risultati e classifica da football-data.org e li salva in docs/live/<campionato>.
// Variabile (Edge Functions → Secrets): FOOTBALL_DATA_TOKEN. SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY ci sono già.
// Chiamarla di più non fa danni: aggiorna solo i risultati.
import { createClient } from 'npm:@supabase/supabase-js@2';

const LG: Record<string, string> = { sa: 'SA', pl: 'PL', ll: 'PD', bl: 'BL1', l1: 'FL1' };
const ST: Record<string, string> = { IN_PLAY: 'LIVE', PAUSED: 'HT', FINISHED: 'FT', AWARDED: 'FT', POSTPONED: 'PST', SUSPENDED: 'PST', CANCELLED: 'PST' };
const day = (d: Date) => d.toISOString().slice(0, 10);

async function fd(path: string) {
  const r = await fetch('https://api.football-data.org/v4/' + path, { headers: { 'X-Auth-Token': (Deno.env.get('FOOTBALL_DATA_TOKEN') ?? '').trim() } });
  if (!r.ok) throw new Error(path + ' → ' + r.status + ' ' + (await r.text()).slice(0, 160));
  return r.json();
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  let lg = url.searchParams.get('lg') ?? '';
  if (!lg) { const mins = Math.floor(Date.now() / 60000); lg = Object.keys(LG)[mins % 5]; } // senza parametro: un campionato al minuto, a rotazione
  const code = LG[lg]; if (!code) return new Response('campionato sconosciuto', { status: 400 });
  const now = new Date();
  try {
    const [m, s] = await Promise.all([
      fd(`competitions/${code}/matches?dateFrom=${day(new Date(+now - 2 * 864e5))}&dateTo=${day(new Date(+now + 7 * 864e5))}`),
      fd(`competitions/${code}/standings`),
    ]);
    const name = (t: any) => t?.shortName || t?.name || '?';
    const fx = (m.matches ?? []).map((x: any) => ({
      id: 'fd' + x.id, h: name(x.homeTeam), a: name(x.awayTeam), ko: x.utcDate,
      st: ST[x.status] ?? 'NS', min: x.minute ?? 0,
      hs: x.score?.fullTime?.home ?? 0, as: x.score?.fullTime?.away ?? 0,
    }));
    const table = (s.standings ?? []).find((t: any) => t.type === 'TOTAL')?.table ?? [];
    const tb = table.map((r: any) => ({ t: name(r.team), p: r.playedGames, gf: r.goalsFor, ga: r.goalsAgainst, pts: r.points }));
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { error } = await sb.from('docs').upsert({ path: 'live/' + lg, coll: 'live', data: { at: Date.now(), full: Date.now(), src: 'football-data.org', fx, tb }, updated_at: now.toISOString() });
    if (error) throw error;
    return Response.json({ ok: true, lg, partite: fx.length, squadre: tb.length });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
});
