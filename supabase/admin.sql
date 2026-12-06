-- ═══════════════════════════════════════════════════════════════════
-- LA CONSOLE D'ADMINISTRATION (liremarx.com/admin), déc. 2026
-- Reprise de celle de Philo TCG (philotcg.com/admin), adaptée à Lire Marx.
-- Tout ce que montre la page passe par une fonction lm_admin_* qui vérifie
-- que l'appelant est dans `moderators` : la page n'a rien de secret.
-- Les ADMINISTRATEURS sont les MODÉRATEURS (même table) : ce qu'on donne
-- ici donne aussi « Masquer » sur le forum, et inversement.
-- Idempotent : se rejoue sans dommage.
-- ═══════════════════════════════════════════════════════════════════

-- ── les modérateurs gagnent une date et un « ajouté par » ───────────────
alter table public.moderators add column if not exists depuis timestamptz default now();
alter table public.moderators add column if not exists par uuid;

-- ── les signalements gagnent un statut de tâche (Kanban) ─────────────────
alter table public.reports add column if not exists statut   text;
alter table public.reports add column if not exists priorite smallint not null default 0;
alter table public.reports add column if not exists ordre    double precision;
alter table public.reports add column if not exists note     text;
alter table public.reports add column if not exists maj      bigint;
update public.reports set statut = case when coalesce(resolved, false) then 'fait' else 'nouveau' end where statut is null;
alter table public.reports alter column statut set default 'nouveau';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'reports_statut_check') then
    alter table public.reports add constraint reports_statut_check check (statut in ('nouveau','vu','en_cours','fait','rejete'));
  end if;
end $$;

-- statut et resolved se tiennent : fait ou rejeté = résolu ; resolved changé seul → fait ou nouveau
create or replace function public.lm_reports_statut() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.statut := coalesce(new.statut, case when coalesce(new.resolved, false) then 'fait' else 'nouveau' end);
    new.resolved := new.statut in ('fait','rejete');
  elsif new.statut is distinct from old.statut then
    new.resolved := new.statut in ('fait','rejete');
  elsif new.resolved is distinct from old.resolved then
    new.statut := case when new.resolved then 'fait' else 'nouveau' end;
  end if;
  return new;
end $$;
drop trigger if exists lm_reports_statut on public.reports;
create trigger lm_reports_statut before insert or update on public.reports
  for each row execute function public.lm_reports_statut();

-- ── les bugs et les idées des lecteurs (prêt pour un futur formulaire) ───
create table if not exists public.lm_retours (
  id        bigint generated always as identity primary key,
  user_id   uuid references auth.users(id) on delete set null,
  genre     text not null check (genre in ('bug','idee')),
  texte     text not null check (char_length(texte) between 3 and 2000),
  contexte  jsonb not null default '{}'::jsonb,
  statut    text not null default 'nouveau' check (statut in ('nouveau','vu','en_cours','fait','rejete')),
  priorite  smallint not null default 0,
  ordre     double precision,
  note      text,
  cree      timestamptz not null default now(),
  maj       timestamptz not null default now()
);
alter table public.lm_retours enable row level security;   -- aucune règle : seules les fonctions y touchent

create or replace function public.lm_retour_envoyer(p_genre text, p_texte text, p_contexte jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); nb int; i bigint;
begin
  if u is null then raise exception 'connexion requise'; end if;
  if p_genre not in ('bug','idee') then raise exception 'genre inconnu'; end if;
  select count(*) into nb from lm_retours where user_id = u and cree > now() - interval '1 day';
  if nb >= 10 then raise exception 'dix envois par jour au plus'; end if;
  insert into lm_retours (user_id, genre, texte, contexte)
    values (u, p_genre, btrim(p_texte), coalesce(left(p_contexte::text, 4000)::jsonb, '{}'::jsonb)) returning id into i;
  return jsonb_build_object('id', i);
end $$;
revoke all on function public.lm_retour_envoyer(text, text, jsonb) from public, anon;
grant execute on function public.lm_retour_envoyer(text, text, jsonb) to authenticated;

-- ── le muet : un lecteur muet lit, mais n'écrit plus (forum, messages) ───
create table if not exists public.lm_sanctions (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  jusqua  timestamptz not null,
  motif   text,
  par     uuid,
  cree    timestamptz not null default now(),
  leve    boolean not null default false
);
alter table public.lm_sanctions enable row level security;

