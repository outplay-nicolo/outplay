// OUTPLAY · account: trasforma l'utente anonimo in un account con nickname + password (nessuna email vera).
import { createClient } from 'npm:@supabase/supabase-js@2';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const DOM = '@giocatori.outplay-nicolo.github.io';
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
    const { data: { user } } = await admin.auth.getUser(jwt);
    if (!user) return out({ ok: false, err: 'sessione' }, 401);
    const b = await req.json();
    const nick = String(b.nick || '');
    if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) return out({ ok: false, err: 'nick' }, 400);
    const email = nick.toLowerCase() + DOM;
    if (b.action === 'claim') {
      if (user.email) return out({ ok: false, err: 'gia' }, 400);
      if (!/^[0-9a-f]{64}$/.test(String(b.key || ''))) return out({ ok: false, err: 'pass' }, 400);
      const { error } = await admin.auth.admin.updateUserById(user.id, { email, password: b.key, email_confirm: true });
      if (error) return out({ ok: false, err: /already|exists|registered/i.test(error.message) ? 'preso' : 'server' }, 409);
      return out({ ok: true });
    }
    if (b.action === 'rename') {
      if (!user.email) return out({ ok: true, skip: true });
      if (user.email === email) return out({ ok: true });
      const { error } = await admin.auth.admin.updateUserById(user.id, { email, email_confirm: true });
      if (error) return out({ ok: false, err: /already|exists|registered/i.test(error.message) ? 'preso' : 'server' }, 409);
      return out({ ok: true });
    }
    return out({ ok: false, err: 'azione' }, 400);
  } catch (e) {
    return out({ ok: false, err: 'server' }, 500);
  }
});
