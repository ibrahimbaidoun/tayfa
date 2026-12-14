-- Tayfa database: run once in Supabase → SQL Editor → New query → Run.
-- Every table has row level security: people only see crews they belong to,
-- and only the chat, posts, likes and comments inside those crews.


-- People ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  uni text check (char_length(uni) <= 80),
  major text check (char_length(major) <= 20),
  year int check (year between 1 and 8),
  is_admin boolean not null default false,
  banned boolean not null default false,
  created_at timestamptz not null default now()
);

-- Crews ----------------------------------------------------------------
create table public.crews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  invite_code text not null unique default substr(md5(gen_random_uuid()::text), 1, 10),
  created_by uuid not null default auth.uid() references public.profiles on delete cascade,
  created_at timestamptz not null default now()
);

create table public.crew_members (
  crew_id uuid not null references public.crews on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (crew_id, user_id)
);
create index on public.crew_members (user_id);

-- Chat, posts, likes, comments -----------------------------------------
create table public.messages (
  id bigint generated always as identity primary key,
  crew_id uuid not null references public.crews on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index on public.messages (crew_id, created_at desc);

create table public.posts (
  id bigint generated always as identity primary key,
  crew_id uuid not null references public.crews on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  caption text check (char_length(caption) <= 500),
  image_path text not null check (char_length(image_path) <= 200),
  created_at timestamptz not null default now()
);
create index on public.posts (crew_id, created_at desc);

create table public.likes (
  post_id bigint not null references public.posts on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  primary key (post_id, user_id)
);

create table public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index on public.comments (post_id, created_at);

-- Safety ---------------------------------------------------------------
create table public.blocks (
  blocker uuid not null default auth.uid() references public.profiles on delete cascade,
  blocked uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);

create table public.reports (
  id bigint generated always as identity primary key,
  reporter uuid not null default auth.uid() references public.profiles on delete cascade,
  post_id bigint references public.posts on delete set null,
  message_id bigint references public.messages on delete set null,
  reported_user uuid references public.profiles on delete set null,
  reason text check (char_length(reason) <= 500),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- Helpers --------------------------------------------------------------
-- security definer so policies can check membership without recursing into crew_members' own policy
create function public.is_member(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from crew_members where crew_id = c and user_id = auth.uid())
$$;

create function public.is_blocked(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from blocks where blocker = auth.uid() and blocked = u)
$$;

-- The creator becomes the crew's owner.
create function public.add_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into crew_members (crew_id, user_id, role) values (new.id, new.created_by, 'owner');
  return new;
end $$;
create trigger crews_add_owner after insert on public.crews
  for each row execute function public.add_owner();

-- Joining goes through the invite code only.
create function public.join_crew(code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select id into c from crews where invite_code = lower(trim(code));
  if c is null then raise exception 'invalid code'; end if;
  insert into crew_members (crew_id, user_id) values (c, auth.uid()) on conflict do nothing;
  return c;
end $$;
revoke execute on function public.join_crew(text) from anon;

-- Admins and bans ---------------------------------------------------------
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false)
$$;

create function public.is_banned() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select banned from profiles where id = auth.uid()), false)
$$;

