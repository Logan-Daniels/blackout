# Handover

Status at 30 November 2026, on the `v2` branch. The live site at blackout.logan-daniels.com is still the World Cup edition served from `main`; nothing has been switched over.

## Working

The pipeline builds NBA, NHL, NFL and F1 days (MLB is in its off-season) and every finished game in the test days matched an official highlight. It also stores per-game details for the game view (see DECISIONS). The front end has the main page (days newest first, games ranked by estimated 24-hour views without showing them, DTMTS-style cards, F1 cards per session, no results anywhere), the filter bar, the game view (embedded player with source buttons, fallback, covers over YouTube's pause and end screens, link-out panels with the gentle or the strong spoiler warning, the reveal switch, sport-tailored results, baseball lineups, F1 grid and classification, hidden playoff matchups), settings (league order, All / Some / None with a team picker, results straight away per league, country, language) and English, Québec French and Latin American Spanish. Tested in headless Chrome, including a World Series game for the baseball view.

## Switching the live site over (needs Logan's go-ahead)

Order matters so the site never goes blank: `main` has no `index.html` at its root once `v2` is merged, so `gh-pages` must exist and Pages must point at it first.

1. Set the Actions secret from the existing working key: `gh secret set YT_API_KEY -R Logan-Daniels/blackout < keys/youtube.txt`.
2. Build and publish `gh-pages` once from the Mac, with the same commands as `.github/workflows/publish.yml`.
3. Point Pages at it: `gh api -X PUT repos/Logan-Daniels/blackout/pages -f "source[branch]=gh-pages" -f "source[path]=/"`, then check the site and `/world-cup-2026/`.
4. Merge `v2` into `main` so the ten-minute schedule takes over, and watch the first scheduled run.
5. Update the BLACKOUT page in the logan-daniels.com repo (`src/content/projects/blackout.md`).

## Next

Logan wants more phases done before the switch-over. Done since the last handover: soccer, logo and colour refinements, opt-in hidden matchups, F1 session filters, and the 2026 World Cup as an archive with group tables and a bracket. Open choices for Logan: whether the World Cup's predictions game, leaderboards and squad pages should come across too. Then: player cards (stats only up to the last fully revealed game), the WNBA, PWHL and CFL, cricket and rugby, the 2027 Women's World Cup (it can follow the World Cup's archive pattern, or run live). Still to find: Canadian sources for the Premier League, Champions League and LaLiga.

## Useful commands

All from `/Users/logandaniels/Documents/GitHub/blackout`: `node pipeline/build.mjs --out site/data` (local build; the first run backfills a week; add `--days 7 --rescan` to backfill later), `python3 pipeline/tools/serve.py` (preview), `node pipeline/audit-coverage.mjs HANDLE[:title-regex] ...` (what a channel posts, where it is available, whether titles give scores away). Screenshots: `/Users/logandaniels/Documents/GitHub/vancouver-land/.venv/bin/python /Users/logandaniels/Documents/GitHub/vancouver-land/tools/cdp_shot.py URL OUT.jpg WIDTH HEIGHT WAIT [JS]`.
