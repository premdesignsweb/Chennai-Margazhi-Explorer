-- Chennai Music Season Explorer: core schema. Text ids (slugs) keep seeding and upserts deterministic.
create extension if not exists pg_trgm;

create table if not exists seasons (
  id text primary key,
  name text not null,
  start_date date not null,
  end_date date not null,
  status text not null default 'published' check (status in ('published','draft')),
  note text,
  check (end_date >= start_date)
);

create table if not exists organizers (
  id text primary key, name text not null unique, website text, source_url text
);

create table if not exists venues (
  id text primary key, name text not null, address text, locality text,
  latitude double precision, longitude double precision, website text, map_url text,
  source_url text, last_verified_at date,
  check ((latitude is null) = (longitude is null))
);

create table if not exists halls (
  id text primary key, venue_id text not null references venues(id) on delete cascade, name text not null,
  unique (venue_id, name)
);

create table if not exists artistes (
  id text primary key, name text not null, alt_names text[] not null default '{}',
  biography text, image_url text, source_url text
);

create table if not exists specializations (
  id text primary key, name text not null unique, category text not null check (category in ('vocal','instrument','type'))
);

create table if not exists artiste_specializations (
  artiste_id text not null references artistes(id) on delete cascade,
  specialization_id text not null references specializations(id) on delete cascade,
  primary key (artiste_id, specialization_id)
);

create table if not exists sources (
  id text primary key, name text not null, url text not null, source_type text not null,
  last_crawled_at timestamptz, crawl_status text
);

create table if not exists concerts (
  id text primary key,
  season_id text not null references seasons(id),
  venue_id text references venues(id),
  hall_id text references halls(id),
  organizer_id text references organizers(id),
  title text not null,
  date date not null,
  start_time time,
  end_time time,
  admission_type text not null default 'unknown' check (admission_type in ('free','paid','unknown')),
  ticket_price text,
  booking_url text,
  description text,
  status text not null default 'scheduled' check (status in ('scheduled','cancelled','rescheduled','tentative')),
  verification_status text not null default 'imported' check (verification_status in ('imported','verified','sample','unverified')),
  source_id text references sources(id),
  source_url text,
  raw_text text,
  festival text,
  external_key text not null unique,      -- duplicate prevention: one row per source/date/time/venue
  last_verified_at timestamptz
);

create table if not exists concert_artistes (
  concert_id text not null references concerts(id) on delete cascade,
  artiste_id text not null references artistes(id) on delete cascade,
  role text not null default 'main' check (role in ('main','accompanist')),
  instrument text,
  position int not null default 0,
  primary key (concert_id, artiste_id, position)
);

create table if not exists concert_categories (
  concert_id text not null references concerts(id) on delete cascade,
  specialization_id text not null references specializations(id) on delete cascade,
  primary key (concert_id, specialization_id)
);

create table if not exists caterers (
  id text primary key, name text not null, contact text, website text
);

create table if not exists catering_assignments (
  id text primary key, venue_id text not null references venues(id) on delete cascade,
  caterer_id text not null references caterers(id) on delete cascade,
  start_date date, end_date date, timings text, source_url text, last_verified_at date
);

create table if not exists daily_menus (
  id text primary key, catering_assignment_id text not null references catering_assignments(id) on delete cascade,
  menu_date date not null, meal_type text not null check (meal_type in ('breakfast','lunch','snacks','dinner')), source_url text,
  unique (catering_assignment_id, menu_date, meal_type)
);

create table if not exists menu_items (
  id text primary key, daily_menu_id text not null references daily_menus(id) on delete cascade, name text not null, price text
);

create table if not exists crawl_logs (
  id bigint generated always as identity primary key,
  source_id text references sources(id), started_at timestamptz not null default now(), completed_at timestamptz,
  records_found int default 0, records_inserted int default 0, errors jsonb default '[]'::jsonb
);

-- Indexes for the common queries (by season/date, venue, artiste, fuzzy name search)
create index if not exists concerts_season_date_idx on concerts (season_id, date, start_time);
create index if not exists concerts_date_idx on concerts (date);
create index if not exists concerts_venue_date_idx on concerts (venue_id, date);
create index if not exists concert_artistes_artiste_idx on concert_artistes (artiste_id);
create index if not exists concert_categories_spec_idx on concert_categories (specialization_id);
create index if not exists artistes_name_trgm_idx on artistes using gin (name gin_trgm_ops);
create index if not exists concerts_title_trgm_idx on concerts using gin (title gin_trgm_ops);
create index if not exists daily_menus_date_idx on daily_menus (menu_date);
-- Row Level Security: the public (anon) key can only READ. All writes go through the service-role key
-- (server-side scripts and, in the next stage, the admin dashboard), which bypasses RLS.
do $$
declare t text;
begin
  foreach t in array array['seasons','organizers','venues','halls','artistes','specializations','artiste_specializations',
    'concerts','concert_artistes','concert_categories','caterers','catering_assignments','daily_menus','menu_items']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select to anon, authenticated using (true)', t);
  end loop;
end $$;

-- Internal tables: RLS on, no policies, so only the service role can touch them.
alter table sources enable row level security;
alter table crawl_logs enable row level security;

-- Hide draft seasons from the public.
drop policy if exists "public read" on seasons;
create policy "public read" on seasons for select to anon, authenticated using (status = 'published');