-- Admin actions go through these functions, because people cannot write is_admin or banned themselves.
create function public.admin_set_banned(u uuid, b boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'admins only'; end if;
  if u = auth.uid() then raise exception 'cannot ban yourself'; end if;
  update profiles set banned = b where id = u;
end $$;

create function public.admin_resolve_report(r bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'admins only'; end if;
  update reports set resolved = true where id = r;
end $$;

create function public.admin_stats() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'admins only'; end if;
  return json_build_object(
    'users', (select count(*) from profiles),
    'new_users', (select count(*) from profiles where created_at > now() - interval '7 days'),
    'crews', (select count(*) from crews),
    'posts', (select count(*) from posts),
    'messages', (select count(*) from messages where created_at > now() - interval '7 days'),
    'reports', (select count(*) from reports where not resolved),
    'banned', (select count(*) from profiles where banned)
  );
end $$;
revoke execute on function public.admin_set_banned(uuid, boolean), public.admin_resolve_report(bigint), public.admin_stats() from anon;

-- Row level security ---------------------------------------------------
alter table public.profiles enable row level security;
alter table public.crews enable row level security;
alter table public.crew_members enable row level security;
alter table public.messages enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

-- profiles: signed-in people can see names; you write only your own
create policy "profiles read" on public.profiles for select to authenticated using (true);
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- people write only these columns of their own profile; is_admin and banned stay out of reach
revoke insert, update on public.profiles from authenticated, anon;
grant insert (id, name, uni, major, year), update (name, uni, major, year) on public.profiles to authenticated;

-- crews: members see them; anyone signed in can create one
create policy "crews read" on public.crews for select to authenticated using (is_member(id) or created_by = auth.uid());
create policy "crews create" on public.crews for insert to authenticated with check (created_by = auth.uid() and not is_banned());
create policy "crews rename by owner" on public.crews for update to authenticated using (created_by = auth.uid());

-- crew_members: members see each other; you can leave
create policy "members read" on public.crew_members for select to authenticated using (is_member(crew_id));
create policy "members leave" on public.crew_members for delete to authenticated using (user_id = auth.uid());

-- messages
create policy "messages read" on public.messages for select to authenticated
  using (is_member(crew_id) and not is_blocked(user_id));
create policy "messages send" on public.messages for insert to authenticated
  with check (user_id = auth.uid() and is_member(crew_id) and not is_banned());
create policy "messages delete own" on public.messages for delete to authenticated using (user_id = auth.uid());

-- posts
create policy "posts read" on public.posts for select to authenticated
  using (is_member(crew_id) and not is_blocked(user_id));
create policy "posts create" on public.posts for insert to authenticated
  with check (user_id = auth.uid() and is_member(crew_id) and not is_banned());
create policy "posts delete own" on public.posts for delete to authenticated using (user_id = auth.uid());

-- likes and comments follow the post's crew
create policy "likes read" on public.likes for select to authenticated
  using (exists (select 1 from posts p where p.id = post_id and is_member(p.crew_id)));
create policy "likes add" on public.likes for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from posts p where p.id = post_id and is_member(p.crew_id)) and not is_banned());
create policy "likes remove" on public.likes for delete to authenticated using (user_id = auth.uid());

create policy "comments read" on public.comments for select to authenticated
  using (exists (select 1 from posts p where p.id = post_id and is_member(p.crew_id)) and not is_blocked(user_id));
create policy "comments add" on public.comments for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from posts p where p.id = post_id and is_member(p.crew_id)) and not is_banned());
create policy "comments delete own" on public.comments for delete to authenticated using (user_id = auth.uid());

-- blocks: yours only
create policy "blocks read own" on public.blocks for select to authenticated using (blocker = auth.uid());
create policy "blocks add" on public.blocks for insert to authenticated with check (blocker = auth.uid());
create policy "blocks remove" on public.blocks for delete to authenticated using (blocker = auth.uid());

-- reports: write-only for people; read them in the Supabase dashboard
create policy "reports add" on public.reports for insert to authenticated with check (reporter = auth.uid());

-- Photos ---------------------------------------------------------------
-- Private bucket; files live under <crew_id>/<file>.jpg and only that crew's members can read them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 2097152, array['image/jpeg']);

create policy "photos read" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and is_member(((storage.foldername(name))[1])::uuid));
create policy "photos upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and owner_id = auth.uid()::text and is_member(((storage.foldername(name))[1])::uuid));
create policy "photos delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and owner_id = auth.uid()::text);

-- Admin access ---------------------------------------------------------
create policy "admin read crews" on public.crews for select to authenticated using (is_admin());
create policy "admin read members" on public.crew_members for select to authenticated using (is_admin());
create policy "admin read messages" on public.messages for select to authenticated using (is_admin());
create policy "admin delete messages" on public.messages for delete to authenticated using (is_admin());
create policy "admin read posts" on public.posts for select to authenticated using (is_admin());
create policy "admin delete posts" on public.posts for delete to authenticated using (is_admin());
create policy "admin read comments" on public.comments for select to authenticated using (is_admin());
create policy "admin delete comments" on public.comments for delete to authenticated using (is_admin());
create policy "admin read reports" on public.reports for select to authenticated using (is_admin());
create policy "admin read photos" on storage.objects for select to authenticated using (bucket_id = 'photos' and is_admin());
create policy "admin delete photos" on storage.objects for delete to authenticated using (bucket_id = 'photos' and is_admin());

-- Live chat ------------------------------------------------------------
alter publication supabase_realtime add table public.messages;

-- Make yourself admin: sign in to Tayfa once, then run this with your email.
-- update public.profiles set is_admin = true where id = (select id from auth.users where email = 'you@example.com');

-- Usernames and password login -------------------------------------------
-- Accounts are email + password (Instagram style). A profile is created from the sign-up form's
-- name and username, and people can log in with either their email or their username.
alter table public.profiles add column username text unique check (username ~ '^[a-z0-9._]{3,30}$');
grant insert (username), update (username) on public.profiles to authenticated;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.raw_user_meta_data ? 'username' then
    insert into profiles (id, name, username, uni, major, year) values (
      new.id,
      left(trim(new.raw_user_meta_data->>'name'), 40),
      lower(trim(new.raw_user_meta_data->>'username')),
      nullif(new.raw_user_meta_data->>'uni', ''),
      nullif(new.raw_user_meta_data->>'major', ''),
      nullif(new.raw_user_meta_data->>'year', '')::int);
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.username_available(u text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from profiles where username = lower(trim(u)))
$$;

