# BLACKOUT

Official highlights for the NBA, NHL, NFL and MLB with every score hidden until you choose to see it. Built for Canada, the United Kingdom and the United States first, in English, French and Spanish.

**Live:** https://blackout.logan-daniels.com (the original 2026 World Cup edition is kept unchanged at `/world-cup-2026/`).

The main page shows the most recent days, newest first. Within each day, games are ordered by how much interest their highlights drew, but view counts are never shown. Every card shows the two teams' logos and nothing else until you reveal the result, either game by game, a whole day at a time, or by marking a league as caught up to a date. Playoff and knockout matchups stay hidden until you have caught up, because who is playing gives earlier results away. Settings let you choose All, Some (pick teams) or None for each league, reorder leagues, always show scores for leagues you do not mind seeing, and set your country and language. Everything is stored on your device; there is no account.

## How it works

`pipeline/build.mjs` runs every ten minutes in GitHub Actions. It reads finished games from ESPN's public scoreboard data, reads the newest uploads of each official YouTube channel (one API unit per 50 videos, rather than 100 units per search), matches each highlight to its game from the teams and date in the title, refreshes view counts, ranks the games and writes small JSON files: `index.json`, `teams.json` and one file per day. `pipeline/assemble.mjs` adds the front end and the World Cup archive, and the workflow publishes the result to the `gh-pages` branch as a single commit, so the repository never grows.

The front end in `site/` is plain HTML, CSS and JavaScript modules with no framework and no build step.

## Running it locally

```bash
cd /Users/logandaniels/Documents/GitHub/blackout
node pipeline/build.mjs --out site/data
python3 -m http.server 8765 --directory site
```

Then open http://localhost:8765. The build reads the YouTube key from `keys/youtube.txt` (git-ignored) or `YT_API_KEY`.

## Documentation

`docs/DECISIONS.md` explains the main choices, `docs/COVERAGE.md` records which official channels play here in each country, and `docs/HANDOVER.md` is the current status and next steps.

This is a non-commercial fan project and is not affiliated with any league or broadcaster. Logos identify teams and sources only.
