# Chennai Music Season Explorer

A website that gathers the Chennai December music season into one place: concerts, artistes, sabhas (venues), instruments, a calendar, a map and sabha canteens. Built with Next.js, TypeScript, Tailwind CSS, Supabase (PostgreSQL), Leaflet/OpenStreetMap and Lucide icons. The interface is available in English, Tamil and Hindi, with light and dark themes.

**Status: stages 1 and 2 of 3.** Public site, database, and a first PDF importer are done. Remaining crawlers, the itinerary and the admin dashboard come next.

## What is real data and what is not

- Concert data comes only from the published schedules it is imported from. Every concert shows its source link and the date the source was checked. Nothing is invented.
- The repository ships with an **excerpt** of one real schedule (Sri Parthasarathy Swami Sabha, from the Mylapore Times PDF): 33 concerts, 17 to 20 December 2026 plus part of the January series. Run the live import (below) to get the full PDFs.
- Concerts are labelled **From published schedule** until an admin marks them **Verified**. Labels for **Sample data** and **Unverified** exist, but no sample data is included.
- Lines the parser cannot read with confidence (lecture-demonstrations with panels, free-form lines) are kept as published text and marked for review. No performers are guessed for them.
- **Venue coordinates are not included.** Only addresses printed in the schedules are stored. Run `npm run geocode` to look positions up on OpenStreetMap, then check them. Until then the map page lists venues with an OpenStreetMap search link.
- **Catering and menus: nothing has been found for 2026-27 yet**, so the canteens page says "Daily menu not yet announced". The database tables and pages are ready for when real menus are added.
- Sources checked so far: Mylapore Times schedule PDFs (Sri Parthasarathy Swami Sabha and the Paddhathi Music Fest PDF, the latter not yet imported). Sources identified but not yet built: iCarnatic season calendar, chennaidecemberseason.com (image schedules, need OCR), individual sabha sites. **Coverage of all sabhas has not been verified.**

## Run it on your computer (beginner guide)

1. **Install Node.js 22 or newer** from https://nodejs.org (choose the LTS download). Check with `node -v` in a terminal.
2. **Open the project in VS Code.** Install VS Code from https://code.visualstudio.com, then File > Open Folder and choose `chennai-margazhi-explorer`. Open the terminal with Terminal > New Terminal.
3. **Install packages:** `npm install`
4. **Start the website:** `npm run dev`, then open http://localhost:3000. It works right away using the JSON files in `data/`, with no Supabase needed.

Useful commands: `npm run build` (production build), `npm run lint`, `npm test`, `npm run typecheck`.

## Connect Supabase (the database)

1. Create a free account at https://supabase.com and click **New project**. Save the database password.
2. In the project, open **SQL Editor > New query**, paste the whole of `supabase/schema.sql` and click **Run**. This creates the tables, indexes and read-only security rules.
3. Open **Project Settings > API**. Copy the project URL, the `anon` key and the `service_role` key.
4. In VS Code, copy `.env.example` to a new file named `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from step 3
   - `SUPABASE_SERVICE_ROLE_KEY` (secret: never share it or put it in GitHub)
   - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
5. Load the data: `npm run seed` (add `-- --dry-run` first to preview counts).
6. Restart `npm run dev`. The footer now says "Data source: Supabase".

The public key can only read data. Writes need the service-role key, which stays on your machine and on Vercel's server settings.

## Import the concert schedules

| Command | What it does |
| --- | --- |
| `npm run import:fixture` | Parses the saved excerpt (works offline) and writes `data/imported/*.json` |
| `npm run import:dry-run` | Same, but only prints what was found; writes nothing |
| `npm run import:live` | Downloads the real PDFs (checks robots.txt, waits between requests), parses and writes |
| `npm run import:live:dry` | Live download, but prints only |
| `npm run seed` | Pushes `data/` into Supabase |
| `npm run geocode` | Looks up venue coordinates on OpenStreetMap (1 request per second) |

Typical update: `npm run import:live`, check the printed warnings, then `npm run seed`. If a download fails, the existing data is left untouched.

When the importer prints "Venue line not matched to a known venue", add that venue to `data/base/venues.json` (with an `aliases` list matching the schedule's wording) and run it again. Concerts with no matched venue show "Not announced".

## Seasons: nothing is hardcoded to 2026-27

Seasons are rows in the `seasons` table (or `data/base/seasons.json`). To add a season, add a row with a start and end date. The site picks the running season by the Asia/Kolkata date, otherwise the next upcoming one, otherwise the latest. Visitors can switch seasons from the header, and the Archive page lists them all. A season with no concerts shows "Schedules for this season have not been announced yet" instead of anything invented. An admin screen for seasons arrives in the next stage.

## Put it on GitHub and Vercel

1. Create a free account at https://github.com and make a **New repository** (leave it empty, no README).
2. In the VS Code terminal run:
   ```
   git init
   git add .
   git commit -m "First version"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/chennai-margazhi-explorer.git
   git push -u origin main
   ```
   `.env.local` is ignored by git, so your keys are not uploaded. Check that it does not appear on GitHub.
3. Create a free account at https://vercel.com, click **Add New > Project**, and import the GitHub repository. Vercel detects Next.js by itself.
4. Before deploying, open **Environment Variables** and add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_SITE_URL` (your Vercel address). Add `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` too if you will use them there. Click **Deploy**.
5. **Updating data later:** run the import and seed on your computer, which updates Supabase. The site reads fresh data within about five minutes, with no redeploy. Scheduled automatic crawling arrives in the next stage.

## How it is organised

```
data/base          curated seasons, venues, organisers, instrument/type list
data/imported      importer output, one file per source
data/fixtures      saved source text for offline tests
scripts/           parsers, importers, validation, seed, geocode
src/app            pages (concerts, artistes, venues, instruments, calendar, map, canteens, archive)
src/lib            data loading, filtering, Asia/Kolkata date logic, translations
src/locales        en.json, ta.json, hi.json
supabase           migrations and schema.sql
```

- The site reads from Supabase when the keys are set and from `data/` otherwise, through one code path (`src/lib/data`).
- Filters live in the page address, so a filtered view can be shared and works without JavaScript. The map loads in the browser only.
- Add a new schedule PDF by adding an entry to `scripts/sources/mylapore-times.ts`. A new kind of source gets its own importer next to `scripts/importers/mylapore-times.ts`.
- Translations: add keys to all three files in `src/locales`. Artiste names and concert titles are shown as published.

## Known limits of this stage

- The whole season is loaded into memory per server (cached 5 minutes) and filtered there. That is fine for thousands of concerts; very large data will need database-side filtering and pagination.
- The Supabase connection and `npm run import:live` could not be run in the environment where this was built (no access to those services). They are written against the documented APIs and covered by the offline parser tests, but have not been run against the live PDFs or a live database. Treat your first run as a test and read the warnings.
- Search is submit-based (no live typing search yet). Not yet built: favourites and itinerary, admin dashboard, other crawlers and OCR, scheduled crawling, venue photos, artiste biographies.
- The artiste directory merges spelling variants conservatively (ignoring titles and spacing). Two different people with the same name would be merged; fix duplicates in the admin dashboard once it exists.