-- Username login: returns the account's email only when the password is right,
-- so usernames never reveal emails. Five wrong passwords lock that username for 15 minutes.
create table public.login_attempts (
  username text primary key,
  fails int not null default 0,
  last_at timestamptz not null default now()
);
alter table public.login_attempts enable row level security;

create function public.login_email(u text, p text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare e text; a login_attempts;
begin
  select * into a from login_attempts where username = lower(trim(u));
  if a.fails >= 5 and a.last_at > now() - interval '15 minutes' then
    raise exception 'too many attempts' using errcode = 'P0429';
  end if;
  select au.email into e from profiles pr join auth.users au on au.id = pr.id
    where pr.username = lower(trim(u)) and au.encrypted_password = crypt(p, au.encrypted_password);
  if e is null then
    insert into login_attempts values (lower(trim(u)), 1, now()) on conflict (username) do update
      set fails = case when login_attempts.last_at < now() - interval '15 minutes' then 1 else login_attempts.fails + 1 end,
          last_at = now();
  else
    delete from login_attempts where username = lower(trim(u));
  end if;
  return e;
end $$;

-- Notifications (v1)
-- The database writes them when someone likes or comments on your post,
-- joins your crew or messages it. Unread chat messages collapse into one
-- notification per crew, with a count.
create table public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  actor uuid not null references public.profiles on delete cascade,
  kind text not null check (kind in ('like', 'comment', 'join', 'message')),
  crew_id uuid references public.crews on delete cascade,
  post_id bigint references public.posts on delete cascade,
  n int not null default 1,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);
alter table public.notifications enable row level security;
create policy "notifications read own" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifications mark read" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications delete own" on public.notifications for delete to authenticated using (user_id = auth.uid());
revoke insert, update on public.notifications from authenticated, anon;
grant select, delete on public.notifications to authenticated;
grant update (read) on public.notifications to authenticated;
alter publication supabase_realtime add table public.notifications;

create function public.notify(to_user uuid, k text, c uuid, p bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if to_user is null or to_user = auth.uid() then return; end if;
  -- someone you blocked cannot reach you
  if exists (select 1 from blocks where blocker = to_user and blocked = auth.uid()) then return; end if;
  if k = 'message' then
    update notifications set n = n + 1, actor = auth.uid(), created_at = now()
      where user_id = to_user and kind = 'message' and crew_id = c and not read;
    if found then return; end if;
  end if;
  insert into notifications (user_id, actor, kind, crew_id, post_id) values (to_user, auth.uid(), k, c, p);
end $$;
revoke execute on function public.notify(uuid, text, uuid, bigint) from public, anon, authenticated;

create function public.on_like() returns trigger language plpgsql security definer set search_path = public as $$
begin perform notify((select user_id from posts where id = new.post_id), 'like', (select crew_id from posts where id = new.post_id), new.post_id); return new; end $$;
create trigger notify_like after insert on public.likes for each row execute function public.on_like();

create function public.on_comment() returns trigger language plpgsql security definer set search_path = public as $$
begin perform notify((select user_id from posts where id = new.post_id), 'comment', (select crew_id from posts where id = new.post_id), new.post_id); return new; end $$;
create trigger notify_comment after insert on public.comments for each row execute function public.on_comment();

create function public.on_join() returns trigger language plpgsql security definer set search_path = public as $$
declare m uuid;
begin
  for m in select user_id from crew_members where crew_id = new.crew_id and user_id <> new.user_id loop
    perform notify(m, 'join', new.crew_id, null);
  end loop;
  return new;
end $$;
create trigger notify_join after insert on public.crew_members for each row execute function public.on_join();

create function public.on_message() returns trigger language plpgsql security definer set search_path = public as $$
declare m uuid;
begin
  for m in select user_id from crew_members where crew_id = new.crew_id and user_id <> new.user_id loop
    perform notify(m, 'message', new.crew_id, null);
  end loop;
  return new;
end $$;
create trigger notify_message after insert on public.messages for each row execute function public.on_message();

-- Live games and voice rooms run on private Realtime channels named
-- crew:<crew id>:<game|room>. Only members of that crew can join or send.
create policy "crew channels read" on realtime.messages for select to authenticated
  using (realtime.topic() ~ '^crew:[0-9a-f-]{36}:' and public.is_member(split_part(realtime.topic(), ':', 2)::uuid));
create policy "crew channels send" on realtime.messages for insert to authenticated
  with check (realtime.topic() ~ '^crew:[0-9a-f-]{36}:' and public.is_member(split_part(realtime.topic(), ':', 2)::uuid) and not public.is_banned());

-- Owner dashboard (v1.1) -------------------------------------------------
-- One owner runs the app from admin.html. Admins moderate; only the owner
-- names admins and changes app-wide settings. Every admin action is logged.
create table public.app_settings (
  id int primary key default 1 check (id = 1),
  owner uuid references public.profiles on delete set null,
  maintenance boolean not null default false,
  signups_open boolean not null default true,
  announcement text check (char_length(announcement) <= 300),
  updated_at timestamptz not null default now()
);
insert into public.app_settings (id) values (1);
alter table public.app_settings enable row level security; -- read through app_status(), write through admin_update_settings()

create table public.admin_log (
  id bigint generated always as identity primary key,
  admin uuid references public.profiles on delete set null,
  action text not null,
  target text,
  detail jsonb,
  created_at timestamptz not null default now()
);
create index on public.admin_log (created_at desc);
alter table public.admin_log enable row level security;
create policy "admin log read" on public.admin_log for select to authenticated using (is_admin());
revoke insert, update, delete on public.admin_log from authenticated, anon;

alter table public.notifications add column body text check (char_length(body) <= 300);
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in ('like', 'comment', 'join', 'message', 'announce'));

