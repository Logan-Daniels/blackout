# Handover

Status at 30 November 2026: **live.** blackout.logan-daniels.com serves the new site from the `gh-pages` branch, which `.github/workflows/publish.yml` rebuilds and republishes every ten minutes from `main` (the first run from GitHub succeeded: ESPN, Jolpica and YouTube all reachable, about 21 API units a run). The 2026 World Cup edition is unchanged at `/world-cup-2026/`. Work continues on `main`; the `v2` branch is now the same as `main` and can be deleted.

## Working

The pipeline builds NBA, NHL, NFL and F1 days (MLB is in its off-season) and every finished game in the test days matched an official highlight. It also stores per-game details for the game view (see DECISIONS). The front end has the main page (days newest first, games ranked by estimated 24-hour views without showing them, DTMTS-style cards, F1 cards per session, no results anywhere), the filter bar, the game view (embedded player with source buttons, fallback, covers over YouTube's pause and end screens, link-out panels with the gentle or the strong spoiler warning, the reveal switch, sport-tailored results, baseball lineups, F1 grid and classification, hidden playoff matchups), settings (league order, All / Some / None with a team picker, results straight away per league, country, language) and English, Québec French and Latin American Spanish. Tested in headless Chrome, including a World Series game for the baseball view.

## Publishing

`main` holds the source; GitHub Pages serves `gh-pages`, a single commit replaced on every run. To publish by hand: run the workflow from the Actions tab (Build and publish), or locally build into `dist` with `--prev site/data`, run `pipeline/assemble.mjs dist`, and force-push `dist` as `gh-pages`. The YouTube key is the Actions secret `YT_API_KEY` (set from the existing key in `keys/youtube.txt`). Still to do: update the BLACKOUT page in the logan-daniels.com repo (`src/content/projects/blackout.md`) to describe the new site.

## Next

Logan wants more phases done before the switch-over. Done since the last handover: soccer, logo and colour refinements, opt-in hidden matchups, F1 session filters, and the 2026 World Cup as an archive with group tables and a bracket, team stats and player cards. Open choices for Logan: whether the World Cup's predictions game, leaderboards and squad pages should come across too. Then: the WNBA, PWHL and CFL, cricket and rugby, the 2027 Women's World Cup (it can follow the World Cup's archive pattern, or run live). Still to find: Canadian sources for the Premier League, Champions League and LaLiga.

## Useful commands

All from `/Users/logandaniels/Documents/GitHub/blackout`: `node pipeline/build.mjs --out site/data` (local build; the first run backfills a week; add `--days 7 --rescan` to backfill later), `python3 pipeline/tools/serve.py` (preview), `node pipeline/audit-coverage.mjs HANDLE[:title-regex] ...` (what a channel posts, where it is available, whether titles give scores away). Screenshots: `/Users/logandaniels/Documents/GitHub/vancouver-land/.venv/bin/python /Users/logandaniels/Documents/GitHub/vancouver-land/tools/cdp_shot.py URL OUT.jpg WIDTH HEIGHT WAIT [JS]`.