create or replace function public.lm_muet_jusqua(u uuid) returns timestamptz
language sql stable security definer set search_path = public as $$
  select max(jusqua) from lm_sanctions where user_id = u and not leve and jusqua > now();
$$;
revoke all on function public.lm_muet_jusqua(uuid) from public, anon, authenticated;

create or replace function public.lm_muet_t() returns trigger language plpgsql security definer set search_path = public as $$
declare j timestamptz; a uuid;
begin
  -- (un CASE citant les deux colonnes échouerait : PL/pgSQL lit tous les champs de NEW qu'il nomme)
  if tg_table_name = 'direct_messages' then a := new.sender_id; else a := new.author_id; end if;
  j := lm_muet_jusqua(a);
  if j is not null then
    if j = 'infinity'::timestamptz then raise exception 'vous ne pouvez plus écrire sur Lire Marx';
    else raise exception 'vous ne pouvez plus écrire jusqu’au %', to_char(j at time zone 'Europe/Paris', 'DD/MM à HH24"h"MI'); end if;
  end if;
  return new;
end $$;
drop trigger if exists lm_muet on public.public_notes;
create trigger lm_muet before insert on public.public_notes for each row execute function public.lm_muet_t();
drop trigger if exists lm_muet on public.direct_messages;
create trigger lm_muet before insert on public.direct_messages for each row execute function public.lm_muet_t();

-- ── le journal de ce que font les administrateurs ───────────────────────
create table if not exists public.lm_admin_journal (
  id     bigint generated always as identity primary key,
  quoi   text not null,
  cible  uuid,
  detail jsonb not null default '{}'::jsonb,
  par    uuid default auth.uid(),
  cree   timestamptz not null default now()
);
alter table public.lm_admin_journal enable row level security;

-- ── les briques internes ────────────────────────────────────────────────
create or replace function public.lm_admin_garde() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not exists (select 1 from moderators where id = auth.uid()) then
    raise exception 'réservé aux administrateurs';
  end if;
end $$;
revoke all on function public.lm_admin_garde() from public, anon, authenticated;

create or replace function public.lm_noter(p_quoi text, p_cible uuid, p_detail jsonb) returns void
language sql security definer set search_path = public as $$
  insert into lm_admin_journal (quoi, cible, detail) values (p_quoi, p_cible, coalesce(p_detail, '{}'::jsonb));
$$;
revoke all on function public.lm_noter(text, uuid, jsonb) from public, anon, authenticated;

create or replace function public.lm_ms(t timestamptz) returns bigint language sql immutable as $$ select (extract(epoch from t) * 1000)::bigint $$;
create or replace function public.lm_jour(ms bigint) returns date language sql immutable as $$ select (to_timestamp(ms / 1000.0) at time zone 'Europe/Paris')::date $$;
create or replace function public.lm_jour_t(t timestamptz) returns date language sql stable as $$ select (t at time zone 'Europe/Paris')::date $$;
create or replace function public.lm_aujourdhui() returns date language sql stable as $$ select (now() at time zone 'Europe/Paris')::date $$;

-- un jour d'activité = un geste laissé en base ce jour-là (passage surligné, note publique,
-- soutien, message, chapitre fini, booster de cartes ouvert, carte obtenue) ou une connexion
create or replace function public.lm_activite() returns table (user_id uuid, jour date)
language sql stable security definer set search_path = public as $$
  select user_id, lm_jour(created) from annotations where created is not null
  union select author_id, lm_jour(created) from public_notes where created is not null
  union select voter_id, lm_jour(created) from note_votes where created is not null
  union select sender_id, lm_jour(created) from direct_messages where created is not null
  union select user_id, lm_jour_t(completed_at) from reading_progress where completed_at is not null
  union select user_id, jour from cartes_jours
  union select user_id, lm_jour(premiere) from cartes_collection where premiere is not null
  union select id, lm_jour_t(last_sign_in_at) from auth.users where last_sign_in_at is not null
$$;
revoke all on function public.lm_activite() from public, anon, authenticated;