create function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from app_settings where owner = auth.uid())
$$;

create function public.log_admin(a text, t text, d jsonb default null) returns void
language sql security definer set search_path = public as $$
  insert into admin_log (admin, action, target, detail) values (auth.uid(), a, t, d)
$$;
revoke execute on function public.log_admin(text, text, jsonb) from public, anon, authenticated;

-- what every visitor needs to know, signed in or not
create function public.app_status() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('maintenance', maintenance, 'signups_open', signups_open, 'announcement', announcement, 'updated_at', updated_at)
  from app_settings where id = 1
$$;
grant execute on function public.app_status() to anon, authenticated;

-- closed sign-ups refuse new accounts at the source
create function public.check_signups_open() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce((select signups_open from app_settings where id = 1), true) then
    raise exception 'signups closed';
  end if;
  return new;
end $$;
create trigger signups_gate before insert on auth.users for each row execute function public.check_signups_open();

create or replace function public.admin_set_banned(u uuid, b boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'admins only'; end if;
  if u = auth.uid() then raise exception 'cannot ban yourself'; end if;
  if exists (select 1 from app_settings where owner = u) then raise exception 'cannot ban the owner'; end if;
  update profiles set banned = b where id = u;
  perform log_admin(case when b then 'ban' else 'unban' end, u::text);
end $$;

create or replace function public.admin_resolve_report(r bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'admins only'; end if;
  update reports set resolved = true where id = r;
  perform log_admin('resolve_report', r::text);
end $$;

create function public.admin_set_admin(u uuid, v boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'owner only'; end if;
  if u = auth.uid() then raise exception 'cannot change your own role'; end if;
  update profiles set is_admin = v where id = u;
  perform log_admin(case when v then 'make_admin' else 'remove_admin' end, u::text);
end $$;

create function public.admin_update_settings(m boolean, s boolean, a text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'owner only'; end if;
  update app_settings set maintenance = m, signups_open = s, announcement = nullif(trim(a), ''), updated_at = now() where id = 1;
  perform log_admin('settings', null, json_build_object('maintenance', m, 'signups_open', s, 'announcement', nullif(trim(a), ''))::jsonb);
end $$;

-- sends a notification to everyone who is not banned
create function public.admin_announce(msg text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not is_admin() then raise exception 'admins only'; end if;
  if char_length(trim(msg)) not between 1 and 300 then raise exception 'message must be 1 to 300 characters'; end if;
  insert into notifications (user_id, actor, kind, body)
    select id, auth.uid(), 'announce', trim(msg) from profiles where not banned and id <> auth.uid();
  get diagnostics n = row_count;
  perform log_admin('announce', null, json_build_object('text', trim(msg), 'sent', n)::jsonb);
  return n;
end $$;

-- deletes return the photo paths, so the dashboard removes those files from storage too
create function public.admin_delete_crew(c uuid) returns text[]
language plpgsql security definer set search_path = public as $$
declare paths text[]; nm text;
begin
  if not is_admin() then raise exception 'admins only'; end if;
  select name into nm from crews where id = c;
  select coalesce(array_agg(image_path), '{}') into paths from posts where crew_id = c;
  delete from crews where id = c;
  perform log_admin('delete_crew', c::text, json_build_object('name', nm, 'photos', cardinality(paths))::jsonb);
  return paths;
end $$;

create function public.admin_delete_post(p bigint) returns text
language plpgsql security definer set search_path = public as $$
declare path text; who uuid;
begin
  if not is_admin() then raise exception 'admins only'; end if;
  delete from posts where id = p returning image_path, user_id into path, who;
  perform log_admin('delete_post', p::text, json_build_object('author', who)::jsonb);
  return path;
end $$;

create function public.admin_delete_message(m bigint) returns void
language plpgsql security definer set search_path = public as $$
declare body text; who uuid;
begin
  if not is_admin() then raise exception 'admins only'; end if;
  delete from messages where id = m returning messages.body, user_id into body, who;
  perform log_admin('delete_message', m::text, json_build_object('author', who, 'text', left(body, 120))::jsonb);
end $$;

create function public.admin_delete_comment(c bigint) returns void
language plpgsql security definer set search_path = public as $$
declare body text; who uuid;
begin
  if not is_admin() then raise exception 'admins only'; end if;
  delete from comments where id = c returning comments.body, user_id into body, who;
  perform log_admin('delete_comment', c::text, json_build_object('author', who, 'text', left(body, 120))::jsonb);
end $$;

-- people with their email and activity, for admins only
create function public.admin_users(q text default '', lim int default 50, off int default 0)
returns table (id uuid, name text, username text, email text, uni text, created_at timestamptz, last_sign_in_at timestamptz,
  is_admin boolean, is_owner boolean, banned boolean, posts bigint, crews bigint, messages bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'admins only'; end if;
  return query
    select p.id, p.name, p.username, u.email::text, p.uni, p.created_at, u.last_sign_in_at, p.is_admin,
      exists (select 1 from app_settings s where s.owner = p.id), p.banned,
      (select count(*) from posts x where x.user_id = p.id),
      (select count(*) from crew_members x where x.user_id = p.id),
      (select count(*) from messages x where x.user_id = p.id)
    from profiles p join auth.users u on u.id = p.id
    where q = '' or p.name ilike '%' || q || '%' or p.username ilike '%' || q || '%' or u.email ilike '%' || q || '%'
    order by p.created_at desc
    limit least(lim, 200) offset off;
end $$;

create function public.admin_series(days int default 14)
returns table (day date, signups bigint, posts bigint, messages bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'admins only'; end if;
  return query
    select d::date,
      (select count(*) from profiles x where x.created_at::date = d::date),
      (select count(*) from posts x where x.created_at::date = d::date),
      (select count(*) from messages x where x.created_at::date = d::date)
    from generate_series(current_date - (least(days, 90) - 1), current_date, interval '1 day') d
    order by 1;
end $$;

create or replace function public.admin_stats() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'admins only'; end if;
  return json_build_object(
    'users', (select count(*) from profiles),
    'new_users', (select count(*) from profiles where created_at > now() - interval '7 days'),
    'active_today', (select count(*) from auth.users where last_sign_in_at > now() - interval '1 day'),
    'crews', (select count(*) from crews),
    'posts', (select count(*) from posts),
    'comments', (select count(*) from comments),
    'likes', (select count(*) from likes),
    'messages', (select count(*) from messages where created_at > now() - interval '7 days'),
    'messages_total', (select count(*) from messages),
    'reports', (select count(*) from reports where not resolved),
    'banned', (select count(*) from profiles where banned),
    'admins', (select count(*) from profiles where is_admin),
    'is_owner', is_owner()
  );
end $$;

revoke execute on function public.admin_set_admin(uuid, boolean), public.admin_update_settings(boolean, boolean, text),
  public.admin_announce(text), public.admin_delete_crew(uuid), public.admin_delete_post(bigint), public.admin_delete_message(bigint),
  public.admin_delete_comment(bigint), public.admin_users(text, int, int), public.admin_series(int) from public, anon;
grant execute on function public.admin_set_admin(uuid, boolean), public.admin_update_settings(boolean, boolean, text),
  public.admin_announce(text), public.admin_delete_crew(uuid), public.admin_delete_post(bigint), public.admin_delete_message(bigint),
  public.admin_delete_comment(bigint), public.admin_users(text, int, int), public.admin_series(int), public.is_owner() to authenticated;

-- Make yourself the owner (run once in the SQL Editor, with your username):
--   update public.app_settings set owner = (select id from public.profiles where username = 'your.username');
--   update public.profiles set is_admin = true where username = 'your.username';
