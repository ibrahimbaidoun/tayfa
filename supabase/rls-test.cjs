// Checks the security rules in schema.sql against a plain local Postgres.
// It stubs the parts Supabase provides (auth.uid, roles, storage, realtime), loads the schema,
// then acts as different people and asserts what each one can and cannot do.
// Run: PGPORT=55433 node supabase/rls-test.cjs   (needs the "pg" package on NODE_PATH and an empty database)
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const STUB = `
do $$ begin create role anon nologin; create role authenticated nologin; exception when duplicate_object then null; end $$;
create schema auth;
create table auth.users (id uuid primary key, email text, encrypted_password text, raw_user_meta_data jsonb not null default '{}', last_sign_in_at timestamptz);
create schema if not exists extensions;
create extension if not exists pgcrypto schema extensions;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner_id text);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
create publication supabase_realtime;
create schema realtime;
create table realtime.messages (id serial primary key, topic text, payload jsonb);
alter table realtime.messages enable row level security;
create table realtime.cur (topic text);
insert into realtime.cur values ('');
create function realtime.topic() returns text language sql stable security definer as $$ select topic from realtime.cur $$;
grant usage on schema realtime to anon, authenticated;
grant select, insert on realtime.messages to authenticated;
grant usage on sequence realtime.messages_id_seq to authenticated;
grant usage on schema public, auth, storage to anon, authenticated;
grant select, insert, delete on storage.objects to authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
`;

const ids = { admin: 'a0000000-0000-4000-8000-000000000001', bob: 'b0000000-0000-4000-8000-000000000002',
  carol: 'c0000000-0000-4000-8000-000000000003', dan: 'd0000000-0000-4000-8000-000000000004' };