create or replace function public.lm_qui(u uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when u is null then null else jsonb_build_object(
    'uid', u.id, 'pseudo', p.username, 'mail', u.email,
    'muet', lm_ms(lm_muet_jusqua(u.id)), 'admin', exists (select 1 from moderators m where m.id = u.id),
    'contre', (select count(*) from reports r join public_notes n on n.id = r.note_id where n.author_id = u.id)) end
  from auth.users u left join profiles p on p.id = u.id where u.id = lm_qui.u;
$$;
revoke all on function public.lm_qui(uuid) from public, anon, authenticated;

-- ── qui suis-je ─────────────────────────────────────────────────────────
create or replace function public.lm_admin_moi() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists (select 1 from moderators where id = auth.uid());
$$;

-- ── la santé du serveur, et les compteurs de l'accueil ──────────────────
create or replace function public.lm_admin_sante() returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r jsonb; lentes jsonb; tabs jsonb; req jsonb; auj date := lm_aujourdhui();
begin
  perform lm_admin_garde();
  select coalesce(jsonb_agg(jsonb_build_object('s', round(extract(epoch from now() - query_start)), 'etat', state, 'q', left(query, 300))), '[]')
    into lentes from pg_stat_activity
    where datname = current_database() and state <> 'idle' and query_start < now() - interval '5 seconds' and pid <> pg_backend_pid();
  select coalesce(jsonb_agg(x), '[]') into tabs from (
    select jsonb_build_object('t', c.relname, 'o', pg_total_relation_size(c.oid), 'l', greatest(c.reltuples, 0)::bigint) x
    from pg_class c join pg_namespace s on s.oid = c.relnamespace
    where s.nspname = 'public' and c.relkind = 'r' order by pg_total_relation_size(c.oid) desc limit 12) z;
  begin
    select coalesce(jsonb_agg(x), '[]') into req from (
      select jsonb_build_object('n', calls, 'moy', round(mean_exec_time::numeric, 1), 'total', round((total_exec_time / 1000)::numeric, 1), 'q', left(query, 240)) x
      from pg_stat_statements where query not ilike '%pg_stat%' order by total_exec_time desc limit 12) z;
  exception when others then req := '[]'; end;
  r := jsonb_build_object(
    'maintenant', lm_ms(now()),
    'base', jsonb_build_object(
      'taille', pg_database_size(current_database()),
      'connexions', (select count(*) from pg_stat_activity where datname = current_database()),
      'actives', (select count(*) from pg_stat_activity where datname = current_database() and state = 'active'),
      'max', current_setting('max_connections')::int,
      'cache', (select round(100.0 * sum(blks_hit) / nullif(sum(blks_hit) + sum(blks_read), 0), 2) from pg_stat_database where datname = current_database()),
      'lentes', lentes, 'tables', tabs),
    'requetes', req,
    'site', jsonb_build_object(
      'comptes', (select count(*) from auth.users),
      'comptes24', (select count(*) from auth.users where created_at > now() - interval '1 day'),
      'comptes7', (select count(*) from auth.users where created_at > now() - interval '7 days'),
      'actifs1', (select count(distinct user_id) from lm_activite() where jour = auj),
      'actifs7', (select count(distinct user_id) from lm_activite() where jour > auj - 7),
      'signalements', (select count(*) from reports where statut = 'nouveau'),
      'retours', (select count(*) from lm_retours where statut = 'nouveau')));
  return r;
end $$;

-- ── l'activité : séries jour par jour et bilans ─────────────────────────
create or replace function public.lm_admin_stats(p_jours int default 30) returns jsonb
language plpgsql security definer set search_path = public as $$
declare nj int := least(greatest(coalesce(p_jours, 30), 7), 365);   -- p_jours = 0 : tout, depuis le premier compte
 auj date := lm_aujourdhui(); d0 date; serie jsonb; r jsonb;
begin
  perform lm_admin_garde();
  if coalesce(p_jours, 30) <= 0 then   -- 0 : depuis la création du site (le premier compte)
    select least(lm_jour_t(min(created_at)), auj - 6) into d0 from auth.users; nj := auj - d0 + 1;
  else d0 := auj - (nj - 1); end if;
  create temp table if not exists _lm_act (user_id uuid, jour date) on commit drop;
  truncate _lm_act; insert into _lm_act select * from lm_activite() where jour >= least(d0, auj - 30);
  select jsonb_agg(jsonb_build_object(
      'j', to_char(j, 'YYYY-MM-DD'),
      'inscrits', (select count(*) from auth.users where lm_jour_t(created_at) = j),
      'comptes', (select count(*) from auth.users where lm_jour_t(created_at) <= j),
      'actifs', (select count(distinct user_id) from _lm_act a where a.jour = j),
      'passages', (select count(*) from annotations where lm_jour(created) = j),
      'notes', (select count(*) from public_notes where lm_jour(created) = j),
      'messages', (select count(*) from direct_messages where lm_jour(created) = j),
      'chapitres', (select count(*) from reading_progress where completed_at is not null and lm_jour_t(completed_at) = j),
      'boosters', (select coalesce(sum(ouverts), 0) from cartes_jours where jour = j)
    ) order by j)
    into serie from generate_series(d0, auj, interval '1 day') g(j);
  r := jsonb_build_object(
    'jours', nj, 'serie', serie,
    'lecteurs', jsonb_build_object(
      'comptes', (select count(*) from auth.users),
      'pseudos', (select count(*) from profiles where coalesce(username, '') <> ''),
      'confirmes', (select count(*) from auth.users where email_confirmed_at is not null),
      'actifs1', (select count(distinct user_id) from _lm_act where jour = auj),
      'actifs7', (select count(distinct user_id) from _lm_act where jour > auj - 7),
      'actifs30', (select count(distinct user_id) from _lm_act where jour > auj - 30),
      'anciens', (select count(*) from auth.users where created_at < now() - interval '7 days'),
      'revenus', (select count(distinct a.user_id) from _lm_act a join auth.users u on u.id = a.user_id
                   where u.created_at < now() - interval '7 days' and a.jour > auj - 7)),
    'lecture', jsonb_build_object(
      'passages', (select count(*) from annotations),
      'annotes', (select count(*) from annotations where coalesce(note, '') <> ''),
      'surligneurs', (select count(distinct user_id) from annotations),
      'chapitres', (select count(*) from reading_progress where completed),
      'lecteurs', (select count(distinct user_id) from reading_progress where completed),
      'oeuvres', (select coalesce(jsonb_agg(x order by (x->>'chapitres')::int desc, (x->>'passages')::int desc), '[]') from (
        select jsonb_build_object('w', w,
          'chapitres', (select count(*) from reading_progress where work = w and completed),
          'lecteurs', (select count(distinct user_id) from reading_progress where work = w),
          'passages', (select count(*) from annotations where work = w),
          'notes', (select count(*) from public_notes where work = w)) x
        from (select work w from reading_progress union select work from annotations union select work from public_notes where work is not null) o) z)),
    'forum', jsonb_build_object(
      'notes', (select count(*) from public_notes where parent_id is null),
      'reponses', (select count(*) from public_notes where parent_id is not null),
      'masquees', (select count(*) from public_notes where hidden),
      'auteurs', (select count(distinct author_id) from public_notes),
      'soutiens', (select count(*) from note_votes),
      'signalements', (select count(*) from reports)),
    'messages', jsonb_build_object(
      'total', (select count(*) from direct_messages),
      'periode', (select count(*) from direct_messages where lm_jour(created) >= d0),
      'conversations', (select count(distinct least(sender_id, recipient_id)::text || greatest(sender_id, recipient_id)::text) from direct_messages),
      'ecrivains', (select count(distinct sender_id) from direct_messages),
      'contacts', (select count(*) from contacts)),
    'cartes', jsonb_build_object(
      'joueurs', (select count(distinct user_id) from cartes_collection),
      'exemplaires', (select coalesce(sum(n), 0) from cartes_collection),
      'distinctes', (select count(distinct carte) from cartes_collection),
      'catalogue', (select count(*) from cartes_catalogue where actif),
      'shiny', (select coalesce(sum(tetes), 0) from cartes_collection),
      'legendes', (select count(*) from cartes_collection c join cartes_catalogue k on k.id = c.carte where k.r >= 4),
      'boosters', (select coalesce(sum(ouverts), 0) from cartes_jours),
      'reserve', (select coalesce(sum(boosters), 0) from cartes_reserve),
      'echanges', (select coalesce(jsonb_object_agg(statut, k), '{}') from (select statut, count(*) k from cartes_echanges group by statut) e),
      'vitrines', (select count(distinct user_id) from cartes_vitrine),
      'favoris', (select count(*) from cartes_favoris),
      'collectionneurs', (select coalesce(jsonb_agg(x), '[]') from (
        select jsonb_build_object('p', coalesce(p.username, 'sans pseudo'), 'n', count(*)) x
        from cartes_collection c left join profiles p on p.id = c.user_id group by c.user_id, p.username order by count(*) desc limit 5) z)));
  return r;
end $$;

-- ── la rétention : une ligne par lecteur, sans identifiant ──────────────
create or replace function public.lm_admin_retention() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform lm_admin_garde();
  return jsonb_build_object('auj', to_char(lm_aujourdhui(), 'YYYY-MM-DD'), 'joueurs', coalesce((
    select jsonb_agg(jsonb_build_array(to_char(d0, 'YYYY-MM-DD'), coalesce(ec, '[]'::jsonb), 'mail') order by d0)
    from (select u.id, lm_jour_t(u.created_at) d0,
            (select jsonb_agg(distinct (a.jour - lm_jour_t(u.created_at))) from lm_activite() a where a.user_id = u.id and a.jour > lm_jour_t(u.created_at)) ec
          from auth.users u) z), '[]'));
end $$;

-- ── les lecteurs : la liste, la fiche ───────────────────────────────────
create or replace function public.lm_admin_lecteurs() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform lm_admin_garde();
  return coalesce((select jsonb_agg(jsonb_build_object(
      'uid', u.id, 'pseudo', p.username, 'mail', u.email, 'inscrit', lm_ms(u.created_at),
      'vu', (select to_char(max(jour), 'YYYY-MM-DD') from lm_activite() a where a.user_id = u.id),
      'passages', (select count(*) from annotations where user_id = u.id),
      'notes', (select count(*) from public_notes where author_id = u.id),
      'chapitres', (select count(*) from reading_progress where user_id = u.id and completed),
      'cartes', (select count(*) from cartes_collection where user_id = u.id),
      'messages', (select count(*) from direct_messages where sender_id = u.id),
      'confirme', u.email_confirmed_at is not null,
      'muet', lm_ms(lm_muet_jusqua(u.id)),
      'admin', exists (select 1 from moderators m where m.id = u.id)) order by u.created_at desc)
    from auth.users u left join profiles p on p.id = u.id), '[]');
end $$;

create or replace function public.lm_admin_lecteur(p_uid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u record; r jsonb;
begin
  perform lm_admin_garde();
  select au.*, p.username, p.bio, p.avatar_url into u from auth.users au left join profiles p on p.id = au.id where au.id = p_uid;
  if not found then raise exception 'lecteur introuvable'; end if;
  r := jsonb_build_object(
    'uid', u.id, 'pseudo', u.username, 'mail', u.email, 'bio', u.bio, 'avatar', u.avatar_url,
    'inscrit', lm_ms(u.created_at), 'connexion', lm_ms(u.last_sign_in_at), 'confirme', u.email_confirmed_at is not null,
    'methode', coalesce(u.raw_app_meta_data->>'provider', 'email'),
    'vu', (select to_char(max(jour), 'YYYY-MM-DD') from lm_activite() a where a.user_id = u.id),
    'jours30', (select count(distinct jour) from lm_activite() a where a.user_id = u.id and a.jour > lm_aujourdhui() - 30),
    'jours', (select count(distinct jour) from lm_activite() a where a.user_id = u.id),
    'muet', lm_ms(lm_muet_jusqua(u.id)), 'admin', exists (select 1 from moderators m where m.id = u.id),
    'passages', (select count(*) from annotations where user_id = u.id),
    'annotes', (select count(*) from annotations where user_id = u.id and coalesce(note, '') <> ''),
    'chapitres', (select count(*) from reading_progress where user_id = u.id and completed),
    'oeuvres', (select coalesce(jsonb_agg(jsonb_build_object('w', work, 'n', k) order by k desc), '[]') from (
      select work, count(*) k from reading_progress where user_id = u.id and completed group by work) z),
    'notes', (select count(*) from public_notes where author_id = u.id),
    'soutiens', (select count(*) from note_votes where voter_id = u.id),
    'messages', (select count(*) from direct_messages where sender_id = u.id),
    'contacts', (select count(*) from contacts where user_id = u.id),
    'cartes', (select count(*) from cartes_collection where user_id = u.id),
    'exemplaires', (select coalesce(sum(n), 0) from cartes_collection where user_id = u.id),
    'shiny', (select coalesce(sum(tetes), 0) from cartes_collection where user_id = u.id),
    'legendes', (select count(*) from cartes_collection c join cartes_catalogue k on k.id = c.carte where c.user_id = u.id and k.r >= 4),
    'reserve', (select boosters from cartes_reserve where user_id = u.id),
    'contre', (select count(*) from reports r join public_notes n on n.id = r.note_id where n.author_id = u.id),
    'dernieres', (select coalesce(jsonb_agg(x order by (x->>'cree')::bigint desc), '[]') from (
      select jsonb_build_object('id', id, 'w', work, 'parent', parent_id, 't', left(body, 300), 'cree', created, 'cache', hidden) x
      from public_notes where author_id = u.id order by created desc limit 8) z),
    'retours', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'genre', genre, 'statut', statut, 'texte', texte, 'cree', lm_ms(cree)) order by cree desc), '[]') from lm_retours where user_id = u.id),
    'sanctions', (select coalesce(jsonb_agg(jsonb_build_object('cree', lm_ms(cree), 'jusqua', case when jusqua = 'infinity' then 9e15::bigint else lm_ms(jusqua) end, 'motif', motif, 'leve', leve) order by cree desc), '[]') from lm_sanctions where user_id = u.id),
    'journal', (select coalesce(jsonb_agg(jsonb_build_object('quoi', j.quoi, 'detail', j.detail, 'cree', lm_ms(j.cree), 'par', p.username) order by j.cree desc), '[]')
                from lm_admin_journal j left join profiles p on p.id = j.par where j.cible = u.id));
  return r;
