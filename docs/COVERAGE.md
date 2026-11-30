# Coverage

Official YouTube highlight sources, tested 30 November 2026. "Countries" is from the YouTube API's per-video region data. "Plays here" is from a real browser on a UK connection; YouTube blocks most playback from data-centre machines, so US and Canadian playback could not be tested directly and is assumed to follow the same channel policy.

| League | Source | Videos | Countries | Plays here | Titles |
|---|---|---|---|---|---|
| NBA | NBA (@NBA) | every game, plus "extended" for big ones | CA, US (not GB) | no, error 150: opens on YouTube | no score |
| NBA | NBA Nightly Recap | one video per night, a chapter per game | CA, GB, US | no, error 150: opens on YouTube at the game's chapter | no score |
| NBA | TSN (@tsn_sports) | Raptors games | CA, GB, US | yes | no score |
| NBA | ESPN Deportes (@espndeportes) | some games, Spanish | US only | not testable from the UK | names the star players (title covered) |
| NHL | NHL (@NHL) | every game | CA, GB, US | yes | no score |
| NHL | NHL, French "faits saillants" | Canadian teams' games | CA only | not testable from the UK | no score |
| NHL | Sportsnet (@Sportsnet) | every game | CA, GB, US | yes | no score |
| NHL | TSN (@tsn_sports) | Canadian teams' games | CA, GB, US | yes | no score |
| NFL | NFL (@NFL) | every game | CA, GB, US | no, error 150: opens on YouTube | no score |
| MLB | MLB (@MLB) | every game (in season) | CA, GB, US | no, error 150: opens on YouTube | no score |
| F1 | Formula 1 (@Formula1) | qualifying, sprint and race | CA, GB, US | no, error 150: opens on YouTube | no score |
| F1 | Sky Sports F1 (@SkySportsF1) | qualifying and race | GB only | no, error 150: opens on YouTube | no score |
| F1 | TSN (@tsn_sports) | race | CA only | not testable from the UK | no score |

Checked and not used: TVA Sports (titles give the result, such as "une défaite décevante"), NFL UK & Ireland (weekly round-ups with spoiling titles, and error 150), NBA on NBC (US only, few games), Prime Video (compilations rather than per-game highlights), the NFL on FOX, CBS and NBC channels (no game highlights). RDS and CBC Sports posted no highlight videos in the uploads checked.

Next in line: the WNBA channel blocks embedding like the NBA's; one of two CFL videos played; the PWHL's official channel has posted no game highlights this season (team channels posted them last season). These leagues are configured but switched off in `pipeline/config/leagues.mjs` until sources are confirmed. Other platforms (MLB.com and NBA.com video players, which offer embed codes) are worth testing for the leagues that block YouTube embedding.

To re-test playback, serve `pipeline/tools/embed-test.html` locally and open it in a normal browser with `?ids=` and a comma-separated list of video ids; each video logs `ready`, `state 1` (playing) or `ERROR 150`.

## Soccer (for the next phase)

UK, from Logan's playlists and the same channels' other playlists (30 November 2026):

| Source | Playlist | Countries | Plays here | Titles |
|---|---|---|---|---|
| TNT Sports Football | Premier League Match Highlights 2026/27 (`PLL4lp2n99exg`), Champions League (`PLL5UZqtrgqxI`), Europa and Conference League (`PLRlbVVd4wIDU`), Serie A (`PLVGHCO027BnQ`), FA Cup (`PLB0dwy_xtX-g`) | GB only | yes | usually the score |
| Sky Sports Premier League | Premier League Highlights 26/27 (`PLUY_YSABhemI`) | GB only | no, error 150 | always the score |
| Premier League | Club highlights 2026/27 (`PLARO2JqL9sbg`) | CA, GB, US | one of two played | usually the score |

TNT's playlists list the oldest videos first, so the pipeline must read every page. Titles with the score are fine for embedded videos (the site never shows YouTube's titles and covers the player's title bar), but link-outs to them need the strong World Cup-style spoiler warning.

US and Canada, from the API (playback not testable from the UK): NBC Sports, Premier League (US only, and its titles describe what happened, such as "VAR mars marvelous Arsenal, Manchester City matchup"); CBS Sports Golazo, Champions League, Europa League and Serie A (US only, neutral titles); ESPN FC, LaLiga (US); beIN SPORTS USA, Ligue 1 and others (US and Canada, neutral titles); Bundesliga official (all three, titles describe the game); Serie A official (about half its videos in all three, some scores); MLS official (all three, neutral). No Canadian source for the Premier League or Champions League has turned up yet: DAZN Canada, TSN and LaLiga's own channel had no highlight videos in the uploads checked.

### Soccer sources in use (1 December 2026)

Playback tested from a UK connection; US and Canada not testable from here.

| Competition | Source | Countries | Plays here | Titles |
|---|---|---|---|---|
| Premier League | Sky Sports (playlist) | GB | no: link-out with the strong warning | score |
| Premier League | TNT Sports (playlist, TNT's games) | GB | yes | score |
| Premier League | Premier League club highlights (playlist) | CA, GB, US | some videos | score |
| Champions League | TNT Sports (playlist) | GB | yes | score |
| Champions League, Europa, Conference | CBS Sports Golazo | US | not testable | neutral |
| Europa and Conference League | TNT Sports (playlist; British clubs and some others) | GB | yes | score |
| Serie A | Serie A (English, @SerieA) | CA, GB, US | yes | score |
| Serie A | TNT Sports (playlist), DAZN | GB; CA and GB | yes | score; neutral |
| Bundesliga | Bundesliga (@bundesliga) | CA, GB, US | yes | describes the game |
| Bundesliga, Serie A | DAZN (@daznfootball) | CA (Serie A also GB) | yes | neutral |
| LaLiga, Bundesliga | ESPN FC | US | not testable | neutral |
| Ligue 1 | beIN SPORTS USA (some matches) | CA, US | not testable | neutral |
| MLS | MLS (@MLS) | CA, GB, US | no, error 150: link-out | neutral |

Not used: NBC Sports (no per-match Premier League highlights any more, only round-ups and analysis), Ligue 1's own channel (matchday round-ups only), TUDN (Liga MX shorts). Still missing: a Canadian source for the Premier League, Champions League and LaLiga, any UK source for LaLiga and Ligue 1, and a Women's Champions League source (DAZN is configured but posted none in the days checked). Seven-day test: every NBA, NHL, NFL, Premier League, Serie A and MLS game had highlights, as did 17 of 18 Champions League games; the Europa and Conference League gaps are games no source posted.
