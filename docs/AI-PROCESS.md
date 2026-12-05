# AI-Supported Development: Prompts, Tools and Impact

> **Draft for Jess to review and edit.** This record comes from the actual Claude Code session used to build the app. Add any other AI tools you used outside this session, and rewrite the reflection in your own words.

## AI tools used

| Tool | What it was used for |
|---|---|
| **Claude Code** (Anthropic), in a cloud session | Asked clarifying questions, planned the build, wrote all code, created design previews, set up the GitHub repository workflow, tested the app and fixed bugs |
| **ChatGPT** (OpenAI) | Used by Jess as a second AI tool; it recommended documenting a future consideration about employee authentication and access levels, which Jess added to the README |
| **Playwright** (browser automation, run by Claude Code) | Automated tests of the form, dashboard, week filter and exports on desktop and phone sizes, plus screenshots |
| **Supabase** | Hosted database that stores check-ins so they persist and are shared across users (not an AI tool) |
| **GitHub / GitHub Pages** | Version history and free hosting of the live app (not AI tools) |

## Prompts used (in order)

These are Jess's prompts to Claude Code, condensed. Image attachments are noted.

1. **Kickoff.** Shared the full assignment and said: *"Before making any decisions, ask me questions so we can work through it together. I will be handling direction and creative direction, and you will help me with the build. Do not stray from this assignment or make things up."* Also asked to open a GitHub repo to track everything.
2. **Answers to Claude's planning questions:** Supabase with a static site; allow several tools per check-in; star ratings with a notes box; free-text team field; record the submission time automatically; export both CSV and JSON; keep the dashboard to what's required; no login. Named the app **Byte Curious** with the slogan *"Stay curious. Stay current."* and asked for a "modern chef" style, sharing three illustration images and two websites as inspiration.
3. Shared Daily Yolk branding images, a full kitchen-themed identity (taste-test ratings such as *Chef's Kiss* and *Back to the Pantry*, plus wording for every button and message), and the Supabase project URL and key.
4. *"I ran the SQL"* and provided the repository link. (The first link was for a different project; Jess corrected it: *"Wait sorry wrong repo."*)
5. Picked font pairing **A** and confirmed: extra features left out for now.
6. *"You can test"* (approved a real test submission). *"I find it a little hard to read and do not like the off white look."*
7. *"Show me a side-by-side preview of A and C."*
8. Shared new inspiration (Odd Shift Pizza, Plately): *"Let's rework."* Chose Bricolage Grotesque ExtraBold, a very light warm white with dark chocolate text, rating-colored cards, and an "ODD SHIFT PIZZA"-style logo.
9. *"Is the kitchen theme too much? Maybe we should pivot to a vintage newspaper feel?"* Then: *"Show me a newspaper preview side by side."*
10. Shared new inspiration (Ronasit, X Method and two app concepts): *"Let's pivot on the design completely… I like the coloring on ronasit and x method."* Chose neutral, professional wording, a pure white background, a clean rounded font, and a wide layout that adapts to phones *"as this will be an app mainly."*
11. *"Should we have a calendar for organizing weekly summaries…? maybe the white spot on the calendar could be purple to show that someone logged that week?"* Chose weeks that run Monday–Sunday and count each check-in toward the week it was submitted, and asked Claude which option follows the assignment best.
12. *"Yes make it live, is it interactive?"*
13. *"Yes start on [the tutorial, AI-process section and ZIP], add sample data clearly marked."*
14. Asked Claude Code to add a *Future Considerations* section to the README (public prototype now; employee authentication and access levels for employees and leadership later, using Supabase). **This recommendation came from ChatGPT.**

## How AI improved the design, code and debugging

### Design
- **Questions before code.** Claude asked about storage, rating style, export format, login and visual style before building, so the requirements were settled early.
- **Fast visual comparisons.** Claude produced previews instead of describing options in words: a palette and font tile, a side-by-side of two background options, the Odd Shift-style redesign, a side-by-side of the kitchen and vintage-newspaper concepts, and the final modern design on desktop and phone. This made it possible to try four design directions in one session and choose with evidence.
- **A second AI's perspective.** ChatGPT recommended documenting the decision to keep the prototype public, and a future path to employee authentication and access levels. That made a deliberate trade-off visible instead of looking like an oversight.
- **Honest trade-offs.** When asked whether the kitchen theme was too much, or which option best followed the assignment, Claude gave a recommendation with its reasons. For example, it recommended skipping a team filter that the assignment doesn't ask for, and keeping the "Team or Department" field as free text rather than inventing a list of team names.

### Code
- Wrote the whole app as plain HTML, CSS and JavaScript connected to Supabase's REST API, with no build step, so it runs on free GitHub Pages hosting.
- Wrote the database table and Row Level Security rules: the public key can only **read and add** check-ins, never edit or delete them.
- Built in safety measures: all submitted text is displayed as plain text (so it can't run as code), links must start with `http://` or `https://`, and CSV cells that start with `=`, `+`, `-` or `@` are prefixed so spreadsheet apps don't run them as formulas.
- Kept the required field labels exactly as written in the assignment.

### Debugging and validation
Claude tested in a real browser after each change and caught these problems:

| Problem found | Cause | Fix |
|---|---|---|
| The app could not read or write the database ("permission denied") | Newer Supabase projects don't automatically grant table access to the public role | Added a `grant select, insert` statement to the setup SQL |
| Claude said it had re-tested Supabase when it hadn't yet | AI error in a status update | Claude corrected itself, ran the test, and found the problem above. **Lesson: AI claims need to be verified.** |
| Star ratings appeared tiny | The new font draws the ★ character very small | Replaced the text stars with drawn (SVG) stars |
| The form stopped working after the redesign | Leftover code still referenced a button that had been removed | Removed the stale code, then checked that every element the script uses exists in the page |
| On phones, the bottom navigation bar appeared at the top | A blur effect on the header (`backdrop-filter`) changes how fixed-position elements are placed | Turned the effect off on phones |
| Rating colors didn't show on the dashboard | A later CSS rule overrode the color rule | Moved the rating colors after it and made them more specific |
| On desktop, the selected week scrolled out of view | The week strip was too wide and reset its scroll position | Made the week pills more compact and kept the selected week in view |
| **Found by Jess during her own testing:** a thick black line appeared under a dashboard entry after clicking Details | The row's focus outline was partly hidden by the rounded card, so only its bottom edge showed | Drew the focus ring inside the row, so keyboard users get a full rounded ring and mouse clicks show no stray line |

The test scripts checked:
- that required fields are enforced;
- that ratings work;
- that adding and removing tools works;
- that submissions save and reload;
- that the week filter is correct at week boundaries (a Sunday 11:30 PM check-in counts toward the previous week, a Monday 12:30 AM check-in toward the new week);
- that both exports are correct;
- that there are no browser errors.

They ran on desktop and iPhone screen sizes, against the live site.

## Reflection (Jess to write)
*Replace this with your own 1–2 paragraphs, for example: what it was like directing the AI, where you had to steer it, what you checked yourself, and what you would do differently.*
