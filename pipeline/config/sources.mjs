// Official YouTube highlight sources. One channel can feed several sources (the NBA channel has
// per-game videos and the nightly recap); each upload goes to the first source whose `include`
// matches its title. prio orders sources for a viewer (lower first), after country and language.
// kind 'game' = one video per game; 'nightly' = one video per night with a chapter per game.
// embed: false marks channels whose owner blocks playback on other sites even though the API
// reports them embeddable (tested in a real browser, Nov 2026: error 150 for NFL, NBA, MLB and
// WNBA uploads; NHL, Sportsnet, TSN, ESPN and Prime Video play). Those open on YouTube instead.
// si: 1 marks sources whose titles can hint at the result, so the player covers the title bar.
// Coverage (embeddable, countries, spoiler titles) is in docs/COVERAGE.md.
const lgFrom = map => t => { for (const [re, lg] of map) if (re.test(t)) return lg; return null; };
export const SOURCES = [
  { id: 'nba', handle: 'NBA', name: 'NBA', lang: 'en', leagues: ['nba'], kind: 'game', prio: 1, embed: false,
    include: /\| FULL GAME HIGHLIGHTS \|/i, ext: /^EXTENDED:/i, date: 'mdy' },
  { id: 'nbanight', handle: 'NBA', name: 'NBA Nightly Recap', lang: 'en', leagues: ['nba'], kind: 'nightly', prio: 5, embed: false,
    include: /^NBA's Nightly Recap \|/i, date: 'mdy' },
  { id: 'nhl', handle: 'NHL', name: 'NHL', lang: 'en', leagues: ['nhl'], kind: 'game', prio: 1,
    include: /\| NHL Highlights \|/i, date: 'mdy' },
  { id: 'nhlfr', handle: 'NHL', name: 'LNH', lang: 'fr', leagues: ['nhl'], kind: 'game', prio: 1,
    include: /\| Faits saillants$/i, date: 'dmy' },
  { id: 'sportsnet', handle: 'Sportsnet', name: 'Sportsnet', lang: 'en', leagues: ['nhl'], kind: 'game', prio: 2,
    include: /^NHL Highlights \|/i, date: 'mdy' },
  { id: 'tsn', handle: 'tsn_sports', name: 'TSN', lang: 'en', leagues: ['nhl', 'nba'], kind: 'game', prio: 3,
    include: /\| (NHL|NBA) Highlights$/i, league: lgFrom([[/NHL Highlights$/i, 'nhl'], [/NBA Highlights$/i, 'nba']]) },
  { id: 'nfl', handle: 'NFL', name: 'NFL', lang: 'en', leagues: ['nfl'], kind: 'game', prio: 1, embed: false,
    include: /Game Highlights \|/i, exclude: /Every Game|Recap from/i },
  { id: 'mlb', handle: 'MLB', name: 'MLB', lang: 'en', leagues: ['mlb'], kind: 'game', prio: 1, embed: false,
    include: /Game Highlights/i, date: 'mdy' },
  { id: 'espndeportes', handle: 'espndeportes', name: 'ESPN Deportes', lang: 'es', leagues: ['nba', 'nfl', 'mlb'], kind: 'game', prio: 4, si: 1,
    include: /\| (NBA|NFL|MLB) \| Highlights$/i, league: lgFrom([[/\| NBA \|/i, 'nba'], [/\| NFL \|/i, 'nfl'], [/\| MLB \|/i, 'mlb']]) },
  // F1: the official channel and Sky Sports F1 block playback on other sites (tested from the UK);
  // TSN's race highlights are Canada-only, so they could not be tested from here.
  { id: 'f1', handle: 'Formula1', name: 'Formula 1', lang: 'en', leagues: ['f1'], kind: 'game', prio: 1, embed: false,
    include: /Highlights \| \d{4} .+ Grand Prix$/i, exclude: /FP[123]|Practice/i },
  { id: 'skyf1', handle: 'SkySportsF1', name: 'Sky Sports F1', lang: 'en', leagues: ['f1'], kind: 'game', prio: 2, embed: false,
    include: /Grand Prix .*Highlights/i, exclude: /Practice|FP[123]/i },
  { id: 'tsnf1', handle: 'tsn_sports', name: 'TSN', lang: 'en', leagues: ['f1'], kind: 'game', prio: 2,
    include: /^Formula 1: .+ \| FULL HIGHLIGHTS$/i },
  // Soccer. Playlists (Logan's UK finds) are per competition; TNT's and Sky's titles carry the score,
  // so si: 1 has the player cover the title bar and the Sky link-out shows the strong warning.
  { id: 'skypl', playlist: 'PLUY_YSABhemI', name: 'Sky Sports', lang: 'en', leagues: ['epl'], kind: 'game', prio: 1, embed: false, si: 1, include: /Highlights/i },
  { id: 'tntpl', playlist: 'PLL4lp2n99exg', name: 'TNT Sports', lang: 'en', leagues: ['epl'], kind: 'game', prio: 2, si: 1, include: /Highlights/i },
  { id: 'plclub', playlist: 'PLARO2JqL9sbg', name: 'Premier League', lang: 'en', leagues: ['epl'], kind: 'game', prio: 3, si: 1, include: /Highlights/i },
  { id: 'tntucl', playlist: 'PLL5UZqtrgqxI', name: 'TNT Sports', lang: 'en', leagues: ['ucl'], kind: 'game', prio: 1, si: 1, include: /Highlights/i },
  { id: 'tntuel', playlist: 'PLRlbVVd4wIDU', name: 'TNT Sports', lang: 'en', leagues: ['uel', 'uecl'], kind: 'game', prio: 1, si: 1, include: /Highlights/i,
    league: lgFrom([[/Conference League/i, 'uecl'], [/Europa League/i, 'uel']]) },
  { id: 'tntseriea', playlist: 'PLVGHCO027BnQ', name: 'TNT Sports', lang: 'en', leagues: ['seriea'], kind: 'game', prio: 2, si: 1, include: /Highlights/i },
  { id: 'seriea', handle: 'SerieA', name: 'Serie A', lang: 'en', leagues: ['seriea'], kind: 'game', prio: 1, si: 1,
    include: /\| EXTENDED HIGHLIGHTS \| SERIE A \d{4}/i, exclude: /SINTESI/i },
  { id: 'bundesliga', handle: 'bundesliga', name: 'Bundesliga', lang: 'en', leagues: ['bundesliga'], kind: 'game', prio: 1, si: 1, include: /\| Highlights \| Matchday \d+/i },
  { id: 'dazn', handle: 'daznfootball', name: 'DAZN', lang: 'en', leagues: ['bundesliga', 'seriea', 'laliga', 'uwcl'], kind: 'game', prio: 2, include: /Highlights$/i,
    league: lgFrom([[/Bundesliga Highlights$/i, 'bundesliga'], [/Serie A Highlights$/i, 'seriea'], [/LaLiga Highlights$/i, 'laliga'], [/Women's Champions League|UWCL/i, 'uwcl']]) },
  { id: 'cbsgolazo', handle: 'cbssportsgolazo', name: 'CBS Sports Golazo', lang: 'en', leagues: ['ucl', 'uel', 'uecl', 'seriea'], kind: 'game', prio: 2, include: /Highlights \|/i,
    league: lgFrom([[/\| UCL|Champions League/i, 'ucl'], [/\| UECL|Conference League/i, 'uecl'], [/\| UEL|Europa League/i, 'uel'], [/\| Serie A/i, 'seriea']]) },
  { id: 'espnfc', handle: 'ESPNFC', name: 'ESPN FC', lang: 'en', leagues: ['laliga', 'bundesliga'], kind: 'game', prio: 1, include: /\| (LALIGA|Bundesliga) Highlights/i,
    league: lgFrom([[/LALIGA/i, 'laliga'], [/Bundesliga/i, 'bundesliga']]) },
  { id: 'beinusa', handle: 'beINSPORTSUSA', name: 'beIN SPORTS', lang: 'en', leagues: ['ligue1'], kind: 'game', prio: 1, include: /\| HIGHLIGHTS Ligue 1 \|/i },
  { id: 'mls', handle: 'MLS', name: 'MLS', lang: 'en', leagues: ['mls'], kind: 'game', prio: 1, embed: false, include: /\| Full Match Highlights \|/i },
];
