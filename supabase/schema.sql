-- Tayfa database: run once in Supabase → SQL Editor → New query → Run.
-- Every table has row level security: people only see crews they belong to,
-- and only the chat, posts, likes and comments inside those crews.

create extension if not exists pgcrypto;

-- People ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  uni text check (char_length(uni) <= 80),
  major text check (char_length(major) <= 20),
  year int check (year between 1 and 8),
  created_at timestamptz not null default now()
);

-- Crews ----------------------------------------------------------------
create table public.crews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  invite_code text not null unique default encode(gen_random_bytes(5), 'hex'),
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

-- crews: members see them; anyone signed in can create one
create policy "crews read" on public.crews for select to authenticated using (is_member(id));
create policy "crews create" on public.crews for insert to authenticated with check (created_by = auth.uid());
create policy "crews rename by owner" on public.crews for update to authenticated using (created_by = auth.uid());

-- crew_members: members see each other; you can leave
create policy "members read" on public.crew_members for select to authenticated using (is_member(crew_id));
create policy "members leave" on public.crew_members for delete to authenticated using (user_id = auth.uid());

-- messages
create policy "messages read" on public.messages for select to authenticated
  using (is_member(crew_id) and not is_blocked(user_id));
create policy "messages send" on public.messages for insert to authenticated
  with check (user_id = auth.uid() and is_member(crew_id));
create policy "messages delete own" on public.messages for delete to authenticated using (user_id = auth.uid());

-- posts
create policy "posts read" on public.posts for select to authenticated
  using (is_member(crew_id) and not is_blocked(user_id));
create policy "posts create" on public.posts for insert to authenticated
  with check (user_id = auth.uid() and is_member(crew_id));
create policy "posts delete own" on public.posts for delete to authenticated using (user_id = auth.uid());

-- likes and comments follow the post's crew
create policy "likes read" on public.likes for select to authenticated
  using (exists (select 1 from posts p where p.id = post_id and is_member(p.crew_id)));
create policy "likes add" on public.likes for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from posts p where p.id = post_id and is_member(p.crew_id)));
create policy "likes remove" on public.likes for delete to authenticated using (user_id = auth.uid());

create policy "comments read" on public.comments for select to authenticated
  using (exists (select 1 from posts p where p.id = post_id and is_member(p.crew_id)) and not is_blocked(user_id));
create policy "comments add" on public.comments for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from posts p where p.id = post_id and is_member(p.crew_id)));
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

-- Live chat ------------------------------------------------------------
alter publication supabase_realtime add table public.messages;