end $$;

-- ── le muet ─────────────────────────────────────────────────────────────
create or replace function public.lm_admin_sanctionner(p_uid uuid, p_jours int, p_motif text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare j timestamptz;
begin
  perform lm_admin_garde();
  if exists (select 1 from moderators where id = p_uid) then raise exception 'un administrateur ne se sanctionne pas'; end if;
  j := case when p_jours is null then 'infinity'::timestamptz else now() + make_interval(days => greatest(p_jours, 1)) end;
  insert into lm_sanctions (user_id, jusqua, motif, par) values (p_uid, j, left(p_motif, 300), auth.uid());
  perform lm_noter('muet', p_uid, jsonb_build_object('jusqua', case when p_jours is null then null else lm_ms(j) end, 'motif', p_motif));
  return lm_qui(p_uid);
end $$;

create or replace function public.lm_admin_lever(p_uid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform lm_admin_garde();
  update lm_sanctions set leve = true where user_id = p_uid and not leve;
  perform lm_noter('lever', p_uid, '{}');
  return lm_qui(p_uid);
end $$;

-- ── la modération : signalements, notes du forum, muets ─────────────────
create or replace function public.lm_signalement_json(r public.reports) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'k', 's', 'id', r.id, 'genre', 'signalement', 'texte', r.reason, 'statut', r.statut, 'traite', coalesce(r.resolved, false),
    'priorite', r.priorite, 'ordre', r.ordre, 'note', r.note, 'cree', r.created, 'maj', coalesce(r.maj, r.created),
    'de', lm_qui(r.reporter_id), 'contre', lm_qui(n.author_id),
    'cible', case when n.id is null then null else jsonb_build_object('id', n.id, 'w', n.work, 'section', n.section, 'parent', n.parent_id,
      'quote', left(n.quote, 400), 't', left(n.body, 1200), 'cree', n.created, 'cache', n.hidden,
      'racine', (select jsonb_build_object('id', p.id, 't', left(p.body, 400)) from public_notes p where p.id = n.parent_id)) end)
  from (select 1) x left join public_notes n on n.id = r.note_id;
$$;
revoke all on function public.lm_signalement_json(public.reports) from public, anon, authenticated;

create or replace function public.lm_admin_moderation(p_tous boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform lm_admin_garde();
  return jsonb_build_object(
    'ouverts', (select count(*) from reports where statut not in ('fait','rejete')),
    'liste', (select coalesce(jsonb_agg(lm_signalement_json(r) order by r.created desc), '[]') from reports r
              where p_tous or r.statut not in ('fait','rejete')),
    'notes', (select coalesce(jsonb_agg(x order by (x->>'cree')::bigint desc), '[]') from (
      select jsonb_build_object('id', n.id, 'w', n.work, 'parent', n.parent_id, 'quote', left(n.quote, 300), 't', left(n.body, 600),
        'cree', n.created, 'cache', n.hidden, 'auteur', lm_qui(n.author_id),
        'signale', (select count(*) from reports where note_id = n.id)) x
      from public_notes n order by n.created desc limit 60) z),
    'muets', (select coalesce(jsonb_agg(lm_qui(user_id) || jsonb_build_object('motif', motif)), '[]') from (
      select distinct on (user_id) user_id, motif from lm_sanctions where not leve and jusqua > now() order by user_id, cree desc) z));
end $$;

create or replace function public.lm_admin_note_masquer(p_id text, p_cache boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform lm_admin_garde();
  update public_notes set hidden = coalesce(p_cache, true) where id = p_id;
  if not found then raise exception 'note introuvable'; end if;
  perform lm_noter(case when p_cache then 'masquer' else 'retablir' end, (select author_id from public_notes where id = p_id), jsonb_build_object('note', p_id));
end $$;

create or replace function public.lm_admin_signalement_traiter(p_id text, p_action text, p_jours int default null) returns void
language plpgsql security definer set search_path = public as $$
declare r public.reports; a uuid;
begin
  perform lm_admin_garde();
  select * into r from reports where id = p_id for update;
  if not found then raise exception 'signalement introuvable'; end if;
  select author_id into a from public_notes where id = r.note_id;
  if p_action = 'rouvrir' then update reports set statut = 'nouveau', maj = lm_ms(now()) where id = p_id; return; end if;
  if p_action = 'masquer' then update public_notes set hidden = true where id = r.note_id;
  elsif p_action = 'muet' then
    if a is null then raise exception 'auteur introuvable'; end if;
    perform lm_admin_sanctionner(a, p_jours, 'signalement ' || p_id);
  elsif p_action <> 'classer' then raise exception 'geste inconnu';
  end if;
  update reports set statut = case when p_action = 'classer' then 'rejete' else 'fait' end, maj = lm_ms(now()) where id = p_id;
  perform lm_noter('signalement', a, jsonb_build_object('id', p_id, 'de', r.statut, 'vers', case when p_action = 'classer' then 'rejete' else 'fait' end, 'geste', p_action));
end $$;

-- ── les tâches (Kanban) : signalements, bugs et idées ───────────────────
create or replace function public.lm_admin_taches(p_jours int default 30) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform lm_admin_garde();
  return jsonb_build_object('maintenant', lm_ms(now()), 'taches',
    coalesce((select jsonb_agg(lm_signalement_json(r)) from reports r
      where r.statut not in ('fait','rejete') or coalesce(r.maj, r.created) > lm_ms(now() - make_interval(days => p_jours))), '[]')
    || coalesce((select jsonb_agg(jsonb_build_object('k', 'r', 'id', t.id, 'genre', t.genre, 'texte', t.texte, 'statut', t.statut,
        'priorite', t.priorite, 'ordre', t.ordre, 'note', t.note, 'cree', lm_ms(t.cree), 'maj', lm_ms(t.maj), 'contexte', t.contexte,
        'pseudo', p.username, 'mail', u.email))
      from lm_retours t left join auth.users u on u.id = t.user_id left join profiles p on p.id = t.user_id
      where t.statut not in ('fait','rejete') or t.maj > now() - make_interval(days => p_jours)), '[]'));
end $$;

create or replace function public.lm_admin_tache_maj(p_k text, p_id text, p_statut text default null, p_priorite int default null,
  p_ordre double precision default null, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
declare avant text;
begin
  perform lm_admin_garde();
  if p_statut is not null and p_statut not in ('nouveau','vu','en_cours','fait','rejete') then raise exception 'statut inconnu'; end if;
  if p_k = 's' then
    select statut into avant from reports where id = p_id;
    update reports set statut = coalesce(p_statut, statut), priorite = coalesce(least(greatest(p_priorite, 0), 3), priorite),
      ordre = coalesce(p_ordre, ordre), note = case when p_note is null then note else nullif(btrim(p_note), '') end, maj = lm_ms(now()) where id = p_id;
  elsif p_k = 'r' then
    select statut into avant from lm_retours where id = p_id::bigint;
    update lm_retours set statut = coalesce(p_statut, statut), priorite = coalesce(least(greatest(p_priorite, 0), 3), priorite),
      ordre = coalesce(p_ordre, ordre), note = case when p_note is null then note else nullif(btrim(p_note), '') end, maj = now() where id = p_id::bigint;
  else raise exception 'tâche inconnue'; end if;
  if not found then raise exception 'tâche introuvable'; end if;
  if p_statut is not null and p_statut is distinct from avant then
    perform lm_noter(case when p_k = 's' then 'signalement' else 'retour' end, null, jsonb_build_object('id', p_id, 'de', avant, 'vers', p_statut));
  end if;
end $$;

-- ── les accès ───────────────────────────────────────────────────────────
create or replace function public.lm_admin_acces() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform lm_admin_garde();
  return coalesce((select jsonb_agg(jsonb_build_object('uid', m.id, 'moi', m.id = auth.uid(), 'pseudo', p.username, 'mail', u.email,
      'depuis', lm_ms(m.depuis), 'par', pp.username) order by m.depuis)
    from moderators m left join auth.users u on u.id = m.id left join profiles p on p.id = m.id left join profiles pp on pp.id = m.par), '[]');
end $$;

create or replace function public.lm_admin_ajouter(p_qui text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v uuid; q text := btrim(coalesce(p_qui, ''));
begin
  perform lm_admin_garde();
  select id into v from auth.users where lower(email) = lower(q);
  if v is null then select id into v from profiles where lower(username) = lower(q); end if;
  if v is null then raise exception 'aucun compte avec cet e-mail ou ce pseudo'; end if;
  insert into moderators (id, depuis, par) values (v, now(), auth.uid()) on conflict (id) do nothing;
  perform lm_noter('admin_ajout', v, '{}');
  return lm_admin_acces();
end $$;

create or replace function public.lm_admin_retirer(p_uid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform lm_admin_garde();
  if (select count(*) from moderators) <= 1 then raise exception 'il faut garder au moins un administrateur'; end if;
  delete from moderators where id = p_uid;
  perform lm_noter('admin_retrait', p_uid, '{}');
  return lm_admin_acces();
end $$;

-- ── le journal ──────────────────────────────────────────────────────────
create or replace function public.lm_admin_journal_lire(p_limite int default 300) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform lm_admin_garde();
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('id', j.id, 'quoi', j.quoi, 'detail', j.detail, 'cree', lm_ms(j.cree), 'par', p.username,
      'cible', case when j.cible is null then null else jsonb_build_object('uid', j.cible, 'pseudo', c.username) end) x
    from lm_admin_journal j left join profiles p on p.id = j.par left join profiles c on c.id = j.cible
    order by j.cree desc limit least(greatest(p_limite, 1), 1000)) z), '[]');
end $$;

-- ── les droits : les fonctions de la console, aux connectés seulement (elles vérifient elles-mêmes) ──
do $$ declare f text; begin
  foreach f in array array[
    'lm_admin_moi()', 'lm_admin_sante()', 'lm_admin_stats(int)', 'lm_admin_retention()', 'lm_admin_lecteurs()', 'lm_admin_lecteur(uuid)',
    'lm_admin_sanctionner(uuid, int, text)', 'lm_admin_lever(uuid)', 'lm_admin_moderation(boolean)', 'lm_admin_note_masquer(text, boolean)',
    'lm_admin_signalement_traiter(text, text, int)', 'lm_admin_taches(int)', 'lm_admin_tache_maj(text, text, text, int, double precision, text)',
    'lm_admin_acces()', 'lm_admin_ajouter(text)', 'lm_admin_retirer(uuid)', 'lm_admin_journal_lire(int)']
  loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;
