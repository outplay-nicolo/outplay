// OUTPLAY · piattaforma: stessi servizi che l'app usava dentro claude.ai (db, user, room), ma su Supabase.
// L'app chiama window.claude.use('db' | 'user' | 'room') e non sa su cosa gira.
(() => {
  const cfg = window.OP_CONFIG || {};
  let sb = null, uid = null, boot = null, lobby = null;
  const TAB = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)).replace(/-/g, '').slice(0, 16);

  function init() {
    if (boot) return boot;
    boot = (async () => {
      if (!window.supabase || !cfg.url || !cfg.anonKey) return null;
      sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
      let { data: { session } } = await sb.auth.getSession();
      if (session) {
        // profilo cancellato dal server: riparto pulito
        const { data: gu, error: ge } = await sb.auth.getUser();
        if (ge && (ge.status === 403 || ge.status === 404) && /does not exist|not found/i.test(ge.message || '')) {
          await sb.auth.signOut().catch(() => {}); ['op_me', 'op_wallet', 'op_uid'].forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* niente */ } }); session = null;
          setTimeout(() => location.reload(), 50); return null;
        }
      }
      if (!session) { const r = await sb.auth.signInAnonymously(); if (r.error) throw r.error; session = r.data.session; }
      uid = session?.user?.id || null;
      return uid ? sb : null;
    })().catch((e) => { console.warn('OUTPLAY: piattaforma non disponibile', e); return null; });
    return boot;
  }

  // ---------- db: documenti con percorso, come prima ----------
  const collOf = (p) => p.split('/').slice(0, -1).join('/');
  const snap = (path, row) => ({ id: path.split('/').pop(), exists: !!row, data: () => (row ? row.data : undefined), metadata: { fromCache: false } });
  const chName = (p) => p + ':' + Math.random().toString(36).slice(2, 8);
  function doc(path) {
    const api = {
      async get() { const { data, error } = await sb.from('docs').select('data').eq('path', path).maybeSingle(); if (error) throw error; return snap(path, data); },
      async set(v) { const { error } = await sb.from('docs').upsert({ path, coll: collOf(path), data: v, updated_at: new Date().toISOString() }); if (error) throw error; },
      async delete() { const { error } = await sb.from('docs').delete().eq('path', path); if (error) throw error; },
      onSnapshot(cb, err) {
        let live = true;
        api.get().then((s) => live && cb(s)).catch((e) => err && err(e));
        const ch = sb.channel(chName('d:' + path)).on('postgres_changes', { event: '*', schema: 'public', table: 'docs', filter: 'path=eq.' + path }, (p) => { if (live) cb(snap(path, p.eventType === 'DELETE' ? null : p.new)); }).subscribe();
        return () => { live = false; sb.removeChannel(ch); };
      },
    };
    return api;
  }
  function collection(c) {
    const q = { ord: null, lim: null };
    const run = async () => {
      let r = sb.from('docs').select('path,data').eq('coll', c);
      if (q.ord) r = r.order('data->' + q.ord.f, { ascending: q.ord.dir !== 'desc', nullsFirst: false });
      if (q.lim) r = r.limit(q.lim);
      const { data, error } = await r; if (error) throw error;
      return { docs: (data || []).map((row) => snap(row.path, row)), size: (data || []).length, empty: !(data || []).length, metadata: { fromCache: false } };
    };
    const api = {
      orderBy(f, dir) { q.ord = { f, dir }; return api; },
      limit(n) { q.lim = n; return api; },
      get: run,
      onSnapshot(cb, err) {
        let live = true, t = 0;
        const again = () => run().then((s) => live && cb(s)).catch((e) => err && err(e));
        again();
        const ch = sb.channel(chName('c:' + c)).on('postgres_changes', { event: '*', schema: 'public', table: 'docs', filter: 'coll=eq.' + c }, () => { clearTimeout(t); t = setTimeout(again, 150); }).subscribe();
        return () => { live = false; sb.removeChannel(ch); };
      },
    };
    return api;
  }

  // ---------- room: chi è online adesso, messaggi in tempo reale ----------
  function makeRoom(name) {
    const ch = sb.channel('room:' + name, { config: { presence: { key: TAB }, broadcast: { self: false } } });
    let state = {}, prev = new Map(), peersH = [], topics = {};
    const list = () => { const out = [], ps = ch.presenceState(); for (const k in ps) { const m = (ps[k] && ps[k][0]) || {}; out.push({ peer: k, by: m.u, isMe: m.u === uid, sameTab: k === TAB, kind: 'viewer', guest: false, presence: m.p || {}, updatedAt: m.t || 0 }); } return out; };
    ch.on('presence', { event: 'sync' }, () => {
      const now = list(), nm = new Map(now.map((p) => [p.peer, p]));
      const ev = { peers: now, joined: now.filter((p) => !prev.has(p.peer)), left: [...prev.values()].filter((p) => !nm.has(p.peer)), updated: now.filter((p) => prev.has(p.peer)) };
      prev = nm; peersH.slice().forEach((h) => { try { h(ev); } catch (e) { console.error(e); } });
    });
    ch.on('broadcast', { event: '*' }, ({ event, payload }) => {
      const p = payload || {};
      (topics[event] || []).slice().forEach((h) => { try { h({ topic: event, data: p.d, peer: p.k, by: p.u, isMe: p.u === uid, sameTab: false, kind: 'viewer' }); } catch (e) { console.error(e); } });
    });
    const ready = new Promise((res, rej) => ch.subscribe((st) => { if (st === 'SUBSCRIBED') { ch.track({ u: uid, p: state, t: Date.now() }); res(); } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') rej(new Error(st)); }));
    return {
      name,
      async presence(patch) { state = Object.assign({}, state, patch); await ready; await ch.track({ u: uid, p: state, t: Date.now() }); },
      peers: () => [...prev.values()],
      onPeers(h, onErr) { peersH.push(h); ready.catch((e) => onErr && onErr(e)); if (prev.size) setTimeout(() => h({ peers: [...prev.values()], joined: [...prev.values()], left: [], updated: [] }), 0); return () => { peersH = peersH.filter((x) => x !== h); }; },
      on(t, h) { (topics[t] = topics[t] || []).push(h); return () => { topics[t] = topics[t].filter((x) => x !== h); }; },
      async emit(t, d) { await ready; const r = await ch.send({ type: 'broadcast', event: t, payload: { d, k: TAB, u: uid } }); if (r !== 'ok') throw new Error('emit ' + r); },
      async join(n) { const r = makeRoom(n); await r._ready; return r; },
      async leave() { await sb.removeChannel(ch); },
      _ready: ready,
    };
  }


  // ---------- account: nickname + password, niente email ----------
  const DOM = '@giocatori.outplay-nicolo.github.io';
  async function keyOf(pass) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('outplay|' + pass)); return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join(''); }
  async function callAcc(body) {
    const { data, error } = await sb.functions.invoke('account', { body });
    if (!error) return data || { ok: true };
    let j = null; try { j = await error.context.json(); } catch (e) { /* niente */ }
    return { ok: false, err: (j && j.err) || 'rete' };
  }
  window.OP_AUTH = {
    async state() { const ok = await init(); if (!ok) return { ok: false }; const { data: { session } } = await sb.auth.getSession(); const u = session && session.user; return { ok: true, anon: !u || u.is_anonymous || !u.email, name: u && u.email ? u.email.split('@')[0] : '' }; },
    async claim(nick, pass) { await init(); return callAcc({ action: 'claim', nick, key: await keyOf(pass) }); },
    async rename(nick) { await init(); return callAcc({ action: 'rename', nick }); },
    async login(nick, pass) {
      await init();
      const r = await sb.auth.signInWithPassword({ email: nick.toLowerCase() + DOM, password: await keyOf(pass) });
      return r.error ? { ok: false, err: 'credenziali' } : { ok: true };
    },
    async logout() { await init(); await sb.auth.signOut(); },
  };

  // ---------- ingresso unico, come su claude.ai ----------
  window.claude = {
    async use(name) {
      const ok = await init(); if (!ok) return null;
      if (name === 'db') return { doc, collection };
      if (name === 'user') return { id: async () => uid };
      if (name === 'room') { if (!lobby) { lobby = makeRoom('lobby'); try { await lobby._ready; } catch (e) { lobby = null; return null; } } return lobby; }
      return null; // sample e altri servizi di claude.ai non esistono qui
    },
  };
})();
