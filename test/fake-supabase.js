// In-memory stand-in for supabase-js, for testing the real-mode screens without a project.
// Turn it on in the browser console with localStorage.tayfa_fake = 'admin' (or 'user'), then reload.
// It answers only the queries real.js makes; it does not enforce security rules (supabase/rls-test.cjs covers those).
const me = { id: 'u-me', name: 'Ibrahim', username: 'ibrahim', uni: 'Istanbul University', is_admin: localStorage.tayfa_fake === 'admin', banned: localStorage.tayfa_fake === 'banned' };
const db = {
  notifications: [],
  profiles: [me, { id: 'u-majd', name: 'Majd', username: 'majd', uni: 'Damascus University', is_admin: false, banned: false }, { id: 'u-lin', name: 'Lin', uni: '', is_admin: false, banned: false }],
  crews: [{ id: 'c-1', name: 'Karaköy crew', invite_code: 'abc123', created_by: 'u-me' }],
  members: [{ crew_id: 'c-1', user_id: 'u-me' }, { crew_id: 'c-1', user_id: 'u-majd' }],
  messages: [{ id: 1, crew_id: 'c-1', user_id: 'u-majd', body: 'Tonight at 8?', created_at: new Date().toISOString() }],
  posts: [{ id: 1, crew_id: 'c-1', user_id: 'u-majd', caption: 'Galata at sunset', image_path: 'c-1/a.jpg', created_at: new Date().toISOString() }],
  likes: [], comments: [],
  reports: [{ id: 1, reason: 'spam', created_at: new Date().toISOString(), resolved: false, post_id: 1, reported_user: 'u-majd', reporter: 'u-lin' }],
};
let nextId = 100;
const name = (id) => db.profiles.find(p => p.id === id)?.name;
window.__fakeDb = db;

function query(table) {
  const f = { eqs: [], ins: null, op: 'select', row: null, single: false, sel: '' };
  const b = {
    select(s) { if (f.op === 'select') f.sel = s || ''; else f.ret = true; return b; },
    eq(k, v) { f.eqs.push([k, v]); return b; }, in(k, v) { f.ins = [k, v]; return b; },
    ilike(k, v) { f.like = v.replace(/%/g, '').toLowerCase(); return b; },
    order() { return b; }, limit() { return b; },
    maybeSingle() { f.single = true; return b; }, single() { f.single = true; return b; },
    insert(r) { f.op = 'insert'; f.row = r; return b; }, upsert(r) { f.op = 'upsert'; f.row = r; return b; },
    delete() { f.op = 'delete'; return b; }, update(r) { f.op = 'update'; f.row = r; return b; },
    then(ok, bad) { return Promise.resolve().then(() => run(table, f)).then(ok, bad); },
  };
  return b;
}
const match = (f) => (r) => f.eqs.every(([k, v]) => r[k] === v) && (!f.ins || f.ins[1].includes(r[f.ins[0]]));

