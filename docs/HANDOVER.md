# Handover

Status at 30 November 2026, on the `v2` branch. The live site at blackout.logan-daniels.com is still the World Cup edition served from `main`; nothing has been switched over.

## Working

The pipeline builds NBA, NHL and NFL days (MLB is in its off-season) and matched every finished game in the test days to an official highlight. The front end has the main page (days newest first, games ranked by estimated 24-hour views without showing them), DTMTS-style split-colour cards, the filter bar (All, each league, team search), the reveal model (per game, per day, "I'm caught up to here", always show per league, locked playoff matchups), the game view (embedded player with source buttons, fallback to the next source, covers over YouTube's pause and end screens, link-out panel with the World Cup-style warning), settings (league order by drag, All / Some / None with a team picker, spoilers, country, language) and English, Québec French and Latin American Spanish. Tested in headless Chrome at desktop and phone sizes with no console errors; a full CI dry run (build from previous data, assemble, serve) also passed, including the archive at `/world-cup-2026/`.

## Switching the live site over (needs Logan's go-ahead)

Order matters so the site never goes blank: `main` has no `index.html` at its root once `v2` is merged, so `gh-pages` must exist and Pages must point at it first.

1. Set the Actions secret from the existing working key: `gh secret set YT_API_KEY -R Logan-Daniels/blackout < keys/youtube.txt`.
2. Build and publish `gh-pages` once from the Mac, with the same commands as `.github/workflows/publish.yml`.
3. Point Pages at it: `gh api -X PUT repos/Logan-Daniels/blackout/pages -f "source[branch]=gh-pages" -f "source[path]=/"`, then check the site and `/world-cup-2026/`.
4. Merge `v2` into `main` so the ten-minute schedule takes over, and watch the first scheduled run.
5. Update the BLACKOUT page in the logan-daniels.com repo (`src/content/projects/blackout.md`).

## Next

Player cards with the most useful stats per sport, counting only games up to the point where every game of that team has been revealed (otherwise revealing Saturday but not Thursday would leak Thursday). F1 (phase 2), then the WNBA, PWHL and CFL once sources are confirmed (see `docs/COVERAGE.md`), then soccer, including the Women's Champions League, the 2027 Women's World Cup and the World Cup remade inside the new site. Worth testing for the leagues that block YouTube embedding: MLB.com and NBA.com video embeds.

## Useful commands

All from `/Users/logandaniels/Documents/GitHub/blackout`: `node pipeline/build.mjs --out site/data` (local build; the first run backfills a week), `python3 -m http.server 8765 --directory site` (preview), `node pipeline/audit-coverage.mjs HANDLE[:title-regex] ...` (what a channel posts, where it is available, whether titles give scores away). Screenshots: `/Users/logandaniels/Documents/GitHub/vancouver-land/.venv/bin/python /Users/logandaniels/Documents/GitHub/vancouver-land/tools/cdp_shot.py URL OUT.jpg WIDTH HEIGHT WAIT [JS]`.
