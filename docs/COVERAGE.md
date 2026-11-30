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

Checked and not used: TVA Sports (titles give the result, such as "une défaite décevante"), NFL UK & Ireland (weekly round-ups with spoiling titles, and error 150), NBA on NBC (US only, few games), Prime Video (compilations rather than per-game highlights), the NFL on FOX, CBS and NBC channels (no game highlights). RDS and CBC Sports posted no highlight videos in the uploads checked.

Next in line: the WNBA channel blocks embedding like the NBA's; one of two CFL videos played; the PWHL's official channel has posted no game highlights this season (team channels posted them last season). These leagues are configured but switched off in `pipeline/config/leagues.mjs` until sources are confirmed. Other platforms (MLB.com and NBA.com video players, which offer embed codes) are worth testing for the leagues that block YouTube embedding.

To re-test playback, serve `pipeline/tools/embed-test.html` locally and open it in a normal browser with `?ids=` and a comma-separated list of video ids; each video logs `ready`, `state 1` (playing) or `ERROR 150`.
