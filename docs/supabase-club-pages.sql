-- Club pages (D-146, 3 Dec): a club owner's private page of builds, opened by members at probuilds.club/c/<slug>.
-- For Chime to run once in the Supabase dashboard's SQL editor, after docs/supabase-schema.sql (it uses client_hash()
-- and pgcrypto from there). Safe to run again. The same section is at the end of docs/supabase-schema.sql.
--
-- How it works: the table is closed to the anon key (row-level security on, no policies). Seven functions are the only
-- way in. club_page(slug) reads one page for its members, so nobody can list every page; the members' slug is 10
-- characters from 32 symbols (about 10^15 links), so it can't be guessed. create_club_page makes a page and answers
-- its private id, an edit key and the slug. Only a SHA-256 of the key is stored; owned_club_page, update_club_page,
-- set_club_logo, new_club_link and delete_club_page each need the id and the key. new_club_link gives the page a new slug, so an old
-- link that was passed around stops working. The site checks every build it reads against docs/FORMAT.md before
-- showing it (CLAUDE.md rule 6); the database only checks shapes and sizes.
--
-- Rate limits: 10 new pages an hour from one caller and 300 from everyone; 120 changes an hour to one page.

create table if not exists public.club_pages (
  id uuid primary key default gen_random_uuid(),
  -- The members' link: ten characters from the share ids' alphabet (probuilds.club/c/k7x2m9ab3d).
  slug text not null unique check (slug ~ '^[a-z0-9]{10}$'),
  -- SHA-256 (hex) of the owner's edit key; the key itself is never stored.
  key_hash text not null,
  name text not null check (char_length(name) between 1 and 40),
  note text not null default '' check (char_length(note) <= 200),
  -- The club's logo (D-147), or '': a small picture the browser resized to 192 px, as a data: URL (PNG, JPEG or WebP
  -- only, never SVG), at most 150,000 characters.
  logo text not null default '' check (logo = '' or (char_length(logo) <= 150000 and logo ~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$')),
  -- Up to 20 build documents (docs/FORMAT.md §Build), each "status": "draft" with no "sample".
  builds jsonb not null default '[]'::jsonb
    check (jsonb_typeof(builds) = 'array' and jsonb_array_length(builds) <= 20 and pg_column_size(builds) <= 524288),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Deleted by its owner, or taken down (CLAUDE.md rule 8): the link stops working; the row stays for the record.
  removed_at timestamptz,
  sender text not null default '',
  edit_window timestamptz not null default now(),
  edit_count integer not null default 0
);
-- Run before the logo (D-147) was added: add it.
alter table public.club_pages add column if not exists logo text not null default ''
  check (logo = '' or (char_length(logo) <= 150000 and logo ~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$'));
create index if not exists club_pages_sender on public.club_pages (sender, created_at);
create index if not exists club_pages_created on public.club_pages (created_at);

alter table public.club_pages enable row level security;
revoke all on table public.club_pages from anon, authenticated;

-- n random characters from the share ids' 32-symbol alphabet.
create or replace function public.random_code(n integer)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  bytes bytea := extensions.gen_random_bytes(n);
  result text := '';
begin
  for i in 0..n - 1 loop
    result := result || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
  end loop;
  return result;
end;
$$;

-- Refuses a page whose fields don't fit (the table's checks would too, with a less useful message).
create or replace function public.check_club_fields(page_name text, page_note text, page_builds jsonb)
returns void
language plpgsql
immutable
set search_path = ''
as $$
begin
  if page_name is null or char_length(trim(page_name)) not between 1 and 40 then
    raise exception 'a club page needs a name of 1 to 40 characters' using errcode = '22023';
  end if;
  if char_length(coalesce(page_note, '')) > 200 then
    raise exception 'a club page note is at most 200 characters' using errcode = '22023';
  end if;
  if jsonb_typeof(page_builds) <> 'array' or jsonb_array_length(page_builds) > 20 then
    raise exception 'a club page holds up to 20 builds' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(page_builds) b
    where jsonb_typeof(b) <> 'object' or coalesce(b ->> 'status', '') <> 'draft' or b ? 'sample'
  ) then
    raise exception 'not a club page build' using errcode = '22023';
  end if;
end;
$$;

-- The members' view, or null (no such slug, deleted, or its link replaced). Read only: the site calls it with GET.
create or replace function public.club_page(page_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('slug', slug, 'name', name, 'note', note, 'logo', logo, 'builds', builds, 'updated_at', updated_at)
  from public.club_pages where slug = page_slug and removed_at is null;
$$;

-- The page whose id and key match, or null.
create or replace function public.owned_club_row(page_id uuid, edit_key text)
returns public.club_pages
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.club_pages
  where id = page_id and removed_at is null
    and key_hash = encode(extensions.digest(coalesce(edit_key, ''), 'sha256'), 'hex');
$$;

create or replace function public.create_club_page(page_name text, page_note text, page_builds jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  who text := public.client_hash();
  new_key text := public.random_code(24);
  new_slug text;
  new_id uuid;
begin
  perform public.check_club_fields(page_name, page_note, page_builds);
  if (select count(*) from public.club_pages where sender = who and created_at > now() - interval '1 hour') >= 10
     or (select count(*) from public.club_pages where created_at > now() - interval '1 hour') >= 300 then
    raise exception 'too many club pages, try again later' using errcode = 'P0001';
  end if;
  loop
    new_slug := public.random_code(10);
    begin
      insert into public.club_pages (slug, key_hash, name, note, builds, sender)
      values (new_slug, encode(extensions.digest(new_key, 'sha256'), 'hex'), trim(page_name), trim(coalesce(page_note, '')), page_builds, who)
      returning id into new_id;
      return jsonb_build_object('id', new_id, 'key', new_key, 'slug', new_slug);
    exception when unique_violation then
      -- That slug is taken: draw another.
    end;
  end loop;
end;
$$;

-- The owner's view (the same fields as the members'), or null when the id and key don't match.
create or replace function public.owned_club_page(page_id uuid, edit_key text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('slug', p.slug, 'name', p.name, 'note', p.note, 'logo', p.logo, 'builds', p.builds, 'updated_at', p.updated_at)
  from public.owned_club_row(page_id, edit_key) p where p.id is not null;
$$;

-- Counts one change against the page's hourly allowance (120), or refuses it.
create or replace function public.count_club_edit(page_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  update public.club_pages
  set edit_count = case when edit_window < now() - interval '1 hour' then 1 else edit_count + 1 end,
      edit_window = case when edit_window < now() - interval '1 hour' then now() else edit_window end
  where id = page_id;
  if (select edit_count from public.club_pages where id = page_id) > 120 then
    raise exception 'too many changes to this club page, try again later' using errcode = 'P0001';
  end if;
end;
$$;

create or replace function public.update_club_page(page_id uuid, edit_key text, page_name text, page_note text, page_builds jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  found_id uuid;
begin
  select p.id into found_id from public.owned_club_row(page_id, edit_key) p where p.id is not null;
  if found_id is null then
    raise exception 'not your club page' using errcode = '42501';
  end if;
  perform public.check_club_fields(page_name, page_note, page_builds);
  perform public.count_club_edit(found_id);
  update public.club_pages
  set name = trim(page_name), note = trim(coalesce(page_note, '')), builds = page_builds, updated_at = now()
  where id = found_id;
  return public.owned_club_page(page_id, edit_key);
end;
$$;

-- The club's logo (D-147): a data: URL, or '' to take it off. Its own call, so saving the name or a build doesn't
-- send the picture again.
create or replace function public.set_club_logo(page_id uuid, edit_key text, page_logo text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  found_id uuid;
begin
  select p.id into found_id from public.owned_club_row(page_id, edit_key) p where p.id is not null;
  if found_id is null then
    raise exception 'not your club page' using errcode = '42501';
  end if;
  perform public.count_club_edit(found_id);
  -- The table's check refuses anything that isn't a small PNG, JPEG or WebP.
  update public.club_pages set logo = coalesce(page_logo, ''), updated_at = now() where id = found_id;
  return public.owned_club_page(page_id, edit_key);
end;
$$;

-- A new members' link; the old one stops working at once. Answers the new slug.
create or replace function public.new_club_link(page_id uuid, edit_key text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  found_id uuid;
  new_slug text;
begin
  select p.id into found_id from public.owned_club_row(page_id, edit_key) p where p.id is not null;
  if found_id is null then
    raise exception 'not your club page' using errcode = '42501';
  end if;
  perform public.count_club_edit(found_id);
  loop
    new_slug := public.random_code(10);
    begin
      update public.club_pages set slug = new_slug, updated_at = now() where id = found_id;
      return new_slug;
    exception when unique_violation then
      -- Taken: draw another.
    end;
  end loop;
end;
$$;

create or replace function public.delete_club_page(page_id uuid, edit_key text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  found_id uuid;
begin
  select p.id into found_id from public.owned_club_row(page_id, edit_key) p where p.id is not null;
  if found_id is null then
    raise exception 'not your club page' using errcode = '42501';
  end if;
  update public.club_pages set removed_at = now() where id = found_id;
end;
$$;

revoke all on function public.random_code(integer) from public, anon, authenticated;
revoke all on function public.check_club_fields(text, text, jsonb) from public, anon, authenticated;
revoke all on function public.owned_club_row(uuid, text) from public, anon, authenticated;
revoke all on function public.count_club_edit(uuid) from public, anon, authenticated;
revoke all on function public.club_page(text) from public;
revoke all on function public.create_club_page(text, text, jsonb) from public;
revoke all on function public.owned_club_page(uuid, text) from public;
revoke all on function public.update_club_page(uuid, text, text, text, jsonb) from public;
revoke all on function public.set_club_logo(uuid, text, text) from public;
revoke all on function public.new_club_link(uuid, text) from public;
revoke all on function public.delete_club_page(uuid, text) from public;
grant execute on function public.club_page(text) to anon, authenticated;
grant execute on function public.create_club_page(text, text, jsonb) to anon, authenticated;
grant execute on function public.owned_club_page(uuid, text) to anon, authenticated;
grant execute on function public.update_club_page(uuid, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.set_club_logo(uuid, text, text) to anon, authenticated;
grant execute on function public.new_club_link(uuid, text) to anon, authenticated;
grant execute on function public.delete_club_page(uuid, text) to anon, authenticated;
