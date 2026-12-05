# Byte Curious

*Stay curious. Stay current.*

A lightweight internal web app for the innovation team. Employees submit a **weekly check-in** (accomplishments, goals, blockers) and rate the **new AI tools and emerging technologies** they evaluated that week. Every submission is saved to a shared online database, so it persists and is visible to everyone who opens the app. The dashboard shows all submissions and exports them as CSV or JSON.

**Live app:** https://jessboydd.github.io/final-part4-Weekly-Emerging-Tech-CheckIn-App/

**Data storage:** Data is stored in a Supabase database (the database option); CSV and JSON files are available as exports.

## Tutorial

To submit a check-in, open the live app and stay on the **Check-In** tab. Under *About you*, enter your name and your team or department. Under *Weekly status*, fill in your weekly accomplishments, your goals for the upcoming week, and any major challenges or blockers. Under *New Tools or Technologies Evaluated*, enter each tool's name, a short description, an optional link and a 1–5 star rating (5 = Must adopt, 4 = Worth exploring, 3 = Has potential, 2 = Limited value, 1 = Not worth pursuing), plus optional notes. The card changes color to match the rating. Use **+ Add a tool** to add more tools, or tick *I didn't evaluate any new tools this week*. Click **Submit check-in**. If a required field is missing, the form lists what still needs to be completed; otherwise a confirmation appears and the submission time is recorded automatically.

To review submissions, open the **Dashboard** tab (on phones, use the navigation bar at the bottom of the screen). Two tiles show how many check-ins were submitted and how many tools were evaluated. The week strip shows the last eight weeks (Monday–Sunday); weeks with at least one check-in are purple. Select a week to see only that week's check-ins, or **All weeks** to see everything. Each check-in shows the person, team, time submitted and tool tags colored by rating; **Details** opens the full entry. **Export CSV** (one row per tool, opens in Excel) and **Export JSON** download the check-ins currently shown. **Refresh** reloads the latest submissions from the database, which shows that data persists across reloads, browsers and users.

## How it works

| Part | Technology |
|---|---|
| Front end | Static HTML, CSS and JavaScript (no build step), font Plus Jakarta Sans |
| Hosting | GitHub Pages, deployed from the `main` branch |
| Database | Supabase (hosted Postgres), table `checkins`, reached through its REST API |
| Access rules | Row Level Security: anyone with the app can read and add check-ins; nobody can edit or delete them through the public key |

### Project folders
- `index.html`: the app (check-in form and dashboard)
- `css/styles.css`: styling, including phone layout and bottom navigation bar
- `js/app.js`: form logic and validation, saving and loading through Supabase, week filter, CSV/JSON export
- `js/config.js`: Supabase project URL and publishable key (designed to be public; protected by the access rules)
- `supabase/schema.sql`: database table and access rules (paste into the Supabase SQL Editor)
- `design/`: earlier design explorations (palette, font pairings, side-by-side comparisons)
- `docs/screenshots/`: screenshots for the submission (form and dashboard, desktop and phone)
- `docs/exports/`: example CSV and JSON files exported from the live dashboard
- `docs/AI-PROCESS.md`: AI prompts, tools used and how AI helped

### Run it locally
From the project folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. It uses the same online database as the live app.

### Export format
- **CSV:** one row per tool evaluated, with the check-in fields repeated on each row. A check-in with no new tools gets one row.
- **JSON:** one object per check-in, with its tools nested and each tool's rating label included.

### Sample data
The database contains four check-ins marked as sample data (names "Sample User 1–4", teams starting with "Sample –", text starting with "SAMPLE DATA"). They were added to demonstrate the dashboard and are not real employee submissions. Some sample check-ins were given earlier submission dates so that the week filter has more than one week to show.

## Future Considerations
While Byte Curious is designed to be an internal-facing tool, I chose to keep the prototype publicly accessible for testing and demonstration purposes. If the app were implemented within an organization, I would want to explore adding employee authentication and different levels of access for employees and leadership. Since the app already uses Supabase for data storage, this could be incorporated into a future iteration.

As more check-ins accumulate, the week filter could expand to a full-year or month view.

## Roles
Jess sets the direction and creative direction. Claude (Claude Code) builds what Jess directs.
