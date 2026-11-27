-- =====================================================================
--  Sasis Design - skema database cloud
--  Target : Supabase (PostgreSQL 17), proyek "sasis-design"
--  Isi    : schema `sasis` (6 tabel privat) + 25 fungsi RPC
--           (23 `public.sd_*` dipanggil aplikasi, 2 internal `sasis.*`)
--  Asal   : direkonstruksi dari katalog database produksi pada
--           2026-11-24; berkas migrasi aslinya tidak tersimpan.
--  Pakai  : jalankan SEKALI pada database KOSONG (SQL Editor Supabase
--           atau psql). Perlu role anon/authenticated/service_role
--           (sudah ada di Supabase). Setelah itu buat kode tim:
--           lihat docs/CADANGAN.md bagian "Pulihkan".
--  Model keamanan: tabel tidak punya policy RLS (tolak semua) dan tidak
--           bisa diakses langsung; aplikasi hanya memanggil fungsi RPC
--           (SECURITY DEFINER) yang memeriksa token sesi / tautan bagi.
-- =====================================================================

begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create schema sasis;

-- =====================================================================
--  Tabel
-- =====================================================================

-- Satu baris: kode tim (disimpan sebagai hash bcrypt). code_rev naik
-- setiap kode diganti sehingga semua sesi lama otomatis tidak berlaku.
create table sasis.team (
  id         smallint    not null default 1,
  name       text        not null default 'Tim Sasis',
  code_hash  text        not null,
  code_rev   integer     not null default 1,
  updated_at timestamptz not null default now(),
  constraint team_pkey     primary key (id),
  constraint team_id_check check (id = 1)
);

