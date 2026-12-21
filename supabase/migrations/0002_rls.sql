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
