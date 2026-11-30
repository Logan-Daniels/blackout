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

Logan wants more phases done before the switch-over. Next is soccer: Premier League, Champions League and Europa League first (the UK sources are in `docs/COVERAGE.md`), then La Liga, Bundesliga, Serie A, Ligue 1 and MLS, the Women's Champions League, and the 2026 World Cup remade inside the new site from `legacy/world-cup-2026/data/`. The 2027 Women's World Cup comes later. Needs: playlist sources in the pipeline (`source.playlist`, reading every page because TNT lists oldest first); ESPN soccer leagues (`soccer/eng.1`, `esp.1`, `ger.1`, `ita.1`, `fra.1`, `usa.1`, `uefa.champions`, `uefa.europa`, `uefa.europa.conf`, `uefa.wchampions`, `fifa.world`, `fifa.wwc`); soccer name variants for matching (Man City, Man Utd, Spurs, Wolves, Nott'm Forest and so on); a formation diagram for lineups from the summary's rosters; goals, cards and substitutions after the reveal. Still to find: a Canadian source for the Premier League and Champions League. After soccer: player cards (stats only up to the last fully revealed game), then the WNBA, PWHL and CFL, cricket and rugby.

## Useful commands

All from `/Users/logandaniels/Documents/GitHub/blackout`: `node pipeline/build.mjs --out site/data` (local build; the first run backfills a week), `python3 -m http.server 8765 --directory site` (preview), `node pipeline/audit-coverage.mjs HANDLE[:title-regex] ...` (what a channel posts, where it is available, whether titles give scores away). Screenshots: `/Users/logandaniels/Documents/GitHub/vancouver-land/.venv/bin/python /Users/logandaniels/Documents/GitHub/vancouver-land/tools/cdp_shot.py URL OUT.jpg WIDTH HEIGHT WAIT [JS]`.
