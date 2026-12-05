# Byte Curious

*Stay curious. Stay current.*
A little taste of what's next: your weekly serving of emerging technology.

A lightweight internal web app where innovation-team members submit a weekly check-in (accomplishments, goals, blockers) and rate the new AI tools and emerging technologies they evaluated that week. Submissions are stored in Supabase, so they persist and are shared across users, and can be viewed on a dashboard and exported as CSV or JSON.

> Status: in progress.

## Stack
- Front end: static HTML, CSS and JavaScript (hosted on GitHub Pages)
- Database: Supabase (Postgres), table `checkins`, set up with `supabase/schema.sql`

## Project folders
- `index.html`: the app (check-in form + The Kitchen Board dashboard)
- `css/styles.css`: styling (palette from the Daily Yolk references; fonts Yellowtail, Titan One, Outfit)
- `js/app.js`: form logic, validation, saving/loading via the Supabase REST API, CSV/JSON export
- `js/config.js`: Supabase project URL and publishable key
- `supabase/schema.sql`: database table and access rules (paste into Supabase SQL Editor)
- `design/`: palette and font-pairing previews

## Run it locally
Any static web server works, for example from the project folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Export format
- **CSV**: one row per tool evaluated; the check-in fields repeat on each row. A check-in with no new tools gets one row.
- **JSON**: one object per check-in, with its tools nested and each tool's rating label included.

## Roles
Jess sets the direction and creative direction. Claude (Claude Code) builds what Jess directs.