(async () => {
  const db = new Client();
  await db.connect();
  await db.query(STUB);
  await db.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

  // Run SQL as one signed-in person, inside a transaction that is rolled back on error.
  const as = async (who, sql, params = []) => {
    await db.query('begin');
    try {
      await db.query('set local role authenticated');
      await db.query(`select set_config('request.jwt.claim.sub', $1, true)`, [ids[who]]);
      const r = await db.query(sql, params);
      await db.query('commit');
      return r.rows;
    } catch (e) { await db.query('rollback'); throw e; }
  };
  const denied = async (who, sql, params) => {
    let err = null;
    try { await as(who, sql, params); } catch (e) { err = e; }
    assert(err, `expected "${sql}" as ${who} to be refused`);
  };
  let n = 0; const ok = (msg) => console.log(`ok ${++n} ${msg}`);

  for (const [who, id] of Object.entries(ids)) {
    await db.query('insert into auth.users values ($1, $2)', [id, who + '@example.com']);
    await as(who, 'insert into profiles (id, name) values ($1, $2)', [id, who]);
  }
  await db.query(`update profiles set is_admin = true where id = (select id from auth.users where email = 'admin@example.com')`);
  ok('everyone signs up; the README command makes the admin');

  await denied('bob', 'update profiles set is_admin = true where id = auth.uid()');
  await denied('bob', 'update profiles set banned = false where id = auth.uid()');
  await denied('bob', `insert into profiles (id, name, is_admin) values (gen_random_uuid(), 'x', true)`);
  await as('bob', `update profiles set name = 'Bobby' where id = auth.uid()`);
  ok('people edit their name but cannot make themselves admin or unban themselves');

  const [crew] = await as('bob', `insert into crews (name) values ('Bob crew') returning id, invite_code`);
  assert.equal((await as('bob', 'select role from crew_members where crew_id = $1', [crew.id]))[0].role, 'owner');
  assert.equal((await as('carol', 'select * from crews')).length, 0);
  await denied('carol', `insert into messages (crew_id, body) values ($1, 'hi')`, [crew.id]);
  await denied('carol', `insert into crew_members (crew_id, user_id) values ($1, auth.uid())`, [crew.id]);
  ok('the creator owns the crew; outsiders cannot see it, write in it or add themselves');

  await denied('carol', `select join_crew('wrongcode')`);
  await as('carol', 'select join_crew($1)', [crew.invite_code.toUpperCase() + ' ']);
  await as('dan', 'select join_crew($1)', [crew.invite_code]);
  assert.equal((await as('carol', 'select * from crews')).length, 1);
  await as('carol', `insert into messages (crew_id, body) values ($1, 'hello')`, [crew.id]);
  assert.equal((await as('bob', 'select * from messages')).length, 1);
  ok('joining works with the invite code only; members chat');

  const [post] = await as('carol', `insert into posts (crew_id, image_path) values ($1, $2) returning id, image_path`, [crew.id, crew.id + '/p.jpg']);
  await as('carol', `insert into storage.objects (bucket_id, name, owner_id) values ('photos', $1, auth.uid()::text)`, [post.image_path]);
  await denied('carol', `insert into storage.objects (bucket_id, name, owner_id) values ('photos', gen_random_uuid() || '/x.jpg', auth.uid()::text)`);
  assert.equal((await as('bob', `select * from storage.objects`)).length, 1);
  assert.equal((await as('admin', `select * from storage.objects`)).length, 1);
  await as('bob', 'insert into likes (post_id) values ($1)', [post.id]);
  await as('bob', `insert into comments (post_id, body) values ($1, 'nice')`, [post.id]);
  ok('photos go only into crews you belong to and only members and admins see them');

  await as('bob', 'insert into reports (post_id, reported_user, reason) values ($1, $2, $3)', [post.id, ids.carol, 'spam']);
  assert.equal((await as('bob', 'select * from reports')).length, 0);
  await as('bob', 'insert into blocks (blocked) values ($1)', [ids.carol]);
  assert.equal((await as('bob', 'select * from posts')).length, 0);
  assert.equal((await as('bob', 'select * from messages')).length, 0);
  ok('reporting works and reports stay private; blocking hides that person\'s posts and messages');

  await denied('bob', 'select admin_stats()');
  await denied('bob', 'select admin_set_banned($1, true)', [ids.dan]);
  await denied('bob', 'select admin_resolve_report(1)');
  const [{ admin_stats: stats }] = await as('admin', 'select admin_stats()');
  assert.deepEqual([stats.users, stats.crews, stats.posts, stats.reports], [4, 1, 1, 1]);
  assert.equal((await as('admin', 'select * from reports')).length, 1);
  assert.equal((await as('admin', 'select * from messages')).length, 1);
  ok('only the admin sees stats, reports and every crew\'s content');

  await as('admin', 'select admin_set_banned($1, true)', [ids.dan]);
  await denied('admin', 'select admin_set_banned($1, true)', [ids.admin]);
  await denied('dan', `insert into messages (crew_id, body) values ($1, 'spam')`, [crew.id]);
  await denied('dan', `insert into posts (crew_id, image_path) values ($1, $2)`, [crew.id, crew.id + '/d.jpg']);
  await denied('dan', `insert into crews (name) values ('x')`);
  await as('admin', 'select admin_set_banned($1, false)', [ids.dan]);
  await as('dan', `insert into messages (crew_id, body) values ($1, 'back')`, [crew.id]);
  ok('a banned person cannot post, chat or create crews until unbanned; the admin cannot ban themselves');

  await as('admin', 'delete from posts where id = $1', [post.id]);
  await as('admin', `delete from storage.objects where name = $1`, [post.image_path]);
  await as('admin', 'select admin_resolve_report(r.id) from reports r');
  const [{ admin_stats: after }] = await as('admin', 'select admin_stats()');
  assert.deepEqual([after.posts, after.reports], [0, 0]);
  await as('bob', 'delete from messages');
  assert.equal((await as('carol', 'select * from messages')).length, 2);
  ok('the admin removes a reported post and resolves the report; others cannot delete what is not theirs');

  // usernames and password login
  const eve = 'e0000000-0000-4000-8000-000000000005';
  await db.query(`insert into auth.users values ($1, 'eve@example.com', extensions.crypt('secret123', extensions.gen_salt('bf')), $2)`,
    [eve, { name: 'Eve', username: 'Eve.K', uni: 'Damascus University', major: 'cs', year: '2' }]);
  ids.eve = eve;
  const [p] = await as('eve', 'select name, username, uni, year from profiles where id = auth.uid()');
  assert.deepEqual(p, { name: 'Eve', username: 'eve.k', uni: 'Damascus University', year: 2 });
  let dup = null;
  try { await db.query(`insert into auth.users (id, email, raw_user_meta_data) values (gen_random_uuid(), 'x@example.com', '{"name":"X","username":"eve.k"}')`); } catch (e) { dup = e; }
  assert(dup, 'a taken username must refuse the sign-up');
  ok('signing up creates the profile from name and username; a taken username is refused');

  const anon = async (sql, params) => { await db.query('begin'); try { await db.query('set local role anon'); const r = await db.query(sql, params); await db.query('commit'); return r.rows; } catch (e) { await db.query('rollback'); throw e; } };
  assert.equal((await anon('select username_available($1) v', ['EVE.K']))[0].v, false);
  assert.equal((await anon('select username_available($1) v', ['new.name']))[0].v, true);
  assert.equal((await anon('select login_email($1, $2) e', ['Eve.K', 'secret123']))[0].e, 'eve@example.com');
  assert.equal((await anon('select login_email($1, $2) e', ['eve.k', 'wrong']))[0].e, null);
  assert.equal((await anon('select login_email($1, $2) e', ['nobody', 'secret123']))[0].e, null);
  ok('username login returns the email only with the right password');

  for (let i = 0; i < 4; i++) await anon('select login_email($1, $2) e', ['eve.k', 'guess' + i]); // plus the wrong one above = 5
  let locked = null;
  try { await anon('select login_email($1, $2) e', ['eve.k', 'secret123']); } catch (e) { locked = e; }
  assert(locked && /too many/.test(locked.message), 'five wrong passwords lock the username');
  assert.equal((await as('bob', 'select * from login_attempts')).length, 0);
  ok('five wrong passwords lock that username; nobody can read the attempt log');

  await as('bob', `update profiles set username = 'bob.b' where id = auth.uid()`);
  await as('bob', `update profiles set username = 'hacked' where id = $1`, [eve]);
  assert.equal((await as('eve', 'select username from profiles where id = auth.uid()'))[0].username, 'eve.k');
  await denied('bob', `update profiles set username = 'eve.k' where id = auth.uid()`);
  await denied('bob', `update profiles set username = 'Bad Name' where id = auth.uid()`);
  ok('people change only their own username, to a free one in the allowed format');

  // notifications
  await db.query('delete from notifications');
  const [dp] = await as('dan', 'insert into posts (crew_id, image_path) values ($1, $2) returning id', [crew.id, crew.id + '/n.jpg']);
  await as('bob', 'insert into likes (post_id) values ($1)', [dp.id]);
  await as('bob', `insert into comments (post_id, body) values ($1, 'wow')`, [dp.id]);
  await as('dan', 'insert into likes (post_id) values ($1)', [dp.id]);
  const dn = await as('dan', 'select kind, actor from notifications order by id');
  assert.deepEqual(dn.map(x => x.kind), ['like', 'comment']);
  assert.equal(dn[0].actor, ids.bob);
  ok('liking or commenting on a post notifies its owner, but not for your own likes');

  await as('carol', `insert into messages (crew_id, body) values ($1, 'one')`, [crew.id]);
  await as('carol', `insert into messages (crew_id, body) values ($1, 'two')`, [crew.id]);
  assert.equal((await as('bob', `select * from notifications where kind = 'message'`)).length, 0);
  const [dm] = await as('dan', `select n from notifications where kind = 'message'`);
  assert.equal(dm.n, 2);
  ok('chat messages collapse into one notification per crew with a count; someone you blocked cannot notify you');

  await as('dan', `update notifications set read = true where kind = 'message'`);
  await denied('dan', `update notifications set kind = 'join'`);
  await denied('bob', `insert into notifications (user_id, actor, kind) values ($1, $1, 'like')`, [ids.dan]);
  await denied('bob', 'select notify($1, $2, null, null)', [ids.dan, 'like']);
  await as('bob', 'delete from notifications');
  assert.equal((await as('dan', 'select * from notifications')).length, 3);
  await as('carol', `insert into messages (crew_id, body) values ($1, 'three')`, [crew.id]);
  assert.equal((await as('dan', `select * from notifications where kind = 'message' and not read`)).length, 1);
  ok('people see, mark read and delete only their own notifications and cannot fake one');

  const [crow] = await db.query('select invite_code from crews where id = $1', [crew.id]).then(r => r.rows);
  await as('eve', 'select join_crew($1)', [crow.invite_code]);
  assert.equal((await as('dan', `select * from notifications where kind = 'join'`)).length, 1);
  assert.equal((await as('eve', 'select * from notifications')).length, 0);
  ok('joining a crew notifies the people already in it');

  const topic = async (tp) => db.query('update realtime.cur set topic = $1', [tp]);
  await topic('crew:' + crew.id + ':game');
  await as('dan', `insert into realtime.messages (topic, payload) values ('x', '{}')`);
  assert.equal((await as('dan', 'select * from realtime.messages')).length, 1);
  const [other] = await as('admin', `insert into crews (name) values ('Other') returning id`);
  await topic('crew:' + other.id + ':room');
  await denied('dan', `insert into realtime.messages (topic, payload) values ('x', '{}')`);
  assert.equal((await as('dan', 'select * from realtime.messages')).length, 0);
  await topic('anything-else');
  await denied('dan', `insert into realtime.messages (topic, payload) values ('x', '{}')`);
  ok('live game and voice channels are open only to members of that crew');

  // owner dashboard
  const anonQ = async (sql, params) => { await db.query('begin'); try { await db.query('set local role anon'); const r = await db.query(sql, params); await db.query('commit'); return r.rows; } catch (e) { await db.query('rollback'); throw e; } };
  const [{ app_status: st0 }] = await anonQ('select app_status()');
  assert.deepEqual([st0.maintenance, st0.signups_open], [false, true]);
  await db.query('update app_settings set owner = $1', [ids.admin]);
  for (const q of ['select admin_users()', 'select admin_series(7)', "select admin_announce('hi')", 'select admin_update_settings(true, true, null)', 'select admin_delete_post(1)', 'select admin_set_admin($1, true)'.replace('$1', "'" + ids.carol + "'")]) await denied('carol', q);
  assert.equal((await as('carol', 'select * from app_settings')).length, 0);
  ok('everyone can read the app status; only admins reach the dashboard functions');

  await as('admin', 'select admin_set_admin($1, true)', [ids.bob]);
  assert.equal((await as('bob', 'select * from admin_users()')).find(u => u.id === ids.carol).email, 'carol@example.com');
  await denied('bob', 'select admin_set_admin($1, true)', [ids.carol]);
  await denied('bob', 'select admin_update_settings(true, true, null)');
  await denied('bob', 'select admin_set_banned($1, true)', [ids.admin]);
  await denied('admin', 'select admin_set_admin($1, false)', [ids.admin]);
  ok('the owner names admins; admins see emails but cannot change roles, settings or ban the owner');

  await as('admin', `select admin_update_settings(true, false, ' Big news ')`);
  const [{ app_status: st1 }] = await anonQ('select app_status()');
  assert.deepEqual([st1.maintenance, st1.signups_open, st1.announcement], [true, false, 'Big news']);
  let closed = null;
  try { await db.query(`insert into auth.users (id, email) values (gen_random_uuid(), 'late@example.com')`); } catch (e) { closed = e; }
  assert(closed && /signups closed/.test(closed.message));
  await as('admin', 'select admin_update_settings(false, true, null)');
  ok('the owner can switch maintenance, close sign-ups (new accounts are refused) and set an announcement');

  const [{ admin_announce: sent }] = await as('bob', `select admin_announce('Welcome to v1')`);
  const total = (await db.query('select count(*)::int c from profiles where not banned')).rows[0].c;
  assert.equal(sent, total - 1);
  assert.equal((await as('carol', `select body from notifications where kind = 'announce'`))[0].body, 'Welcome to v1');
  ok('an announcement reaches every person who is not banned');

  const [cp] = await as('carol', 'insert into posts (crew_id, image_path) values ($1, $2) returning id', [crew.id, crew.id + '/z.jpg']);
  const [{ admin_delete_post: gone }] = await as('bob', 'select admin_delete_post($1)', [cp.id]);
  assert.equal(gone, crew.id + '/z.jpg');
  const [{ admin_delete_crew: paths }] = await as('admin', 'select admin_delete_crew($1)', [crew.id]);
  assert(Array.isArray(paths));
  assert.equal((await db.query('select count(*)::int c from crews where id = $1', [crew.id])).rows[0].c, 0);
  const log = (await as('bob', 'select action from admin_log order by id')).map(x => x.action);
  for (const a of ['make_admin', 'settings', 'announce', 'delete_post', 'delete_crew']) assert(log.includes(a), 'missing log ' + a);
  await denied('bob', `insert into admin_log (action) values ('fake')`);
  await denied('bob', 'delete from admin_log');
  assert.equal((await as('admin', 'select * from admin_log')).length, log.length);
  assert.equal((await as('carol', 'select * from admin_log')).length, 0);
  ok('deleting posts and crews returns their photos to clean up; every action lands in a log nobody can edit');

  const series = await as('admin', 'select * from admin_series(7)');
  assert.equal(series.length, 7);
  ok('the dashboard gets a day-by-day series for its charts');

  console.log(`\nall ${n} checks passed`);
  await db.end();
})().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
