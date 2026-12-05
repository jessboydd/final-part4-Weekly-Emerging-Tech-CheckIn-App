# Byte Curious

*Stay curious. Stay current.*
A little taste of what's next: your weekly serving of emerging technology.

A lightweight internal web app where innovation-team members submit a weekly check-in (accomplishments, goals, blockers) and rate the new AI tools and emerging technologies they evaluated that week. Submissions are stored in Supabase, so they persist and are shared across users, and can be viewed on a dashboard and exported as CSV or JSON.

> Status: in progress.

## Stack
- Front end: static HTML, CSS and JavaScript (hosted on GitHub Pages)
- Database: Supabase (Postgres), table `checkins`, set up with `supabase/schema.sql`

## Project folders
- `supabase/schema.sql`: database table and access rules (paste into Supabase SQL Editor)
- `design/`: palette and font-pairing previews

## Roles
Jess sets the direction and creative direction. Claude (Claude Code) builds what Jess directs.