-- Proyek: seluruh isi desain ada di kolom `data` (jsonb).
-- rev = nomor revisi untuk penyimpanan optimistis (cek bentrok).
create table sasis.projects (
  id          text        not null,
  name        text        not null default 'Tanpa nama',
  mode        text        not null default 'warehouse',
  data        jsonb       not null,
  rev         integer     not null default 1,
  pages       integer     not null default 1,
  els         integer     not null default 0,
  thumb       text,
  share_mode  text        not null default 'off',
  share_token text,
  created_at  timestamptz not null default now(),
  created_by  text        not null default '',
  updated_at  timestamptz not null default now(),
  updated_by  text        not null default '',
  deleted_at  timestamptz,
  constraint projects_pkey             primary key (id),
  constraint projects_share_token_key  unique (share_token),
  constraint projects_id_check         check (id ~ '^[A-Za-z0-9_-]{3,48}$'),
  constraint projects_name_check       check (char_length(name) between 1 and 120),
  constraint projects_mode_check       check (mode in ('flow', 'warehouse', 'house', 'logo')),
  constraint projects_share_mode_check check (share_mode in ('off', 'view', 'comment')),
  constraint projects_thumb_check      check (thumb is null or (char_length(thumb) < 120000 and thumb ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'))
);

-- Riwayat versi (maksimal 20 terakhir per proyek, dipangkas oleh sd_project_save).
create table sasis.versions (
  id         bigint      generated always as identity,
  project_id text        not null,
  rev        integer     not null,
  why        text        not null default '',
  data       jsonb       not null,
  els        integer     not null default 0,
  at         timestamptz not null default now(),
  by         text        not null default '',
  constraint versions_pkey            primary key (id),
  constraint versions_project_id_fkey foreign key (project_id) references sasis.projects (id) on delete cascade
);

-- Komentar yang ditancapkan di titik rencana; parent_id terisi untuk balasan.
create table sasis.comments (
  id         bigint           generated always as identity,
  project_id text             not null,
  parent_id  bigint,
  page       integer          not null default 0,
  x          double precision,
  y          double precision,
  body       text             not null,
  author     text             not null,
  is_team    boolean          not null default false,
  resolved   boolean          not null default false,
  created_at timestamptz      not null default now(),
  constraint comments_pkey            primary key (id),
  constraint comments_project_id_fkey foreign key (project_id) references sasis.projects (id) on delete cascade,
  constraint comments_parent_id_fkey  foreign key (parent_id)  references sasis.comments (id) on delete cascade,
  constraint comments_body_check      check (char_length(body) between 1 and 2000),
  constraint comments_author_check    check (char_length(author) between 1 and 60)
);

-- Sesi perangkat: hanya hash token (sha256) yang disimpan, bukan tokennya.
create table sasis.sessions (
  id           bigint      generated always as identity,
  token_hash   bytea       not null,
  team_rev     integer     not null,
  display_name text        not null default '',
  device       text        not null default '',
  created_at   timestamptz not null default now(),
  last_seen    timestamptz not null default now(),
  constraint sessions_pkey           primary key (id),
  constraint sessions_token_hash_key unique (token_hash)
);

-- Catatan percobaan masuk yang gagal (pembatas laju: 8 per IP / 60 total per 15 menit).
create table sasis.attempts (
  id  bigint      generated always as identity,
  ip  text        not null default '',
  ok  boolean     not null,
  at  timestamptz not null default now(),
  constraint attempts_pkey primary key (id)
);

create index attempts_at_idx      on sasis.attempts (at);
create index comments_parent_idx  on sasis.comments (parent_id);
create index comments_project_idx on sasis.comments (project_id, created_at);
create index projects_updated_idx on sasis.projects (updated_at desc) where deleted_at is null;
create index versions_project_idx on sasis.versions (project_id, at desc);

-- RLS aktif tanpa policy = tolak semua akses langsung (pemilik/postgres
-- dan fungsi SECURITY DEFINER tetap bisa).
alter table sasis.team     enable row level security;
alter table sasis.projects enable row level security;
alter table sasis.versions enable row level security;
alter table sasis.comments enable row level security;
alter table sasis.sessions enable row level security;
alter table sasis.attempts enable row level security;

-- =====================================================================
--  Fungsi (diekspor apa adanya dari produksi dengan pg_get_functiondef)
-- =====================================================================

CREATE OR REPLACE FUNCTION sasis.auth(p_token text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r record;
begin
  if p_token is null or length(p_token) < 32 or length(p_token) > 200 then return null; end if;
  select s.id, s.display_name, s.last_seen into r
    from sasis.sessions s
    join sasis.team t on t.id = 1 and t.code_rev = s.team_rev
   where s.token_hash = extensions.digest(p_token, 'sha256');
  if not found then return null; end if;
  if r.last_seen < now() - interval '10 minutes' then
    update sasis.sessions set last_seen = now() where id = r.id;
  end if;
  return coalesce(nullif(btrim(r.display_name), ''), 'Anggota');
end $function$;

CREATE OR REPLACE FUNCTION sasis.access(p_token text, p_share text, p_id text)
 RETURNS TABLE(pid text, is_team boolean, who text, smode text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text; r record;
begin
  v_who := sasis.auth(p_token);
  if v_who is not null then
    select p.id, p.share_mode into r from sasis.projects p where p.id = p_id and p.deleted_at is null;
    if found then return query select r.id, true, v_who, r.share_mode; end if;
    return;
  end if;
  if p_share is not null and length(p_share) between 16 and 100 then
    select p.id, p.share_mode into r from sasis.projects p
     where p.share_token = p_share and p.share_mode <> 'off' and p.deleted_at is null;
    if found then return query select r.id, false, null::text, r.share_mode; end if;
  end if;
  return;
end $function$;

CREATE OR REPLACE FUNCTION public.sd_check(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); v_team text;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  select name into v_team from sasis.team where id = 1;
  return jsonb_build_object('ok', true, 'name', v_who, 'team', coalesce(v_team, 'Tim'));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_comment_add(p_token text, p_share text, p_id text, p_parent bigint, p_page integer, p_x double precision, p_y double precision, p_body text, p_author text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  a record; par record; v_new record;
  v_body text := btrim(coalesce(p_body, ''));
  v_author text; v_n integer;
begin
  select * into a from sasis.access(p_token, p_share, p_id);
  if a.pid is null then return jsonb_build_object('ok', false, 'error', 'akses'); end if;
  if not a.is_team and a.smode <> 'comment' then return jsonb_build_object('ok', false, 'error', 'tidak_boleh_komentar'); end if;
  if length(v_body) < 1 or length(v_body) > 2000 then return jsonb_build_object('ok', false, 'error', 'isi_tidak_valid'); end if;
  select count(*) into v_n from sasis.comments where project_id = a.pid;
  if v_n >= 1000 then return jsonb_build_object('ok', false, 'error', 'batas_komentar'); end if;
  if a.is_team then
    v_author := a.who;
  else
    v_author := left(btrim(coalesce(p_author, '')), 60);
    if v_author = '' then return jsonb_build_object('ok', false, 'error', 'nama_wajib'); end if;
    select count(*) into v_n from sasis.comments where project_id = a.pid and not is_team and created_at > now() - interval '1 hour';
    if v_n >= 40 then return jsonb_build_object('ok', false, 'error', 'terlalu_sering'); end if;
  end if;
  if p_parent is not null then
    select c.page, c.x, c.y into par from sasis.comments c where c.id = p_parent and c.project_id = a.pid and c.parent_id is null;
    if not found then return jsonb_build_object('ok', false, 'error', 'induk_tidak_ada'); end if;
    insert into sasis.comments (project_id, parent_id, page, x, y, body, author, is_team)
    values (a.pid, p_parent, par.page, par.x, par.y, v_body, v_author, a.is_team) returning * into v_new;
  else
    if p_x is null or p_y is null or p_x = 'NaN'::float8 or p_y = 'NaN'::float8 or abs(p_x) > 1e9 or abs(p_y) > 1e9 then
      return jsonb_build_object('ok', false, 'error', 'titik_tidak_valid');
    end if;
    insert into sasis.comments (project_id, page, x, y, body, author, is_team)
    values (a.pid, greatest(coalesce(p_page, 0), 0), p_x, p_y, v_body, v_author, a.is_team) returning * into v_new;
  end if;
  return jsonb_build_object('ok', true, 'comment', jsonb_build_object('id', v_new.id, 'parent', v_new.parent_id, 'page', v_new.page,
    'x', v_new.x, 'y', v_new.y, 'body', v_new.body, 'author', v_new.author, 'team', v_new.is_team, 'resolved', v_new.resolved, 'at', v_new.created_at));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_comment_delete(p_token text, p_comment bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); v_n integer;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  delete from sasis.comments where id = p_comment;
  get diagnostics v_n = row_count;
  if v_n = 0 then return jsonb_build_object('ok', false, 'error', 'tidak_ada'); end if;
  return jsonb_build_object('ok', true);
end $function$;

CREATE OR REPLACE FUNCTION public.sd_comment_resolve(p_token text, p_comment bigint, p_resolved boolean DEFAULT true)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); v_n integer;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  update sasis.comments c set resolved = coalesce(p_resolved, true)
   where c.id = p_comment and c.parent_id is null
     and exists (select 1 from sasis.projects p where p.id = c.project_id and p.deleted_at is null);
  get diagnostics v_n = row_count;
  if v_n = 0 then return jsonb_build_object('ok', false, 'error', 'tidak_ada'); end if;
  return jsonb_build_object('ok', true);
end $function$;

CREATE OR REPLACE FUNCTION public.sd_comments(p_token text, p_share text, p_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a record; v_rev integer; v_upd timestamptz;
begin
  select * into a from sasis.access(p_token, p_share, p_id);
  if a.pid is null then return jsonb_build_object('ok', false, 'error', 'akses'); end if;
  if not a.is_team and a.smode <> 'comment' then return jsonb_build_object('ok', false, 'error', 'tidak_boleh_komentar'); end if;
  select p.rev, p.updated_at into v_rev, v_upd from sasis.projects p where p.id = a.pid;
  return jsonb_build_object('ok', true, 'rev', v_rev, 'updated_at', v_upd, 'comments', coalesce((
    select jsonb_agg(jsonb_build_object('id', c.id, 'parent', c.parent_id, 'page', c.page, 'x', c.x, 'y', c.y,
             'body', c.body, 'author', c.author, 'team', c.is_team, 'resolved', c.resolved, 'at', c.created_at)
           order by c.created_at, c.id)
      from sasis.comments c where c.project_id = a.pid), '[]'::jsonb));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_login(p_code text, p_name text DEFAULT ''::text, p_device text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_h jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  v_ip text := coalesce(nullif(btrim(split_part(coalesce(v_h->>'cf-connecting-ip', v_h->>'x-forwarded-for', ''), ',', 1)), ''), 'unknown');
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_name text := left(btrim(coalesce(p_name, '')), 40);
  v_team record; v_fail_ip integer; v_fail_all integer; v_tok text;
begin
  select count(*) filter (where a.ip = v_ip), count(*) into v_fail_ip, v_fail_all
    from sasis.attempts a where not a.ok and a.at > now() - interval '15 minutes';
  if v_fail_ip >= 8 or v_fail_all >= 60 then
    return jsonb_build_object('ok', false, 'error', 'terkunci');
  end if;
  select * into v_team from sasis.team where id = 1;
  if not found then return jsonb_build_object('ok', false, 'error', 'belum_siap'); end if;
  if length(v_code) < 8 or extensions.crypt(v_code, v_team.code_hash) <> v_team.code_hash then
    insert into sasis.attempts (ip, ok) values (v_ip, false);
    if random() < 0.05 then delete from sasis.attempts where at < now() - interval '2 days'; end if;
    return jsonb_build_object('ok', false, 'error', 'kode_salah');
  end if;
  v_tok := encode(extensions.gen_random_bytes(32), 'hex');
  insert into sasis.sessions (token_hash, team_rev, display_name, device)
    values (extensions.digest(v_tok, 'sha256'), v_team.code_rev, v_name, left(btrim(coalesce(p_device, '')), 60));
  if random() < 0.05 then delete from sasis.sessions where last_seen < now() - interval '180 days'; end if;
  return jsonb_build_object('ok', true, 'token', v_tok, 'team', v_team.name, 'name', coalesce(nullif(v_name, ''), 'Anggota'));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_logout(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if p_token is not null and length(p_token) between 32 and 200 then
    delete from sasis.sessions where token_hash = extensions.digest(p_token, 'sha256');
  end if;
  return jsonb_build_object('ok', true);
end $function$;

CREATE OR REPLACE FUNCTION public.sd_ping()
 RETURNS jsonb
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object('ok', true, 'v', 1);
$function$;

CREATE OR REPLACE FUNCTION public.sd_project_delete(p_token text, p_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token);
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  update sasis.projects set deleted_at = now(), share_mode = 'off', updated_by = v_who where id = p_id and deleted_at is null;
  return jsonb_build_object('ok', true);
end $function$;

CREATE OR REPLACE FUNCTION public.sd_project_get(p_token text, p_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); r sasis.projects%rowtype;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  select * into r from sasis.projects where id = p_id and deleted_at is null;
  if not found then return jsonb_build_object('ok', false, 'error', 'tidak_ada'); end if;
  return jsonb_build_object('ok', true, 'project', jsonb_build_object(
    'id', r.id, 'name', r.name, 'mode', r.mode, 'rev', r.rev, 'data', r.data,
    'updated_at', r.updated_at, 'updated_by', r.updated_by, 'share', r.share_mode, 'share_token', r.share_token));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_project_rename(p_token text, p_id text, p_name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); v_name text := left(btrim(coalesce(p_name, '')), 120); v_rev integer;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  if v_name = '' then return jsonb_build_object('ok', false, 'error', 'nama_kosong'); end if;
  update sasis.projects set name = v_name, data = jsonb_set(data, '{project,name}', to_jsonb(v_name), false),
         rev = rev + 1, updated_at = now(), updated_by = v_who
   where id = p_id and deleted_at is null returning rev into v_rev;
  if v_rev is null then return jsonb_build_object('ok', false, 'error', 'tidak_ada'); end if;
  return jsonb_build_object('ok', true, 'rev', v_rev);
end $function$;

CREATE OR REPLACE FUNCTION public.sd_project_save(p_token text, p_id text, p_base_rev integer, p_name text, p_mode text, p_data jsonb, p_els integer DEFAULT 0, p_pages integer DEFAULT 1, p_force boolean DEFAULT false, p_why text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_who text := sasis.auth(p_token);
  r sasis.projects%rowtype;
  v_name text := left(btrim(coalesce(p_name, '')), 120);
  v_mode text := coalesce(p_mode, 'warehouse');
  v_els integer := greatest(coalesce(p_els, 0), 0);
  v_pages integer := greatest(coalesce(p_pages, 1), 1);
  v_rev integer;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{3,48}$' then return jsonb_build_object('ok', false, 'error', 'id_tidak_valid'); end if;
  if v_name = '' then v_name := 'Tanpa nama'; end if;
  if v_mode not in ('flow', 'warehouse', 'house', 'logo') then return jsonb_build_object('ok', false, 'error', 'mode_tidak_valid'); end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then return jsonb_build_object('ok', false, 'error', 'data_tidak_valid'); end if;
  if pg_column_size(p_data) > 6000000 then return jsonb_build_object('ok', false, 'error', 'terlalu_besar'); end if;

  select * into r from sasis.projects where id = p_id for update;
  if not found then
    if (select count(*) from sasis.projects where deleted_at is null) >= 300 then
      return jsonb_build_object('ok', false, 'error', 'batas_proyek');
    end if;
    insert into sasis.projects (id, name, mode, data, rev, pages, els, created_by, updated_by)
    values (p_id, v_name, v_mode, p_data, 1, v_pages, v_els, v_who, v_who);
    return jsonb_build_object('ok', true, 'rev', 1, 'created', true, 'updated_at', now());
  end if;
  if r.deleted_at is not null then return jsonb_build_object('ok', false, 'error', 'dihapus'); end if;
  if r.rev <> coalesce(p_base_rev, -1) and not coalesce(p_force, false) then
    return jsonb_build_object('ok', false, 'conflict', true, 'rev', r.rev, 'updated_by', r.updated_by, 'updated_at', r.updated_at);
  end if;
  if r.data = p_data and r.name = v_name and r.mode = v_mode then
    return jsonb_build_object('ok', true, 'rev', r.rev, 'same', true, 'updated_at', r.updated_at);
  end if;
  if coalesce(p_force, false) and r.rev <> coalesce(p_base_rev, -1) then
    insert into sasis.versions (project_id, rev, why, data, els, by) values (r.id, r.rev, 'Sebelum ditimpa', r.data, r.els, r.updated_by);
  elsif not exists (select 1 from sasis.versions v where v.project_id = r.id and v.at > now() - interval '15 minutes') then
    insert into sasis.versions (project_id, rev, why, data, els, by) values (r.id, r.rev, 'Otomatis', r.data, r.els, r.updated_by);
  end if;
  update sasis.projects set name = v_name, mode = v_mode, data = p_data, rev = r.rev + 1, pages = v_pages, els = v_els,
         updated_at = now(), updated_by = v_who where id = r.id returning rev into v_rev;
  if p_why is not null and btrim(p_why) <> '' then
    insert into sasis.versions (project_id, rev, why, data, els, by) values (r.id, v_rev, left(btrim(p_why), 80), p_data, v_els, v_who);
  end if;
  delete from sasis.versions d where d.project_id = r.id
     and d.id not in (select v2.id from sasis.versions v2 where v2.project_id = r.id order by v2.at desc, v2.id desc limit 20);
  return jsonb_build_object('ok', true, 'rev', v_rev, 'updated_at', now());
end $function$;

CREATE OR REPLACE FUNCTION public.sd_projects(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token);
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  return jsonb_build_object('ok', true, 'projects', coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', p.id, 'name', p.name, 'mode', p.mode, 'rev', p.rev, 'pages', p.pages, 'els', p.els,
             'thumb', p.thumb, 'share', p.share_mode, 'updated_at', p.updated_at,
             'updated_by', p.updated_by, 'created_by', p.created_by) order by p.updated_at desc)
      from (select * from sasis.projects where deleted_at is null order by updated_at desc limit 200) p
  ), '[]'::jsonb));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_set_name(p_token text, p_name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); v_name text := left(btrim(coalesce(p_name, '')), 40);
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  if v_name = '' then return jsonb_build_object('ok', false, 'error', 'nama_kosong'); end if;
  update sasis.sessions set display_name = v_name where token_hash = extensions.digest(p_token, 'sha256');
  return jsonb_build_object('ok', true, 'name', v_name);
end $function$;

CREATE OR REPLACE FUNCTION public.sd_share_get(p_token text, p_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); r record;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  select p.share_mode, p.share_token, p.rev into r from sasis.projects p where p.id = p_id and p.deleted_at is null;
  if not found then return jsonb_build_object('ok', false, 'error', 'tidak_ada'); end if;
  return jsonb_build_object('ok', true, 'rev', r.rev, 'share', jsonb_build_object('mode', r.share_mode, 'token', case when r.share_mode = 'off' then null else r.share_token end));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_share_rotate(p_token text, p_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); v_tok text := encode(extensions.gen_random_bytes(18), 'hex'); v_mode text;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  update sasis.projects set share_token = v_tok where id = p_id and deleted_at is null returning share_mode into v_mode;
  if v_mode is null then return jsonb_build_object('ok', false, 'error', 'tidak_ada'); end if;
  return jsonb_build_object('ok', true, 'share', jsonb_build_object('mode', v_mode, 'token', v_tok));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_share_set(p_token text, p_id text, p_mode text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); r sasis.projects%rowtype; v_tok text;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  if p_mode is null or p_mode not in ('off', 'view', 'comment') then return jsonb_build_object('ok', false, 'error', 'mode_tidak_valid'); end if;
  select * into r from sasis.projects where id = p_id and deleted_at is null for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'tidak_ada'); end if;
  v_tok := r.share_token;
  if p_mode <> 'off' and v_tok is null then v_tok := encode(extensions.gen_random_bytes(18), 'hex'); end if;
  update sasis.projects set share_mode = p_mode, share_token = v_tok where id = r.id;
  return jsonb_build_object('ok', true, 'share', jsonb_build_object('mode', p_mode, 'token', v_tok));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_shared_get(p_share text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r sasis.projects%rowtype;
begin
  if p_share is null or length(p_share) not between 16 and 100 then return jsonb_build_object('ok', false, 'error', 'tautan_tidak_valid'); end if;
  select * into r from sasis.projects where share_token = p_share and share_mode <> 'off' and deleted_at is null;
  if not found then return jsonb_build_object('ok', false, 'error', 'tautan_tidak_valid'); end if;
  return jsonb_build_object('ok', true, 'access', r.share_mode, 'project', jsonb_build_object(
    'name', r.name, 'mode', r.mode, 'rev', r.rev, 'data', r.data, 'updated_at', r.updated_at, 'updated_by', r.updated_by));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_shared_rev(p_share text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r record;
begin
  if p_share is null or length(p_share) not between 16 and 100 then return jsonb_build_object('ok', false, 'error', 'tautan_tidak_valid'); end if;
  select p.share_mode, p.rev, p.updated_at into r from sasis.projects p
   where p.share_token = p_share and p.share_mode <> 'off' and p.deleted_at is null;
  if not found then return jsonb_build_object('ok', false, 'error', 'tautan_tidak_valid'); end if;
  return jsonb_build_object('ok', true, 'access', r.share_mode, 'rev', r.rev, 'updated_at', r.updated_at);
end $function$;

CREATE OR REPLACE FUNCTION public.sd_team_code_set(p_token text, p_old text, p_new text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_who text := sasis.auth(p_token);
  v_old text := upper(regexp_replace(coalesce(p_old, ''), '[^A-Za-z0-9]', '', 'g'));
  v_new text := upper(regexp_replace(coalesce(p_new, ''), '[^A-Za-z0-9]', '', 'g'));
  v_team record; v_rev integer; v_fail integer;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  select count(*) into v_fail from sasis.attempts a where not a.ok and a.at > now() - interval '15 minutes';
  if v_fail >= 60 then return jsonb_build_object('ok', false, 'error', 'terkunci'); end if;
  select * into v_team from sasis.team where id = 1;
  if length(v_old) < 8 or extensions.crypt(v_old, v_team.code_hash) <> v_team.code_hash then
    insert into sasis.attempts (ip, ok) values ('kode-ganti', false);
    return jsonb_build_object('ok', false, 'error', 'kode_lama_salah');
  end if;
  if length(v_new) < 10 then return jsonb_build_object('ok', false, 'error', 'kode_terlalu_pendek'); end if;
  update sasis.team set code_hash = extensions.crypt(v_new, extensions.gen_salt('bf', 10)), code_rev = code_rev + 1, updated_at = now()
   where id = 1 returning code_rev into v_rev;
  update sasis.sessions set team_rev = v_rev where token_hash = extensions.digest(p_token, 'sha256');
  delete from sasis.sessions where team_rev <> v_rev;
  return jsonb_build_object('ok', true);
end $function$;

CREATE OR REPLACE FUNCTION public.sd_thumb_set(p_token text, p_id text, p_thumb text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token);
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  if p_thumb is null or length(p_thumb) >= 120000 or p_thumb !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then
    return jsonb_build_object('ok', false, 'error', 'thumb_tidak_valid');
  end if;
  update sasis.projects set thumb = p_thumb where id = p_id and deleted_at is null;
  return jsonb_build_object('ok', true);
end $function$;

CREATE OR REPLACE FUNCTION public.sd_version_get(p_token text, p_id text, p_vid bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token); r record;
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  select v.id, v.rev, v.why, v.at, v.data into r from sasis.versions v where v.id = p_vid and v.project_id = p_id;
  if not found then return jsonb_build_object('ok', false, 'error', 'tidak_ada'); end if;
  return jsonb_build_object('ok', true, 'version', jsonb_build_object('id', r.id, 'rev', r.rev, 'why', r.why, 'at', r.at, 'data', r.data));
end $function$;

CREATE OR REPLACE FUNCTION public.sd_versions(p_token text, p_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_who text := sasis.auth(p_token);
begin
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'auth'); end if;
  return jsonb_build_object('ok', true, 'versions', coalesce((
    select jsonb_agg(jsonb_build_object('id', v.id, 'rev', v.rev, 'why', v.why, 'at', v.at, 'by', v.by, 'els', v.els) order by v.at desc, v.id desc)
      from sasis.versions v where v.project_id = p_id), '[]'::jsonb));
end $function$;


-- =====================================================================
--  Izin akses
-- =====================================================================

-- Schema `sasis` hanya untuk pemilik (postgres); API publik tidak punya akses.
revoke all on schema sasis from PUBLIC, anon, authenticated, service_role;
revoke all on all tables    in schema sasis from PUBLIC, anon, authenticated, service_role;
revoke all on all sequences in schema sasis from PUBLIC, anon, authenticated, service_role;
revoke all on all functions in schema sasis from PUBLIC, anon, authenticated, service_role;

-- Fungsi RPC publik: boleh dipanggil lewat API (anon/authenticated/service_role), bukan PUBLIC.
do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
      from pg_proc p
     where p.pronamespace = 'public'::regnamespace and p.proname like 'sd\_%'
  loop
    execute format('revoke all on function %s from PUBLIC', r.sig);
    execute format('grant execute on function %s to anon, authenticated, service_role', r.sig);
  end loop;
end $$;

commit;