function run(table, f) {
  const out = (data) => ({ data: f.single ? (Array.isArray(data) ? data[0] ?? null : data) : data, error: null });
  if (table === 'profiles') {
    if (f.op === 'upsert') return { data: null, error: { code: '42501', message: 'permission denied for table profiles' } };
    if (f.op === 'insert' || f.op === 'update') { Object.assign(me, f.row); return out(null); }
    let rows = db.profiles.filter(match(f));
    if (f.like) rows = rows.filter(p => p.name.toLowerCase().includes(f.like));
    return out(rows);
  }
  if (table === 'crew_members') {
    const rows = db.members.filter(match(f));
    return out(f.sel.startsWith('crews') ? rows.map(m => ({ crews: db.crews.find(c => c.id === m.crew_id) })) : rows.map(m => ({ user_id: m.user_id, profiles: { name: name(m.user_id) } })));
  }
  if (table === 'crews' && f.op === 'insert') {
    const c = { id: 'c-' + nextId++, name: f.row.name, invite_code: 'x' + nextId, created_by: me.id };
    db.crews.push(c); db.members.push({ crew_id: c.id, user_id: me.id }); return out(c);
  }
  if (table === 'messages') {
    if (f.op === 'insert') { const m = { id: nextId++, user_id: me.id, created_at: new Date().toISOString(), ...f.row }; db.messages.push(m); return out(m); }
    return out(db.messages.filter(match(f)).slice().reverse());
  }
  if (table === 'posts') {
    if (f.op === 'insert') { db.posts.unshift({ id: nextId++, user_id: me.id, created_at: new Date().toISOString(), ...f.row }); return out(null); }
    if (f.op === 'delete') { db.posts = db.posts.filter(p => !match(f)(p)); db.reports.forEach(r => { if (!db.posts.some(p => p.id === r.post_id)) r.post_id = null; }); return out(null); }
    return out(db.posts.filter(match(f)).map(p => ({ ...p, profiles: { name: name(p.user_id) }, crews: { name: db.crews.find(c => c.id === p.crew_id)?.name },
      likes: [{ count: db.likes.filter(l => l.post_id === p.id).length }], comments: [{ count: db.comments.filter(c => c.post_id === p.id).length }] })));
  }
  if (table === 'likes') {
    if (f.op === 'insert') db.likes.push({ post_id: f.row.post_id, user_id: me.id });
    if (f.op === 'delete') db.likes = db.likes.filter(l => !match(f)(l));
    return out(db.likes.filter(match(f)));
  }
  if (table === 'comments') {
    if (f.op === 'insert') { db.comments.push({ id: nextId++, user_id: me.id, ...f.row }); return out(null); }
    return out(db.comments.filter(match(f)).map(c => ({ ...c, profiles: { name: name(c.user_id) } })));
  }
  if (table === 'reports') {
    if (f.op === 'insert') { db.reports.push({ id: nextId++, resolved: false, reporter: me.id, created_at: new Date().toISOString(), post_id: null, ...f.row }); return out(null); }
    return out(db.reports.filter(match(f)).map(r => {
      const p = db.posts.find(x => x.id === r.post_id), who = db.profiles.find(x => x.id === r.reported_user);
      return { ...r, by: { name: name(r.reporter) }, who: who && { name: who.name, banned: who.banned }, posts: p ? { caption: p.caption, image_path: p.image_path } : null, messages: null };
    }));
  }
  if (table === 'blocks') return out(null);
  return { data: null, error: { message: 'fake: unknown table ' + table } };
}

const rpc = {
  app_status: () => ({ maintenance: false, signups_open: true, announcement: 'v1.1 is here', updated_at: '2026-12-14' }),
  username_available: ({ u }) => !db.profiles.some(p => p.username === u.toLowerCase()),
  login_email: ({ u, p }) => (u.toLowerCase() === me.username && p === 'secret1' ? 'me@example.com' : null),
  join_crew: ({ code }) => { const c = db.crews.find(x => x.invite_code === code); if (!c) throw 0; db.members.push({ crew_id: c.id, user_id: me.id }); return c.id; },
  admin_stats: () => ({ users: db.profiles.length, new_users: 2, crews: db.crews.length, posts: db.posts.length, messages: db.messages.length, reports: db.reports.filter(r => !r.resolved).length, banned: db.profiles.filter(p => p.banned).length }),
  admin_set_banned: ({ u, b }) => { db.profiles.find(p => p.id === u).banned = b; return null; },
  admin_resolve_report: ({ r }) => { db.reports.find(x => x.id === r).resolved = true; return null; },
};

export function createClient() {
  const session = { user: { id: me.id, email: 'me@example.com' } };
  return {
    auth: {
      getSession: async () => ({ data: { session: sessionStorage.tayfa_fake_out ? null : session } }),
      onAuthStateChange: () => {}, signInWithOtp: async () => ({ error: null }),
      // password for the fake account is secret1
      signInWithPassword: async ({ email, password }) => email === 'me@example.com' && password === 'secret1' ? (delete sessionStorage.tayfa_fake_out, { data: { session }, error: null }) : { data: {}, error: { message: 'Invalid login credentials' } },
      signUp: async ({ email, options }) => { if (email === 'me@example.com') return { data: {}, error: { message: 'User already registered' } }; Object.assign(me, { name: options.data.name, username: options.data.username }); delete sessionStorage.tayfa_fake_out; return { data: { session }, error: null }; },
      resetPasswordForEmail: async () => ({ error: null }), updateUser: async () => ({ error: null }),
      verifyOtp: async ({ token }) => token === '123456' ? (delete sessionStorage.tayfa_fake_out, { data: { session }, error: null }) : { data: {}, error: { message: 'bad' } },
      signOut: async () => { sessionStorage.tayfa_fake_out = '1'; },
    },
    from: query,
    rpc: async (fn, args) => { try { return { data: rpc[fn](args), error: null }; } catch { return { data: null, error: { message: 'fake rpc error' } }; } },
    storage: { from: () => ({
      createSignedUrls: async (paths) => ({ data: paths.map(path => ({ path, signedUrl: 'icons/icon-512.png' })) }),
      upload: async () => ({ error: null }), remove: async () => ({ error: null }),
    }) },
    channel: () => { const c = { on: () => c, subscribe: () => c }; return c; },
    removeChannel: () => {},
  };
}
